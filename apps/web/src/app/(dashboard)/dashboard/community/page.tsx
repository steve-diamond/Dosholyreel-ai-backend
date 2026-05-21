'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { GlassCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { formatRelativeTime } from '@/lib/utils'

interface Post {
  _id: string
  content: string
  type: string
  userId: { firstName: string; lastName: string; username: string; avatar?: string }
  likesCount: number
  commentsCount: number
  createdAt: string
}

export default function CommunityPage() {
  const [tab, setTab] = useState<'feed' | 'prayer' | 'testimonies'>('feed')
  const [newPost, setNewPost] = useState('')
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const endpoint = tab === 'prayer' ? '/community/prayers' : tab === 'testimonies' ? '/community/testimonies' : '/community/feed'

  const { data, isLoading } = useQuery({
    queryKey: ['community', tab],
    queryFn: () => apiClient.get(endpoint).then((r) => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (content: string) =>
      apiClient.post(tab === 'prayer' ? '/community/prayers' : tab === 'testimonies' ? '/community/testimonies' : '/community/posts', { content }).then((r) => r.data),
    onSuccess: () => {
      setNewPost('')
      queryClient.invalidateQueries({ queryKey: ['community', tab] })
      toast({ title: 'Posted!', variant: 'success' })
    },
    onError: () => toast({ title: 'Failed to post', variant: 'destructive' }),
  })

  const posts: Post[] = data?.data ?? []

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Community</h1>
        <p className="text-dark-300 mt-1">Connect with believers worldwide</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['feed', 'prayer', 'testimonies'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
              tab === t ? 'bg-brand-500 text-white' : 'bg-dark-800 text-dark-300 hover:text-white'
            }`}
          >
            {t === 'prayer' ? '🙏 Prayers' : t === 'testimonies' ? '✨ Testimonies' : '🌐 Feed'}
          </button>
        ))}
      </div>

      {/* Compose */}
      <GlassCard>
        <CardContent className="p-4">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder={tab === 'prayer' ? 'Share a prayer request...' : tab === 'testimonies' ? 'Share your testimony...' : 'What\'s on your heart?'}
            rows={3}
            className="w-full bg-transparent text-white placeholder-dark-400 resize-none outline-none text-sm"
          />
          <div className="flex justify-end mt-3">
            <Button
              size="sm"
              variant="gradient"
              onClick={() => newPost.trim() && createMutation.mutate(newPost)}
              loading={createMutation.isPending}
              disabled={!newPost.trim()}
            >
              Post
            </Button>
          </div>
        </CardContent>
      </GlassCard>

      {/* Posts */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-dark-800 animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <GlassCard>
          <CardContent className="p-8 text-center text-dark-400">No posts yet. Be the first!</CardContent>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <GlassCard key={post._id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-sm font-bold">
                    {post.userId?.firstName?.[0] ?? '?'}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {post.userId?.firstName} {post.userId?.lastName}
                    </p>
                    <p className="text-dark-400 text-xs">{formatRelativeTime(post.createdAt)}</p>
                  </div>
                </div>
                <p className="text-dark-200 text-sm leading-relaxed">{post.content}</p>
                <div className="flex gap-4 mt-3 text-xs text-dark-400">
                  <span>❤️ {post.likesCount}</span>
                  <span>💬 {post.commentsCount}</span>
                </div>
              </CardContent>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
