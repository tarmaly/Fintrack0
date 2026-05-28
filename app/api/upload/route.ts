import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractFromText, extractFromImage } from '@/lib/claude/extraction'
import { categorize } from '@/lib/claude/categorization'
import { scoreConfidence, needsReview } from '@/lib/claude/confidence'
import { isDuplicate } from '@/lib/utils/dedupe'
import { fuzzyMatch, normalizeName } from '@/lib/utils/fuzzy-match'
import { dollarsToCents } from '@/lib/utils/formatting'
import { UploadSchema } from '@/lib/validators/upload'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = UploadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { input, input_type } = parsed.data

  // Extract
  let extraction
  try {
    extraction = input_type === 'image'
      ? await extractFromImage(input)
      : await extractFromText(input)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Extraction failed'
    await logUpload(supabase, user.id, input, null, 'error', msg, null)
    return NextResponse.json({ error: 'Extraction failed', detail: msg }, { status: 502 })
  }

  const confidence = scoreConfidence(extraction)
  const amountCents = dollarsToCents(extraction.amount)

  // Resolve or create merchant
  const merchantId = await resolveOrCreateMerchant(supabase, user.id, extraction.merchant)

  // Resolve category
  const categoryId = await resolveCategoryId(supabase, user.id, extraction.merchant, amountCents)

  // Duplicate check
  const duplicate = await isDuplicate(supabase, user.id, merchantId, amountCents, extraction.date)

  if (duplicate) {
    const uploadId = await logUpload(supabase, user.id, input, extraction, 'review_needed', null, null)
    const queueId = await insertReviewQueue(supabase, user.id, uploadId, extraction, 'duplicate')
    return NextResponse.json({
      upload_id: uploadId,
      status: 'review_needed',
      transaction_id: null,
      review_queue_id: queueId,
    })
  }

  if (needsReview(confidence)) {
    const uploadId = await logUpload(supabase, user.id, input, extraction, 'review_needed', null, null)
    const queueId = await insertReviewQueue(supabase, user.id, uploadId, extraction, 'low_confidence')
    return NextResponse.json({
      upload_id: uploadId,
      status: 'review_needed',
      transaction_id: null,
      review_queue_id: queueId,
    })
  }

  // Auto-insert
  const { data: txn, error: txnError } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
      merchant_id: merchantId,
      category_id: categoryId,
      amount: amountCents,
      date: extraction.date,
      time: extraction.time ?? null,
      card_last_four: extraction.card_last_four ?? null,
      account: extraction.account ?? null,
      raw_text: extraction.raw_text,
      confidence_score: confidence,
      reviewed: false,
    })
    .select('id')
    .single()

  if (txnError || !txn) {
    return NextResponse.json({ error: 'Failed to insert transaction' }, { status: 500 })
  }

  const uploadId = await logUpload(supabase, user.id, input, extraction, 'success', null, txn.id)

  return NextResponse.json({
    upload_id: uploadId,
    status: 'success',
    transaction_id: txn.id,
    review_queue_id: null,
  })
}

async function resolveOrCreateMerchant(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  merchantName: string
): Promise<string> {
  const { data: merchants } = await supabase
    .from('merchants')
    .select('id, name, aliases')
    .eq('user_id', userId)

  if (merchants?.length) {
    const allNames = merchants.flatMap((m) => [m.name, ...m.aliases])
    const match = fuzzyMatch(merchantName, allNames)
    if (match) {
      const found = merchants.find(
        (m) => normalizeName(m.name) === normalizeName(match) ||
          m.aliases.some((a) => normalizeName(a) === normalizeName(match))
      )
      if (found) return found.id
    }
  }

  // Create new merchant
  const { data: newMerchant } = await supabase
    .from('merchants')
    .insert({ user_id: userId, name: merchantName, aliases: [] })
    .select('id')
    .single()

  return newMerchant!.id
}

async function resolveCategoryId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  merchantName: string,
  amountCents: number
): Promise<string | null> {
  const categoryName = await categorize(merchantName, amountCents)

  const { data } = await supabase
    .from('categories')
    .select('id')
    .eq('user_id', userId)
    .eq('name', categoryName)
    .single()

  return data?.id ?? null
}

async function logUpload(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  rawInput: string,
  extractedJson: unknown,
  status: 'success' | 'review_needed' | 'error',
  errorMessage: string | null,
  transactionId: string | null
): Promise<string> {
  const { data } = await supabase
    .from('upload_history')
    .insert({
      user_id: userId,
      raw_input: rawInput,
      extracted_json: extractedJson as never,
      status,
      error_message: errorMessage,
      transaction_id: transactionId,
      processed_at: new Date().toISOString(),
    })
    .select('id')
    .single()

  return data!.id
}

async function insertReviewQueue(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  uploadHistoryId: string,
  extractedJson: unknown,
  reason: 'low_confidence' | 'duplicate' | 'merchant_unknown' | 'other'
): Promise<string> {
  const { data } = await supabase
    .from('review_queue')
    .insert({
      user_id: userId,
      upload_history_id: uploadHistoryId,
      extracted_json: extractedJson as never,
      reason,
    })
    .select('id')
    .single()

  return data!.id
}
