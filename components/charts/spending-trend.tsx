'use client'

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { formatCurrency, formatDateShort } from '@/lib/utils/formatting'

interface Props {
  data: { date: string; amount: number }[]
}

export default function SpendingTrend({ data }: Props) {
  if (!data.length) {
    return <div className="h-48 flex items-center justify-center text-[#555] text-sm">No data</div>
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateShort}
          tick={{ fill: '#555', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v) => `$${(v / 100).toFixed(0)}`}
          tick={{ fill: '#555', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={50}
        />
        <Tooltip
          contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8 }}
          labelFormatter={(label) => formatDateShort(String(label))}
          formatter={(value) => [formatCurrency(Number(value)), 'Spent']}
        />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#1d4ed8"
          strokeWidth={2}
          fill="url(#blueGrad)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
