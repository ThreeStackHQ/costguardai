import { decrypt } from '@/lib/encryption'
import type { providerCredentials } from '@costguardai/db'

type Cred = typeof providerCredentials.$inferSelect

interface UsageItem {
  model: string
  tokensIn: number
  tokensOut: number
  costUsd: number
}

export async function syncAnthropic(cred: Cred, _date: string): Promise<UsageItem[]> {
  const apiKey = decrypt(cred.encryptedKey, cred.keyIv, cred.keyTag)

  const res = await fetch('https://api.anthropic.com/v1/usage', {
    headers: {
      'X-Api-Key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'usage-2024-11-20',
    },
  })

  if (!res.ok) {
    return []
  }
  const data = await res.json()

  return (data.data || []).map((item: Record<string, unknown>) => {
    const usage = item.usage as Record<string, number> | undefined
    const model = (item.model as string) || 'claude'
    const tokensIn = usage?.input_tokens || 0
    const tokensOut = usage?.output_tokens || 0
    return {
      model,
      tokensIn,
      tokensOut,
      costUsd: estimateAnthropicCost(model, tokensIn, tokensOut),
    }
  })
}

function estimateAnthropicCost(model: string, tokensIn: number, tokensOut: number): number {
  const PRICES: Record<string, { in: number; out: number }> = {
    'claude-3-5-sonnet': { in: 3, out: 15 },
    'claude-3-opus': { in: 15, out: 75 },
    'claude-3-haiku': { in: 0.25, out: 1.25 },
  }
  const key = Object.keys(PRICES).find(k => model.includes(k)) || 'claude-3-5-sonnet'
  const p = PRICES[key]
  return ((tokensIn * p.in) + (tokensOut * p.out)) / 1_000_000
}
