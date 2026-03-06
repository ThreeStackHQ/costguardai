import { auth } from '@/auth'
import { db, providerCredentials } from '@costguardai/db'
import { and, eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const deleted = await db.delete(providerCredentials)
    .where(and(eq(providerCredentials.id, params.id), eq(providerCredentials.workspaceId, session.user.workspaceId)))
    .returning({ id: providerCredentials.id })

  if (!deleted.length) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ deleted: true })
}
