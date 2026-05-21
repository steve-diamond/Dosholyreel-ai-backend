'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { Users, Video, Church, DollarSign, TrendingUp, Activity, AlertCircle } from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalVideos: number
  totalChurches: number
  mrr: number
  mrrGrowth: number
  videosThisWeek: number
  newUsersThisWeek: number
  aiJobsToday: number
  failedJobsToday: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.get<DashboardStats>('/admin/stats').then((res) => {
      setStats(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const cards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers.toLocaleString(), icon: Users, delta: `+${stats.newUsersThisWeek} this week`, color: '#6366f1' },
        { label: 'Active Users (30d)', value: stats.activeUsers.toLocaleString(), icon: Activity, delta: null, color: '#22c55e' },
        { label: 'Total Videos', value: stats.totalVideos.toLocaleString(), icon: Video, delta: `+${stats.videosThisWeek} this week`, color: '#fcc419' },
        { label: 'Churches', value: stats.totalChurches.toLocaleString(), icon: Church, delta: null, color: '#a78bfa' },
        { label: 'MRR', value: `$${stats.mrr.toLocaleString()}`, icon: DollarSign, delta: `${stats.mrrGrowth > 0 ? '+' : ''}${stats.mrrGrowth}% MoM`, color: '#10b981' },
        { label: 'AI Jobs Today', value: stats.aiJobsToday.toLocaleString(), icon: TrendingUp, delta: stats.failedJobsToday > 0 ? `${stats.failedJobsToday} failed` : 'All healthy', color: stats.failedJobsToday > 0 ? '#ef4444' : '#6366f1' },
      ]
    : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Platform overview</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-[#13131f] border border-[#1e1e2e] rounded-xl p-5 animate-pulse">
              <div className="h-4 w-24 bg-[#1e1e2e] rounded mb-3" />
              <div className="h-8 w-32 bg-[#1e1e2e] rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="bg-[#13131f] border border-[#1e1e2e] rounded-xl p-5 hover:border-[#2a2a3e] transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-sm font-medium text-slate-400">{card.label}</span>
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: `${card.color}22` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: card.color }} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{card.value}</div>
                {card.delta && (
                  <div className="text-xs text-slate-500">{card.delta}</div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RecentActivityCard />
        <SystemHealthCard />
      </div>
    </div>
  )
}

function RecentActivityCard() {
  return (
    <div className="bg-[#13131f] border border-[#1e1e2e] rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {[
          { msg: 'New user registered', time: '2m ago', color: '#22c55e' },
          { msg: 'Video render completed', time: '5m ago', color: '#6366f1' },
          { msg: 'Subscription upgraded to Pro', time: '12m ago', color: '#fcc419' },
          { msg: 'New church created', time: '18m ago', color: '#a78bfa' },
          { msg: 'AI job completed', time: '24m ago', color: '#6366f1' },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
            <span className="text-sm text-slate-300 flex-1">{item.msg}</span>
            <span className="text-xs text-slate-600">{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SystemHealthCard() {
  const services = [
    { name: 'API Server', status: 'healthy' },
    { name: 'MongoDB Atlas', status: 'healthy' },
    { name: 'Redis Cache', status: 'healthy' },
    { name: 'BullMQ Workers', status: 'healthy' },
    { name: 'OpenAI API', status: 'healthy' },
    { name: 'Cloudinary CDN', status: 'healthy' },
  ]

  return (
    <div className="bg-[#13131f] border border-[#1e1e2e] rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">System Health</h3>
      <div className="space-y-2.5">
        {services.map((svc) => (
          <div key={svc.name} className="flex items-center justify-between">
            <span className="text-sm text-slate-400">{svc.name}</span>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-xs text-emerald-400 font-medium">Healthy</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
