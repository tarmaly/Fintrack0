import Anthropic from '@anthropic-ai/sdk'
import type { ExtractionResult } from '@/types/domain'
import { EXTRACTION_SYSTEM_PROMPT } from './prompts'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function extractFromText(text: string): Promise<ExtractionResult> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: text }],
  })

  return parseExtractionResponse(response.content[0], text)
}

export async function extractFromImage(base64Image: string): Promise<ExtractionResult> {
  const mediaType = detectMediaType(base64Image)

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: base64Image,
            },
          },
          {
            type: 'text',
            text: 'Extract the transaction data from this image.',
          },
        ],
      },
    ],
  })

  return parseExtractionResponse(response.content[0], base64Image)
}

function detectMediaType(base64: string): 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp' {
  // Check the first few characters of base64 to identify image type
  const header = atob(base64.slice(0, 16))
  if (header.startsWith('\xFF\xD8')) return 'image/jpeg'
  if (header.startsWith('\x89PNG')) return 'image/png'
  if (header.startsWith('GIF')) return 'image/gif'
  return 'image/jpeg' // default fallback
}

function parseExtractionResponse(
  content: Anthropic.Messages.ContentBlock,
  rawInput: string
): ExtractionResult {
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude')
  }

  let parsed: ExtractionResult
  try {
    parsed = JSON.parse(content.text)
  } catch {
    // Strip any accidental markdown fences and retry
    const cleaned = content.text.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
    try {
      parsed = JSON.parse(cleaned)
    } catch {
      // Extraction failed entirely — return low confidence shell
      return {
        merchant: 'Unknown',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        raw_text: rawInput,
        confidence: 0,
      }
    }
  }

  return {
    ...parsed,
    raw_text: parsed.raw_text ?? rawInput,
    confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0,
  }
}
