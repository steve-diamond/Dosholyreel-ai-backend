'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { BarChart3, TrendingUp, Video, Users } from 'lucide-react'

interface AnalyticsStats {
  totalUsers: number
  activeUsers: number
  totalVideos: number
  newUsersThisWeek: number
  videosThisWeek: number
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null)

  useEffect(() => {
    adminApi.get<{ success: boolean; data: AnalyticsStats }>('/admin/stats')
      .then((r) => setStats(r.data.data))
      .catch(() => {})
  }, [])

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, sub: `+${stats?.newUsersThisWeek ?? 0} this week`, icon: Users },
    { label: 'Active Users (30d)', value: stats?.activeUsers ?? 0, sub: '', icon: TrendingUp },
    { label: 'Total Videos', value: stats?.totalVideos ?? 0, sub: `+${stats?.videosThisWeek ?? 0} this week`, icon: Video },
    { label: 'Engagement Rate', value: '—', sub: 'Coming soon', icon: BarChart3 },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Analytics</h1>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 uppercase tracking-wider">{c.label}</span>
              <c.icon className="w-4 h-4 text-brand-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {typeof c.value === 'number' ? c.value.toLocaleString() : c.value}
            </div>
            {c.sub && <div className="text-xs text-slate-500 mt-1">{c.sub}</div>}
          </div>
        ))}
      </div>
      <div className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-8 flex items-center justify-center">
        <p className="text-slate-500 text-sm">Detailed charts and growth metrics coming soon.</p>
      </div>
    </div>
  )
}
