export interface Transaction {
  id: string
  merchant: string
  merchantId: string | null
  category: string
  categoryId: string | null
  amount: number // cents
  date: string
  time: string | null
  cardLastFour: string | null
  account: string | null
  rawText: string
  confidenceScore: number
  reviewed: boolean
  archivedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  color: string | null
  isSystem: boolean
  transactionCount?: number
}

export interface Merchant {
  id: string
  name: string
  aliases: string[]
  categoryId: string | null
  category?: string
  transactionCount?: number
}

export interface RecurringPayment {
  id: string
  merchantId: string
  merchant: string
  amount: number // cents
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual'
  nextDueDate: string
  lastOccurrence: string
  occurrenceCount: number
  confidence: number
  isActive: boolean
}

export interface ReviewQueueItem {
  id: string
  uploadHistoryId: string
  extractedJson: ExtractionResult
  reason: 'low_confidence' | 'duplicate' | 'merchant_unknown' | 'other'
  status: 'pending' | 'approved' | 'rejected' | 'edited'
  userNotes: string | null
  createdAt: string
}

export interface ExtractionResult {
  merchant: string
  amount: number // dollars from Claude, converted to cents before DB insert
  date: string
  time?: string | null
  card_last_four?: string | null
  account?: string | null
  raw_text: string
  confidence: number
}

export type TimeRange = 'week' | 'month' | 'year' | 'all'
