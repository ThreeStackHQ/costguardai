import { auth } from '@/auth'
import { db, usageSnapshots } from '@costguardai/db'
import { eq, gte, and, sql } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const params = req.nextUrl.searchParams
  const provider = params.get('provider')
  const days = parseInt(params.get('days') || '30')
  const from = new Date()
  from.setDate(from.getDate() - days)
  const fromStr = from.toISOString().slice(0, 10)

  const wsId = session.user.workspaceId

  const conditions = [
    eq(usageSnapshots.workspaceId, wsId),
    gte(usageSnapshots.date, fromStr),
    ...(provider ? [eq(usageSnapshots.provider, provider as 'openai' | 'anthropic' | 'gemini' | 'cohere' | 'mistral')] : []),
  ]

  const rows = await db
    .select({
      date: usageSnapshots.date,
      costUsd: sql<number>`sum(${usageSnapshots.costUsd})`,
      tokensIn: sql<number>`sum(${usageSnapshots.tokensIn})`,
      tokensOut: sql<number>`sum(${usageSnapshots.tokensOut})`,
    })
    .from(usageSnapshots)
    .where(and(...conditions))
    .groupBy(usageSnapshots.date)
    .orderBy(usageSnapshots.date)

  return NextResponse.json(rows.map(r => ({
    date: r.date,
    costUsd: Number(Number(r.costUsd).toFixed(6)),
    tokensIn: Number(r.tokensIn),
    tokensOut: Number(r.tokensOut),
  })))
}
