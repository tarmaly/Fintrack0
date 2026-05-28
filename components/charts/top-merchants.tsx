'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { formatCurrency } from '@/lib/utils/formatting'

interface Props {
  data: { name: string; amount: number }[]
}

export default function TopMerchants({ data }: Props) {
  if (!data.length) {
    return <div className="h-32 flex items-center justify-center text-[#555] text-sm">No data</div>
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 60, bottom: 0, left: 0 }}>
        <XAxis
          type="number"
          tickFormatter={(v) => `$${(v / 100).toFixed(0)}`}
          tick={{ fill: '#555', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: '#888', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip
          contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8 }}
          formatter={(value) => [formatCurrency(Number(value)), 'Spent']}
        />
        <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={i === 0 ? '#1d4ed8' : '#2a2a2a'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
