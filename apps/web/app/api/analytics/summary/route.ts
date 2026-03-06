import { auth } from '@/auth'
import { db, usageSnapshots } from '@costguardai/db'
import { eq, gte, and, sql } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

function getPeriodDates(period: string) {
  const now = new Date()
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30
  const from = new Date(now)
  from.setDate(from.getDate() - days)
  const prevFrom = new Date(from)
  prevFrom.setDate(prevFrom.getDate() - days)
  return {
    from: from.toISOString().slice(0, 10),
    prevFrom: prevFrom.toISOString().slice(0, 10),
    prevTo: from.toISOString().slice(0, 10),
  }
}

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const period = req.nextUrl.searchParams.get('period') || '30d'
  const { from, prevFrom, prevTo } = getPeriodDates(period)
  const wsId = session.user.workspaceId

  const current = await db
    .select({
      provider: usageSnapshots.provider,
      model: usageSnapshots.model,
      totalCost: sql<number>`sum(${usageSnapshots.costUsd})`,
      totalTokensIn: sql<number>`sum(${usageSnapshots.tokensIn})`,
      totalTokensOut: sql<number>`sum(${usageSnapshots.tokensOut})`,
    })
    .from(usageSnapshots)
    .where(and(eq(usageSnapshots.workspaceId, wsId), gte(usageSnapshots.date, from)))
    .groupBy(usageSnapshots.provider, usageSnapshots.model)

  const prior = await db
    .select({ total: sql<number>`sum(${usageSnapshots.costUsd})` })
    .from(usageSnapshots)
    .where(and(
      eq(usageSnapshots.workspaceId, wsId),
      gte(usageSnapshots.date, prevFrom),
      sql`${usageSnapshots.date} < ${prevTo}`,
    ))

  const totalUsd = current.reduce((s, r) => s + Number(r.totalCost), 0)
  const priorUsd = Number(prior[0]?.total || 0)
  const changePct = priorUsd > 0 ? ((totalUsd - priorUsd) / priorUsd) * 100 : null

  const byProvider: Record<string, number> = {}
  for (const row of current) {
    byProvider[row.provider] = (byProvider[row.provider] || 0) + Number(row.totalCost)
  }

  const byModel: Record<string, number> = {}
  for (const row of current) {
    const key = `${row.provider}/${row.model}`
    byModel[key] = (byModel[key] || 0) + Number(row.totalCost)
  }

  return NextResponse.json({
    period,
    totalUsd: Number(totalUsd.toFixed(4)),
    changePct: changePct !== null ? Number(changePct.toFixed(1)) : null,
    byProvider: Object.entries(byProvider).map(([provider, costUsd]) => ({ provider, costUsd: Number(costUsd.toFixed(4)) })),
    byModel: Object.entries(byModel)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([key, costUsd]) => {
        const [provider, model] = key.split('/')
        return { provider, model, costUsd: Number(costUsd.toFixed(6)) }
      }),
  })
}
