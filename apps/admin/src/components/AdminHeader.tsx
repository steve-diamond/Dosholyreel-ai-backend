'use client'

import { Bell, LogOut } from 'lucide-react'
import { useAdminStore } from '@/stores/admin.store'
import { useRouter } from 'next/navigation'

export function AdminHeader() {
  const { logout } = useAdminStore()
  const router = useRouter()

  async function handleLogout() {
    logout()
    router.replace('/login')
  }

  return (
    <header className="h-14 bg-[#0d0d1a] border-b border-[#1e1e2e] flex items-center justify-between px-6 flex-shrink-0">
      <div />
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-white/5 transition text-slate-400 hover:text-white">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  )
}
