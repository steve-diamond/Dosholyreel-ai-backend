'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'

interface Church {
  _id: string
  name: string
  email: string
  denomination: string
  city: string
  country: string
  isVerified: boolean
  createdAt: string
}

export default function ChurchesPage() {
  const [churches, setChurches] = useState<Church[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.get<{ success: boolean; data: Church[] }>('/admin/churches/pending')
      .then((r) => setChurches(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  async function verify(id: string) {
    await adminApi.patch(`/churches/${id}/verify`)
    setChurches((prev) => prev.filter((c) => c._id !== id))
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Church Verifications</h1>
      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : churches.length === 0 ? (
        <p className="text-slate-400">No pending verifications.</p>
      ) : (
        <div className="rounded-xl border border-[#1e1e2e] overflow-hidden">
          <table className="w-full text-sm text-slate-300">
            <thead>
              <tr className="bg-[#1e1e2e] text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Denomination</th>
                <th className="px-4 py-3 text-left">Location</th>
                <th className="px-4 py-3 text-left">Submitted</th>
                <th className="px-4 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1e2e]">
              {churches.map((c) => (
                <tr key={c._id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-medium text-white">{c.name}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.denomination}</td>
                  <td className="px-4 py-3">{c.city}, {c.country}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => verify(c._id)}
                      className="px-3 py-1 rounded-lg bg-brand-500/15 text-brand-400 text-xs font-medium hover:bg-brand-500/25 transition"
                    >
                      Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
