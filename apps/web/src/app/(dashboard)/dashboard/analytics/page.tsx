'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { GlassCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNumber } from '@/lib/utils'

export default function AnalyticsPage() {
  const { data } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: () => apiClient.get('/analytics/dashboard').then((r) => r.data),
  })

  const stats = data?.data ?? {}

  const metrics = [
    { label: 'Total Videos', value: stats.totalVideos ?? 0, icon: '🎬', color: 'from-brand-500 to-brand-600' },
    { label: 'Published', value: stats.publishedVideos ?? 0, icon: '✅', color: 'from-green-500 to-green-600' },
    { label: 'Total Views', value: stats.totalViews ?? 0, icon: '👁️', color: 'from-gold-400 to-gold-600' },
    { label: 'Weekly Growth', value: `${stats.weeklyGrowth ?? 0}%`, icon: '📈', color: 'from-purple-500 to-purple-600' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-dark-300 mt-1">Track your content performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <GlassCard key={m.label}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <span className={`text-2xl p-2 rounded-lg bg-gradient-to-br ${m.color} bg-opacity-20`}>{m.icon}</span>
                <div>
                  <p className="text-dark-400 text-xs">{m.label}</p>
                  <p className="text-white text-xl font-bold">{typeof m.value === 'number' ? formatNumber(m.value) : m.value}</p>
                </div>
              </div>
            </CardContent>
          </GlassCard>
        ))}
      </div>

      <GlassCard>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-dark-400">
            Charts coming soon — integrate Recharts or Chart.js here
          </div>
        </CardContent>
      </GlassCard>
    </div>
  )
}
