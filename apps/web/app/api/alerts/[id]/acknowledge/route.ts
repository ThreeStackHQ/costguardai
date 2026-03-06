import { auth } from '@/auth'
import { db, alertEvents } from '@costguardai/db'
import { and, eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [updated] = await db.update(alertEvents)
    .set({ acknowledgedAt: new Date() })
    .where(and(eq(alertEvents.id, params.id), eq(alertEvents.workspaceId, session.user.workspaceId)))
    .returning()

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(updated)
}
