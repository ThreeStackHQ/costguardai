import { auth } from '@/auth'
import { db, workspaces } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { stripe } from '@/lib/stripe'
import { STRIPE_PRICES } from '@/lib/tier'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const CheckoutSchema = z.object({
  plan: z.enum(['pro', 'team']),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = CheckoutSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })

  const ws = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, session.user.workspaceId),
  })
  if (!ws) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

  let customerId = ws.stripeCustomerId
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email ?? undefined,
      metadata: { workspaceId: ws.id },
    })
    customerId = customer.id
    await db.update(workspaces).set({ stripeCustomerId: customerId }).where(eq(workspaces.id, ws.id))
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: STRIPE_PRICES[parsed.data.plan], quantity: 1 }],
    success_url: `${process.env.NEXTAUTH_URL}/dashboard?upgraded=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/dashboard`,
    metadata: { workspaceId: ws.id },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
