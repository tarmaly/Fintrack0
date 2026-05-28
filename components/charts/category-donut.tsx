'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatCurrency } from '@/lib/utils/formatting'

const COLORS = [
  '#1d4ed8', '#3b82f6', '#06b6d4', '#22c55e', '#f59e0b',
  '#ef4444', '#8b5cf6', '#ec4899', '#84cc16', '#f97316',
]

interface Props {
  data: { name: string; value: number }[]
}

export default function CategoryDonut({ data }: Props) {
  if (!data.length) {
    return <div className="h-48 flex items-center justify-center text-[#555] text-sm">No data</div>
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8 }}
          labelStyle={{ color: '#888', fontSize: 11 }}
          formatter={(value) => [formatCurrency(Number(value)), '']}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span style={{ color: '#888', fontSize: 11 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
