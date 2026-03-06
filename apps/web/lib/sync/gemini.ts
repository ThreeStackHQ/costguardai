import type { providerCredentials } from '@costguardai/db'

type Cred = typeof providerCredentials.$inferSelect

interface UsageItem {
  model: string
  tokensIn: number
  tokensOut: number
  costUsd: number
}

// Gemini usage API is not publicly available for cost tracking
// Stub returns empty array — extend when Gemini provides a usage API
export async function syncGemini(_cred: Cred, _date: string): Promise<UsageItem[]> {
  return []
}
