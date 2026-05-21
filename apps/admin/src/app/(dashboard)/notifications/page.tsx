'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'

interface Notification {
  _id: string
  title: string
  body: string
  type: string
  sentTo: number
  createdAt: string
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', body: '' })
  const [sending, setSending] = useState(false)

  useEffect(() => {
    adminApi.get<{ success: boolean; data: Notification[] }>('/notifications/admin/broadcast')
      .then((r) => setNotifications(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function broadcast() {
    if (!form.title || !form.body) return
    setSending(true)
    try {
      await adminApi.post('/notifications/admin/broadcast', form)
      setShowForm(false)
      setForm({ title: '', body: '' })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Notifications</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 rounded-lg bg-brand-500 text-white text-sm font-medium hover:bg-brand-600 transition"
        >
          Broadcast Message
        </button>
      </div>

      {showForm && (
        <div className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-6 mb-6">
          <h2 className="text-white font-semibold mb-4">Send Broadcast Notification</h2>
          <input
            className="w-full mb-3 px-4 py-2 rounded-lg bg-[#13131f] border border-[#1e1e2e] text-white text-sm placeholder-slate-600 focus:outline-none focus:border-brand-500"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <textarea
            rows={3}
            className="w-full mb-4 px-4 py-2 rounded-lg bg-[#13131f] border border-[#1e1e2e] text-white text-sm placeholder-slate-600 focus:outline-none focus:border-brand-500 resize-none"
            placeholder="Message body"
            value={form.body}
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
          />
          <div className="flex gap-2">
            <button
              onClick={broadcast}
              disabled={sending}
              className="px-4 py-2 rounded-lg bg-brand-500 text-white text-sm font-medium disabled:opacity-50"
            >
              {sending ? 'Sending…' : 'Send to All Users'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg bg-white/5 text-slate-400 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : notifications.length === 0 ? (
        <p className="text-slate-400">No broadcast notifications sent yet.</p>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n._id} className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-white font-semibold">{n.title}</h3>
                  <p className="text-slate-400 text-sm mt-1">{n.body}</p>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <div>{new Date(n.createdAt).toLocaleDateString()}</div>
                  <div className="mt-1">{n.sentTo ?? '—'} recipients</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
