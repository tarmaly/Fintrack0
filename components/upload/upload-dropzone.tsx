'use client'

import { useState, useRef } from 'react'
import { Upload, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'

type State = 'idle' | 'loading' | 'success' | 'review' | 'error'

export default function UploadDropzone() {
  const [state, setState] = useState<State>('idle')
  const [result, setResult] = useState<{ transaction_id: string | null; review_queue_id: string | null } | null>(null)
  const [text, setText] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function submit(input: string, input_type: 'image' | 'text') {
    setState('loading')
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, input_type }),
      })
      const json = await res.json()
      setResult(json)
      setState(json.status === 'success' ? 'success' : json.status === 'review_needed' ? 'review' : 'error')
    } catch {
      setState('error')
    }
  }

  async function handleFile(file: File) {
    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = (e.target?.result as string).split(',')[1]
      submit(base64, 'image')
    }
    reader.readAsDataURL(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file?.type.startsWith('image/')) handleFile(file)
  }

  if (state === 'success') {
    return (
      <div className="bg-[#1a1a1a] border border-[#22c55e]/30 rounded-xl p-8 text-center">
        <CheckCircle className="mx-auto text-[#22c55e] mb-3" size={36} />
        <p className="text-[#f5f5f5] font-medium">Transaction extracted and saved</p>
        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => { setState('idle'); setText('') }}
            className="px-4 py-2 bg-[#222] hover:bg-[#2a2a2a] rounded-lg text-sm text-[#888] transition-colors"
          >
            Upload another
          </button>
          <Link
            href="/dashboard/transactions"
            className="px-4 py-2 bg-[#1d4ed8] hover:bg-[#1e40af] rounded-lg text-sm text-white transition-colors"
          >
            View transactions
          </Link>
        </div>
      </div>
    )
  }

  if (state === 'review') {
    return (
      <div className="bg-[#1a1a1a] border border-[#f59e0b]/30 rounded-xl p-8 text-center">
        <AlertCircle className="mx-auto text-[#f59e0b] mb-3" size={36} />
        <p className="text-[#f5f5f5] font-medium">Sent to review queue</p>
        <p className="text-sm text-[#888] mt-1">Confidence below 85% or duplicate detected</p>
        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => { setState('idle'); setText('') }}
            className="px-4 py-2 bg-[#222] hover:bg-[#2a2a2a] rounded-lg text-sm text-[#888] transition-colors"
          >
            Upload another
          </button>
          <Link
            href="/dashboard/review"
            className="px-4 py-2 bg-[#f59e0b] hover:bg-[#d97706] rounded-lg text-sm text-black font-medium transition-colors"
          >
            Review queue
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-2xl">
      {/* Drag-and-drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onClick={() => fileRef.current?.click()}
        className={`bg-[#1a1a1a] border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
          dragging ? 'border-[#1d4ed8] bg-[#1d4ed8]/5' : 'border-[#2a2a2a] hover:border-[#333]'
        }`}
      >
        <Upload className="mx-auto text-[#555] mb-3" size={28} />
        <p className="text-sm text-[#888]">
          Drop a screenshot here or{' '}
          <span className="text-[#3b82f6]">browse</span>
        </p>
        <p className="text-xs text-[#555] mt-1">PNG, JPG, WEBP — bank notification, receipt, statement</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
        />
      </div>

      <div className="text-center text-xs text-[#555]">— or paste text —</div>

      {/* Text input */}
      <div className="space-y-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste transaction text, email snippet, or notification…"
          rows={4}
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-[#f5f5f5] placeholder-[#555] outline-none focus:border-[#1d4ed8] resize-none transition-colors"
        />
        <button
          onClick={() => text.trim() && submit(text.trim(), 'text')}
          disabled={!text.trim() || state === 'loading'}
          className="w-full py-2.5 bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {state === 'loading' && <Loader2 size={14} className="animate-spin" />}
          {state === 'loading' ? 'Extracting…' : 'Extract Transaction'}
        </button>
      </div>

      {state === 'error' && (
        <p className="text-xs text-[#ef4444] text-center">Extraction failed. Try again or check your input.</p>
      )}
    </div>
  )
}
