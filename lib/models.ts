import type { ApiType } from './types'

export const MODELS = {
  openai: {
    free:  'gpt-6-luna',
    paid:  'gpt-6-luna',
    labels: { free: 'GPT-6 Luna', paid: 'GPT-6 Luna' },
  },
  gemini: {
    free:  'gemini-2.5-flash',
    paid:  'gemini-2.5-flash',
    labels: { free: 'Gemini 2.5 Flash', paid: 'Gemini 2.5 Flash' },
  },
} as const

export function resolveModel(apiType: ApiType, userKey?: string) {
  const m = MODELS[apiType]
  const envKey = process.env[`${apiType.toUpperCase()}_API_KEY`] ?? ''
  return {
    model:  userKey ? m.paid : m.free,
    apiKey: userKey || envKey,
    tier:   (userKey ? 'paid' : 'free') as 'paid' | 'free',
  }
}
