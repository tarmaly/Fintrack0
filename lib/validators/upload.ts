import { z } from 'zod'

export const UploadSchema = z.object({
  input: z.string().min(1),
  input_type: z.enum(['image', 'text']),
})

export const WebhookSchema = z.object({
  input: z.string().min(1),
  input_type: z.enum(['image', 'text']),
  source: z.string().min(1),
})
