import { auth } from '@/auth'
import { db, alertEvents } from '@costguardai/db'
import { eq, sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const alerts = await db.query.alertEvents.findMany({
    where: eq(alertEvents.workspaceId, session.user.workspaceId),
    orderBy: [
      sql`${alertEvents.acknowledgedAt} IS NOT NULL ASC`,
      sql`${alertEvents.createdAt} DESC`,
    ],
    limit: 100,
  })

  return NextResponse.json(alerts)
}
