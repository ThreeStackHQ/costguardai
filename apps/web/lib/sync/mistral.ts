import type { providerCredentials } from '@costguardai/db'

type Cred = typeof providerCredentials.$inferSelect

interface UsageItem {
  model: string
  tokensIn: number
  tokensOut: number
  costUsd: number
}

// Mistral usage tracking stub — extend when Mistral exposes a cost/usage endpoint
export async function syncMistral(_cred: Cred, _date: string): Promise<UsageItem[]> {
  return []
}
