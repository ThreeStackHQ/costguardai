import { auth } from '@/auth'
import { db, workspaces } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, session.user.workspaceId),
  })

  if (!workspace) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

  return NextResponse.json(workspace)
}

const PatchSchema = z.object({
  name: z.string().min(1).max(100),
})

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = PatchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
  }

  const [updated] = await db.update(workspaces)
    .set({ name: parsed.data.name })
    .where(eq(workspaces.id, session.user.workspaceId))
    .returning()

  if (!updated) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

  return NextResponse.json(updated)
}
