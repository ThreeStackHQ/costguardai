import { NextRequest, NextResponse } from 'next/server'
import { db, providerCredentials, usageSnapshots } from '@costguardai/db'
import { eq } from 'drizzle-orm'
import { syncOpenAI } from '@/lib/sync/openai'
import { syncAnthropic } from '@/lib/sync/anthropic'
import { syncGemini } from '@/lib/sync/gemini'
import { syncCohere } from '@/lib/sync/cohere'
import { syncMistral } from '@/lib/sync/mistral'

type UsageItem = { model: string; tokensIn: number; tokensOut: number; costUsd: number }

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const today = new Date().toISOString().slice(0, 10)
  let synced = 0
  let errors = 0

  const creds = await db.query.providerCredentials.findMany({
    where: eq(providerCredentials.status, 'active'),
  })

  for (const cred of creds) {
    try {
      let snapshots: UsageItem[] = []

      switch (cred.provider) {
        case 'openai':
          snapshots = await syncOpenAI(cred, today)
          break
        case 'anthropic':
          snapshots = await syncAnthropic(cred, today)
          break
        case 'gemini':
          snapshots = await syncGemini(cred, today)
          break
        case 'cohere':
          snapshots = await syncCohere(cred, today)
          break
        case 'mistral':
          snapshots = await syncMistral(cred, today)
          break
      }

      for (const snap of snapshots) {
        await db.insert(usageSnapshots).values({
          workspaceId: cred.workspaceId,
          credentialId: cred.id,
          provider: cred.provider,
          model: snap.model,
          date: today,
          tokensIn: snap.tokensIn,
          tokensOut: snap.tokensOut,
          costUsd: snap.costUsd.toFixed(6),
        }).onConflictDoUpdate({
          target: [usageSnapshots.workspaceId, usageSnapshots.credentialId, usageSnapshots.model, usageSnapshots.date],
          set: {
            tokensIn: snap.tokensIn,
            tokensOut: snap.tokensOut,
            costUsd: snap.costUsd.toFixed(6),
          },
        })
      }

      await db.update(providerCredentials)
        .set({ lastSyncedAt: new Date(), status: 'active' })
        .where(eq(providerCredentials.id, cred.id))

      synced++
    } catch (e) {
      console.error(`Sync failed for credential ${cred.id}:`, e)
      await db.update(providerCredentials)
        .set({ status: 'error' })
        .where(eq(providerCredentials.id, cred.id))
      errors++
    }
  }

  return NextResponse.json({ synced, errors, date: today })
}
