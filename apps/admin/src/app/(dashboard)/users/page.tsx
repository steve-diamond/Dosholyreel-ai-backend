'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { Search, Ban, CheckCircle, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'

interface AdminUser {
  _id: string
  email: string
  username: string
  firstName: string
  lastName: string
  role: string
  subscriptionTier: string
  isActive: boolean
  isBanned: boolean
  videosCount: number
  followersCount: number
  createdAt: string
}

const TIERS: Record<string, string> = {
  free: 'bg-slate-500/20 text-slate-400',
  starter: 'bg-blue-500/20 text-blue-400',
  pro: 'bg-brand-500/20 text-brand-400',
  church: 'bg-purple-500/20 text-purple-400',
  enterprise: 'bg-gold/20 text-[#fcc419]',
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const limit = 20

  useEffect(() => {
    setLoading(true)
    adminApi
      .get<{ users: AdminUser[]; total: number }>('/admin/users', {
        params: { page, limit, search: search || undefined },
      })
      .then((res) => {
        setUsers(res.data.users)
        setTotal(res.data.total)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [page, search])

  async function toggleBan(userId: string, isBanned: boolean) {
    await adminApi.patch(`/admin/users/${userId}/${isBanned ? 'unban' : 'ban'}`)
    setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isBanned: !isBanned } : u)))
  }

  const pages = Math.ceil(total / limit)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-slate-400 text-sm mt-0.5">{total.toLocaleString()} total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search by name, email or username…"
          className="w-full pl-9 pr-4 py-2 bg-[#13131f] border border-[#1e1e2e] rounded-lg text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      {/* Table */}
      <div className="bg-[#13131f] border border-[#1e1e2e] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e1e2e]">
              {['User', 'Role', 'Plan', 'Videos', 'Followers', 'Joined', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-[#1e1e2e] animate-pulse">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-5 py-3.5">
                        <div className="h-4 bg-[#1e1e2e] rounded w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              : users.map((user) => (
                  <tr key={user._id} className="border-b border-[#1e1e2e] hover:bg-white/[0.02] transition">
                    <td className="px-5 py-3.5">
                      <div>
                        <div className="font-medium text-white">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-slate-500 text-xs">@{user.username}</div>
                        <div className="text-slate-600 text-xs">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 capitalize">{user.role}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold capitalize ${TIERS[user.subscriptionTier] ?? ''}`}>
                        {user.subscriptionTier}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">{user.videosCount}</td>
                    <td className="px-5 py-3.5 text-slate-400">{user.followersCount.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${user.isBanned ? 'text-red-400' : user.isActive ? 'text-emerald-400' : 'text-slate-400'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.isBanned ? 'bg-red-400' : user.isActive ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                        {user.isBanned ? 'Banned' : user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => toggleBan(user._id, user.isBanned)}
                        className={`p-1.5 rounded transition ${user.isBanned ? 'text-emerald-400 hover:bg-emerald-400/10' : 'text-red-400 hover:bg-red-400/10'}`}
                        title={user.isBanned ? 'Unban user' : 'Ban user'}
                      >
                        {user.isBanned ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#1e1e2e]">
            <span className="text-xs text-slate-500">
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded hover:bg-white/5 disabled:opacity-30 transition"
              >
                <ChevronLeft className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="p-1.5 rounded hover:bg-white/5 disabled:opacity-30 transition"
              >
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
