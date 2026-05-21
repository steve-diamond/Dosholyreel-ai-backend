'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { GlassCard } from '@/components/ui/card'
import Link from 'next/link'
import { formatRelativeTime } from '@/lib/utils'

interface Video {
  _id: string
  title: string
  status: string
  thumbnail?: string
  createdAt: string
  analytics?: { views: number }
}

export default function VideosPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['videos'],
    queryFn: () => apiClient.get('/videos').then((r) => r.data),
  })

  const videos: Video[] = data?.data ?? []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Videos</h1>
          <p className="text-dark-300 mt-1">Manage and track your content</p>
        </div>
        <Link
          href="/dashboard/create"
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-brand-500 to-brand-600 text-white text-sm font-medium hover:from-brand-600 hover:to-brand-700 transition-all"
        >
          + New Video
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 rounded-xl bg-dark-800 animate-pulse" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <p className="text-dark-300 mb-4">No videos yet</p>
          <Link href="/dashboard/create" className="text-brand-400 hover:underline">
            Create your first video
          </Link>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video) => (
            <GlassCard key={video._id} className="overflow-hidden hover:border-brand-500/40 transition-colors">
              <div className="aspect-video bg-dark-800 flex items-center justify-center">
                {video.thumbnail ? (
                  <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-dark-400 text-4xl">🎬</span>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-white font-medium truncate">{video.title || 'Untitled Video'}</h3>
                <div className="flex items-center justify-between mt-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      video.status === 'published'
                        ? 'bg-green-500/20 text-green-400'
                        : video.status === 'rendering'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : video.status === 'failed'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-dark-600 text-dark-300'
                    }`}
                  >
                    {video.status}
                  </span>
                  <span className="text-xs text-dark-400">{formatRelativeTime(video.createdAt)}</span>
                </div>
                {video.analytics && (
                  <p className="text-xs text-dark-400 mt-1">{video.analytics.views ?? 0} views</p>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
