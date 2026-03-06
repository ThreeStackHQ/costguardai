import { auth } from '@/auth'
import { db, budgets } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const BudgetSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'gemini', 'cohere', 'mistral']).optional(),
  limitUsd: z.number().positive(),
  alertAtPct: z.number().min(10).max(100).default(80),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const list = await db.query.budgets.findMany({ where: eq(budgets.workspaceId, session.user.workspaceId) })
  return NextResponse.json(list)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = BudgetSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })

  const [budget] = await db.insert(budgets).values({
    workspaceId: session.user.workspaceId,
    provider: parsed.data.provider,
    limitUsd: parsed.data.limitUsd.toFixed(2),
    alertAtPct: parsed.data.alertAtPct,
  }).returning()

  return NextResponse.json(budget, { status: 201 })
}
