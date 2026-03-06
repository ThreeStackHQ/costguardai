import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { db, workspaces, subscriptions } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { STRIPE_PRICES } from '@/lib/tier'
import type Stripe from 'stripe'

function priceToTier(priceId: string): 'free' | 'pro' | 'team' {
  if (priceId === STRIPE_PRICES.team) return 'team'
  if (priceId === STRIPE_PRICES.pro) return 'pro'
  return 'free'
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) return NextResponse.json({ error: 'Missing signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const sub = event.data.object as Stripe.Subscription

  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id
      const priceId = sub.items.data[0]?.price.id || ''
      const tier = priceToTier(priceId)

      const ws = await db.query.workspaces.findFirst({
        where: eq(workspaces.stripeCustomerId, customerId),
      })
      if (!ws) break

      await db.update(workspaces)
        .set({ tier, stripeSubscriptionId: sub.id })
        .where(eq(workspaces.id, ws.id))

      await db.insert(subscriptions).values({
        workspaceId: ws.id,
        stripeSubscriptionId: sub.id,
        stripePriceId: priceId,
        status: sub.status,
        currentPeriodEnd: new Date(sub.current_period_end * 1000),
        cancelAtPeriodEnd: sub.cancel_at_period_end,
      }).onConflictDoUpdate({
        target: subscriptions.stripeSubscriptionId,
        set: {
          stripePriceId: priceId,
          status: sub.status,
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
          updatedAt: new Date(),
        },
      })
      break
    }

    case 'customer.subscription.deleted': {
      const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id

      const ws = await db.query.workspaces.findFirst({
        where: eq(workspaces.stripeCustomerId, customerId),
      })
      if (!ws) break

      await db.update(workspaces)
        .set({ tier: 'free', stripeSubscriptionId: null })
        .where(eq(workspaces.id, ws.id))

      await db.update(subscriptions)
        .set({ status: 'canceled', updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id))
      break
    }
  }

  return NextResponse.json({ received: true })
}
