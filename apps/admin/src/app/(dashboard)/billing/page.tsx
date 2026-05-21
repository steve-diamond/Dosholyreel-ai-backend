'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { TrendingUp, TrendingDown, DollarSign, Users } from 'lucide-react'

interface BillingStats {
  mrr: number
  mrrGrowth: number
  totalSubscriptions: number
  activeSubscriptions: number
  trialSubscriptions: number
  cancelledThisMonth: number
}

export default function BillingPage() {
  const [stats, setStats] = useState<BillingStats | null>(null)

  useEffect(() => {
    adminApi.get<{ success: boolean; data: BillingStats }>('/admin/stats')
      .then((r) => setStats({
        mrr: r.data.data.mrr ?? 0,
        mrrGrowth: r.data.data.mrrGrowth ?? 0,
        totalSubscriptions: 0,
        activeSubscriptions: 0,
        trialSubscriptions: 0,
        cancelledThisMonth: 0,
      }))
      .catch(() => {})
  }, [])

  const cards = [
    { label: 'Monthly Recurring Revenue', value: `$${(stats?.mrr ?? 0).toLocaleString()}`, icon: DollarSign, trend: stats?.mrrGrowth },
    { label: 'Active Subscriptions', value: stats?.activeSubscriptions.toLocaleString() ?? '0', icon: Users, trend: null },
    { label: 'Trial Subscriptions', value: stats?.trialSubscriptions.toLocaleString() ?? '0', icon: Users, trend: null },
    { label: 'Cancelled This Month', value: stats?.cancelledThisMonth.toLocaleString() ?? '0', icon: TrendingDown, trend: null },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Billing & Revenue</h1>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-500 uppercase tracking-wider">{c.label}</span>
              <c.icon className="w-4 h-4 text-brand-400" />
            </div>
            <div className="text-2xl font-bold text-white">{c.value}</div>
            {c.trend != null && (
              <div className={`flex items-center gap-1 text-xs mt-1 ${c.trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {c.trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(c.trend).toFixed(1)}% vs last month
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
        <p className="text-slate-400 text-sm">Detailed billing history and Stripe dashboard integration coming soon.</p>
      </div>
    </div>
  )
}
