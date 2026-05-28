import Anthropic from '@anthropic-ai/sdk'
import { CATEGORIZATION_SYSTEM_PROMPT } from './prompts'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export const SYSTEM_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transportation',
  'Gas',
  'Entertainment',
  'Subscriptions',
  'Shopping',
  'Health & Fitness',
  'Travel',
  'Utilities',
  'Education',
  'Personal Care',
  'Home',
  'Investments',
  'Other',
] as const

export type CategoryName = typeof SYSTEM_CATEGORIES[number]

export async function categorize(merchant: string, amount?: number): Promise<CategoryName> {
  const context = amount ? `Merchant: ${merchant}, Amount: $${(amount / 100).toFixed(2)}` : `Merchant: ${merchant}`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001', // haiku for low-cost categorization calls
    max_tokens: 32,
    system: CATEGORIZATION_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: context }],
  })

  if (response.content[0].type !== 'text') return 'Other'

  const result = response.content[0].text.trim()
  return SYSTEM_CATEGORIES.includes(result as CategoryName)
    ? (result as CategoryName)
    : 'Other'
}
