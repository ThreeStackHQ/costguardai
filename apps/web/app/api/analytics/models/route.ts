import { auth } from '@/auth'
import { db, usageSnapshots } from '@costguardai/db'
import { eq, gte, and, sql } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const days = parseInt(req.nextUrl.searchParams.get('days') || '30')
  const from = new Date()
  from.setDate(from.getDate() - days)

  const rows = await db
    .select({
      provider: usageSnapshots.provider,
      model: usageSnapshots.model,
      costUsd: sql<number>`sum(${usageSnapshots.costUsd})`,
      tokensIn: sql<number>`sum(${usageSnapshots.tokensIn})`,
      tokensOut: sql<number>`sum(${usageSnapshots.tokensOut})`,
    })
    .from(usageSnapshots)
    .where(and(
      eq(usageSnapshots.workspaceId, session.user.workspaceId),
      gte(usageSnapshots.date, from.toISOString().slice(0, 10)),
    ))
    .groupBy(usageSnapshots.provider, usageSnapshots.model)
    .orderBy(sql`sum(${usageSnapshots.costUsd}) DESC`)
    .limit(50)

  const total = rows.reduce((s, r) => s + Number(r.costUsd), 0)

  return NextResponse.json(rows.map(r => ({
    provider: r.provider,
    model: r.model,
    costUsd: Number(Number(r.costUsd).toFixed(6)),
    tokensIn: Number(r.tokensIn),
    tokensOut: Number(r.tokensOut),
    pct: total > 0 ? Number(((Number(r.costUsd) / total) * 100).toFixed(1)) : 0,
  })))
}
