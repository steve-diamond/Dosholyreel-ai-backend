'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { Flag } from 'lucide-react'

interface FlaggedItem {
  _id: string
  type: 'video' | 'post' | 'comment'
  title?: string
  content?: string
  reporter: string
  reason: string
  createdAt: string
}

export default function ModerationPage() {
  const [items, setItems] = useState<FlaggedItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.get<{ success: boolean; data: FlaggedItem[] }>('/admin/moderation')
      .then((r) => setItems(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Content Moderation</h1>
      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Flag className="w-10 h-10 text-slate-600 mb-4" />
          <p className="text-slate-400 font-medium">No flagged content</p>
          <p className="text-slate-600 text-sm mt-1">All clear! No items need review.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs uppercase tracking-wider text-brand-400 font-medium">{item.type}</span>
                  <h3 className="text-white font-semibold mt-1">{item.title ?? item.content?.slice(0, 80)}</h3>
                  <p className="text-slate-500 text-sm mt-1">Reported by: {item.reporter} — {item.reason}</p>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition">
                    Approve
                  </button>
                  <button className="px-3 py-1.5 text-xs rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 transition">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
