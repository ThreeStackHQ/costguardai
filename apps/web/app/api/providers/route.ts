import { auth } from '@/auth'
import { db, providerCredentials } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { encrypt, maskKey } from '@/lib/encryption'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const AddSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'gemini', 'cohere', 'mistral']),
  apiKey: z.string().min(10),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const creds = await db.query.providerCredentials.findMany({
    where: eq(providerCredentials.workspaceId, session.user.workspaceId),
    columns: { encryptedKey: false, keyIv: false, keyTag: false },
  })

  return NextResponse.json(creds)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = AddSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })

  const existing = await db.query.providerCredentials.findMany({
    where: eq(providerCredentials.workspaceId, session.user.workspaceId),
  })
  const ws = await db.query.workspaces.findFirst({ where: (w, { eq }) => eq(w.id, session.user.workspaceId) })
  if (ws?.tier === 'free' && existing.length >= 1) {
    return NextResponse.json({ error: 'Free tier limited to 1 provider. Upgrade to Pro.' }, { status: 403 })
  }
  if (ws?.tier === 'pro' && existing.length >= 5) {
    return NextResponse.json({ error: 'Pro tier limited to 5 providers. Upgrade to Team.' }, { status: 403 })
  }

  const { encrypted, iv, tag } = encrypt(parsed.data.apiKey)
  const [cred] = await db.insert(providerCredentials).values({
    workspaceId: session.user.workspaceId,
    provider: parsed.data.provider,
    encryptedKey: encrypted,
    keyIv: iv,
    keyTag: tag,
    maskedKey: maskKey(parsed.data.apiKey),
    status: 'active',
  }).returning({
    id: providerCredentials.id,
    provider: providerCredentials.provider,
    maskedKey: providerCredentials.maskedKey,
    status: providerCredentials.status,
    createdAt: providerCredentials.createdAt,
  })

  return NextResponse.json(cred, { status: 201 })
}
