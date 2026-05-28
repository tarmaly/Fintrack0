'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  List,
  Upload,
  RefreshCw,
  AlertCircle,
  LogOut,
} from 'lucide-react'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/transactions', label: 'Transactions', icon: List },
  { href: '/dashboard/upload', label: 'Upload', icon: Upload },
  { href: '/dashboard/recurring', label: 'Recurring', icon: RefreshCw },
  { href: '/dashboard/review', label: 'Review Queue', icon: AlertCircle },
]

export default function DashboardNav({ user }: { user: { email?: string } }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <nav className="w-56 flex-shrink-0 bg-[#111111] border-r border-[#2a2a2a] flex flex-col">
      <div className="px-5 py-6 border-b border-[#2a2a2a]">
        <span className="text-lg font-bold tracking-tight text-[#f5f5f5]">Ledger</span>
      </div>

      <div className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-[#1d4ed8]/20 text-[#3b82f6] font-medium'
                  : 'text-[#888] hover:text-[#f5f5f5] hover:bg-[#1a1a1a]'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </div>

      <div className="px-3 py-4 border-t border-[#2a2a2a]">
        <p className="px-3 text-xs text-[#555] truncate mb-2">{user.email}</p>
        <button
          onClick={signOut}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-[#888] hover:text-[#ef4444] hover:bg-[#1a0000] transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </nav>
  )
}
