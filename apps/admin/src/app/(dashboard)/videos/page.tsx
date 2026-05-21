'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { Search, Eye, Flag, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'

interface AdminVideo {
  _id: string
  title: string
  status: string
  duration: number
  viewsCount: number
  likesCount: number
  userId: { firstName: string; lastName: string; username: string } | null
  platform: string[]
  isFlagged: boolean
  createdAt: string
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'text-slate-400',
  processing: 'text-blue-400',
  ready: 'text-emerald-400',
  published: 'text-brand-400',
  failed: 'text-red-400',
}

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<AdminVideo[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const limit = 20

  useEffect(() => {
    setLoading(true)
    adminApi
      .get<{ videos: AdminVideo[]; total: number }>('/admin/videos', {
        params: { page, limit, search: search || undefined },
      })
      .then((res) => {
        setVideos(res.data.videos)
        setTotal(res.data.total)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [page, search])

  async function flagVideo(videoId: string, isFlagged: boolean) {
    await adminApi.patch(`/admin/videos/${videoId}/${isFlagged ? 'unflag' : 'flag'}`)
    setVideos((prev) => prev.map((v) => (v._id === videoId ? { ...v, isFlagged: !isFlagged } : v)))
  }

  const pages = Math.ceil(total / limit)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Videos</h1>
        <p className="text-slate-400 text-sm mt-0.5">{total.toLocaleString()} total videos</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search videos…"
          className="w-full pl-9 pr-4 py-2 bg-[#13131f] border border-[#1e1e2e] rounded-lg text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      <div className="bg-[#13131f] border border-[#1e1e2e] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e1e2e]">
              {['Title', 'Creator', 'Status', 'Views', 'Likes', 'Platforms', 'Created', 'Actions'].map((h) => (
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
                      <td key={j} className="px-5 py-3.5"><div className="h-4 bg-[#1e1e2e] rounded w-20" /></td>
                    ))}
                  </tr>
                ))
              : videos.map((video) => (
                  <tr key={video._id} className={`border-b border-[#1e1e2e] hover:bg-white/[0.02] transition ${video.isFlagged ? 'bg-red-500/5' : ''}`}>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-white max-w-[200px] truncate">{video.title}</div>
                      <div className="text-slate-600 text-xs">{Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">
                      {video.userId ? (
                        <div>
                          <div>{video.userId.firstName} {video.userId.lastName}</div>
                          <div className="text-slate-600">@{video.userId.username}</div>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold capitalize ${STATUS_COLORS[video.status] ?? 'text-slate-400'}`}>
                        {video.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">{video.viewsCount.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-slate-400">{video.likesCount.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">{video.platform.join(', ') || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">{new Date(video.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => flagVideo(video._id, video.isFlagged)}
                        className={`p-1.5 rounded transition ${video.isFlagged ? 'text-emerald-400 hover:bg-emerald-400/10' : 'text-orange-400 hover:bg-orange-400/10'}`}
                        title={video.isFlagged ? 'Remove flag' : 'Flag video'}
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>

        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#1e1e2e]">
            <span className="text-xs text-slate-500">Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded hover:bg-white/5 disabled:opacity-30">
                <ChevronLeft className="w-4 h-4 text-slate-400" />
              </button>
              <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="p-1.5 rounded hover:bg-white/5 disabled:opacity-30">
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
