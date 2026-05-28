import { z } from 'zod'

export const UpdateTransactionSchema = z.object({
  merchant: z.string().min(1).optional(),
  amount: z.number().int().positive().optional(), // cents
  category_id: z.string().uuid().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  reviewed: z.boolean().optional(),
})

export const TransactionQuerySchema = z.object({
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  category_id: z.string().uuid().optional(),
  merchant_search: z.string().optional(),
  min_amount: z.coerce.number().int().optional(),
  max_amount: z.coerce.number().int().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
})
