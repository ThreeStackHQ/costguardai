import { auth } from '@/auth'
import { db, workspaces } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { stripe } from '@/lib/stripe'
import { NextResponse } from 'next/server'

export async function POST() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const ws = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, session.user.workspaceId),
  })
  if (!ws?.stripeCustomerId) return NextResponse.json({ error: 'No billing account' }, { status: 400 })

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: ws.stripeCustomerId,
    return_url: `${process.env.NEXTAUTH_URL}/dashboard`,
  })

  return NextResponse.json({ url: portalSession.url })
}
