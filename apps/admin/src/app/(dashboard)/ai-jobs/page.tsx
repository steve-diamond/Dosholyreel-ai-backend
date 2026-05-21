'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'

interface AIJob {
  _id: string
  type: string
  status: 'waiting' | 'active' | 'completed' | 'failed'
  userId: string
  createdAt: string
  completedAt?: string
  error?: string
}

const STATUS_COLORS: Record<string, string> = {
  waiting: 'bg-yellow-500/15 text-yellow-400',
  active: 'bg-blue-500/15 text-blue-400',
  completed: 'bg-emerald-500/15 text-emerald-400',
  failed: 'bg-red-500/15 text-red-400',
}

export default function AIJobsPage() {
  const [jobs, setJobs] = useState<AIJob[]>([])
  const [stats, setStats] = useState({ totalTokensUsed: 0, totalRequests: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminApi.get<{ success: boolean; data: AIJob[] }>('/admin/ai'),
      adminApi.get<{ success: boolean; data: typeof stats }>('/admin/ai'),
    ]).then(([, s]) => {
      setStats(s.data.data)
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">AI Jobs</h1>
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Total AI Requests</div>
          <div className="text-2xl font-bold text-white">{stats.totalRequests.toLocaleString()}</div>
        </div>
        <div className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Tokens Used</div>
          <div className="text-2xl font-bold text-white">{stats.totalTokensUsed.toLocaleString()}</div>
        </div>
        <div className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Active Jobs</div>
          <div className="text-2xl font-bold text-white">{jobs.filter((j) => j.status === 'active').length}</div>
        </div>
      </div>
      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : jobs.length === 0 ? (
        <p className="text-slate-400">No AI jobs recorded yet.</p>
      ) : (
        <div className="rounded-xl border border-[#1e1e2e] overflow-hidden">
          <table className="w-full text-sm text-slate-300">
            <thead>
              <tr className="bg-[#1e1e2e] text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Created</th>
                <th className="px-4 py-3 text-left">Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1e2e]">
              {jobs.map((j) => (
                <tr key={j._id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-medium text-white">{j.type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[j.status]}`}>
                      {j.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{new Date(j.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3 text-red-400 text-xs">{j.error ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
