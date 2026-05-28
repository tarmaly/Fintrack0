import { NextRequest, NextResponse } from 'next/server'
import { WebhookSchema } from '@/lib/validators/upload'

// Delegate to /api/upload after verifying the shared secret
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization')
  const expected = `Bearer ${process.env.N8N_WEBHOOK_SECRET}`

  if (!authHeader || authHeader !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = WebhookSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

  // Forward to /api/upload — reuse cookies from the incoming request
  const uploadUrl = new URL('/api/upload', request.nextUrl.origin)
  const response = await fetch(uploadUrl.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: request.headers.get('cookie') ?? '',
    },
    body: JSON.stringify({
      input: parsed.data.input,
      input_type: parsed.data.input_type,
    }),
  })

  const result = await response.json()
  return NextResponse.json(result, { status: response.status })
}
