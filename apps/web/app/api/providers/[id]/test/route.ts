import { auth } from '@/auth'
import { db, providerCredentials } from '@costguardai/db'
import { and, eq } from 'drizzle-orm'
import { decrypt } from '@/lib/encryption'
import { NextRequest, NextResponse } from 'next/server'

async function testOpenAI(apiKey: string): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch('https://api.openai.com/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    if (res.ok) return { ok: true, message: 'OpenAI connection successful' }
    return { ok: false, message: `OpenAI returned ${res.status}` }
  } catch {
    return { ok: false, message: 'OpenAI connection failed' }
  }
}

async function testAnthropic(apiKey: string): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch('https://api.anthropic.com/v1/models', {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
    })
    if (res.ok) return { ok: true, message: 'Anthropic connection successful' }
    return { ok: false, message: `Anthropic returned ${res.status}` }
  } catch {
    return { ok: false, message: 'Anthropic connection failed' }
  }
}

async function testGemini(apiKey: string): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
    )
    if (res.ok) return { ok: true, message: 'Gemini connection successful' }
    return { ok: false, message: `Gemini returned ${res.status}` }
  } catch {
    return { ok: false, message: 'Gemini connection failed' }
  }
}

async function testCohere(apiKey: string): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch('https://api.cohere.com/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    if (res.ok) return { ok: true, message: 'Cohere connection successful' }
    return { ok: false, message: `Cohere returned ${res.status}` }
  } catch {
    return { ok: false, message: 'Cohere connection failed' }
  }
}

async function testMistral(apiKey: string): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch('https://api.mistral.ai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    if (res.ok) return { ok: true, message: 'Mistral connection successful' }
    return { ok: false, message: `Mistral returned ${res.status}` }
  } catch {
    return { ok: false, message: 'Mistral connection failed' }
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const cred = await db.query.providerCredentials.findFirst({
    where: and(
      eq(providerCredentials.id, params.id),
      eq(providerCredentials.workspaceId, session.user.workspaceId),
    ),
  })

  if (!cred) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const apiKey = decrypt(cred.encryptedKey, cred.keyIv, cred.keyTag)

  let result: { ok: boolean; message: string }

  switch (cred.provider) {
    case 'openai':
      result = await testOpenAI(apiKey)
      break
    case 'anthropic':
      result = await testAnthropic(apiKey)
      break
    case 'gemini':
      result = await testGemini(apiKey)
      break
    case 'cohere':
      result = await testCohere(apiKey)
      break
    case 'mistral':
      result = await testMistral(apiKey)
      break
    default:
      result = { ok: false, message: 'Unknown provider' }
  }

  // Update status based on test result
  await db.update(providerCredentials)
    .set({ status: result.ok ? 'active' : 'error' })
    .where(eq(providerCredentials.id, cred.id))

  return NextResponse.json(result, { status: result.ok ? 200 : 422 })
}
