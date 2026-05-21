'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Video,
  Church,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  Shield,
  Cpu,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Users', href: '/users', icon: Users },
  { label: 'Videos', href: '/videos', icon: Video },
  { label: 'Churches', href: '/churches', icon: Church },
  { label: 'Billing', href: '/billing', icon: CreditCard },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'AI Jobs', href: '/ai-jobs', icon: Cpu },
  { label: 'Moderation', href: '/moderation', icon: Shield },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 bg-[#0d0d1a] border-r border-[#1e1e2e] flex flex-col flex-shrink-0">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-[#1e1e2e]">
        <h1 className="text-lg font-extrabold text-white">
          Dos<span className="text-[#fcc419]">Holy</span>Reel
        </h1>
        <p className="text-[10px] text-slate-500 font-medium tracking-widest uppercase mt-0.5">Admin Console</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition mb-0.5',
                active
                  ? 'bg-brand-500/15 text-brand-400'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Admin badge */}
      <div className="px-4 py-4 border-t border-[#1e1e2e]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-[#fcc419] flex items-center justify-center text-xs font-bold text-white">
            A
          </div>
          <div>
            <div className="text-xs font-semibold text-white">Admin</div>
            <div className="text-[10px] text-slate-500">Super Admin</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
