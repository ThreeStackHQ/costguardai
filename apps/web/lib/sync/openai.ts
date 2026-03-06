import { decrypt } from '@/lib/encryption'
import type { providerCredentials } from '@costguardai/db'

type Cred = typeof providerCredentials.$inferSelect

interface UsageItem {
  model: string
  tokensIn: number
  tokensOut: number
  costUsd: number
}

export async function syncOpenAI(cred: Cred, date: string): Promise<UsageItem[]> {
  const apiKey = decrypt(cred.encryptedKey, cred.keyIv, cred.keyTag)

  const res = await fetch(`https://api.openai.com/v1/usage?date=${date}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  if (!res.ok) throw new Error(`OpenAI sync failed: ${res.status}`)
  const data = await res.json()

  return (data.data || []).map((item: Record<string, unknown>) => ({
    model: (item.model as string) || 'unknown',
    tokensIn: (item.n_context_tokens_total as number) || 0,
    tokensOut: (item.n_generated_tokens_total as number) || 0,
    costUsd: estimateOpenAICost(
      (item.model as string) || 'unknown',
      (item.n_context_tokens_total as number) || 0,
      (item.n_generated_tokens_total as number) || 0,
    ),
  }))
}

function estimateOpenAICost(model: string, tokensIn: number, tokensOut: number): number {
  const PRICES: Record<string, { in: number; out: number }> = {
    'gpt-4o': { in: 5, out: 15 },
    'gpt-4o-mini': { in: 0.15, out: 0.6 },
    'gpt-4-turbo': { in: 10, out: 30 },
    'gpt-3.5-turbo': { in: 0.5, out: 1.5 },
  }
  const base = model.includes('gpt-4o-mini') ? PRICES['gpt-4o-mini']
    : model.includes('gpt-4o') ? PRICES['gpt-4o']
    : model.includes('gpt-4') ? PRICES['gpt-4-turbo']
    : PRICES['gpt-3.5-turbo']
  const p = base || { in: 1, out: 2 }
  return ((tokensIn * p.in) + (tokensOut * p.out)) / 1_000_000
}
