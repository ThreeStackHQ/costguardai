import { auth } from '@/auth'
import { db, budgets } from '@costguardai/db'
import { and, eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const PatchSchema = z.object({
  limitUsd: z.number().positive().optional(),
  alertAtPct: z.number().min(10).max(100).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = PatchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })

  const updates: Record<string, unknown> = {}
  if (parsed.data.limitUsd !== undefined) updates.limitUsd = parsed.data.limitUsd.toFixed(2)
  if (parsed.data.alertAtPct !== undefined) updates.alertAtPct = parsed.data.alertAtPct

  const [updated] = await db.update(budgets)
    .set(updates)
    .where(and(eq(budgets.id, params.id), eq(budgets.workspaceId, session.user.workspaceId)))
    .returning()

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const deleted = await db.delete(budgets)
    .where(and(eq(budgets.id, params.id), eq(budgets.workspaceId, session.user.workspaceId)))
    .returning()

  if (!deleted.length) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ deleted: true })
}
