'use client'

import { motion } from 'framer-motion'
import {
  Video,
  Eye,
  Heart,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Play,
  Clock,
  Globe,
} from 'lucide-react'
import Link from 'next/link'
import { GlassCard } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatNumber } from '@/lib/utils'

const stats = [
  { label: 'Total Videos', value: 0, icon: Video, color: 'text-brand-400', bg: 'bg-brand-500/10' },
  { label: 'Total Views', value: 0, icon: Eye, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { label: 'Prayer Requests', value: 0, icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  { label: 'Growth Rate', value: 0, icon: TrendingUp, suffix: '%', color: 'text-green-400', bg: 'bg-green-500/10' },
]

const quickActions = [
  {
    href: '/dashboard/create',
    icon: Sparkles,
    label: 'Generate Video',
    description: 'Create a new AI devotional video',
    gradient: 'bg-brand-gradient',
  },
  {
    href: '/dashboard/schedule',
    icon: Clock,
    label: 'Schedule Posts',
    description: 'Plan your content calendar',
    gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500',
  },
  {
    href: '/dashboard/community',
    icon: Globe,
    label: 'Community',
    description: 'Connect with believers',
    gradient: 'bg-gradient-to-br from-gold-500 to-orange-500',
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-display font-bold text-white"
        >
          Dashboard
        </motion.h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back. Here&apos;s your ministry overview.
        </p>
      </div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat) => (
          <GlassCard key={stat.label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-white">
                  {formatNumber(stat.value)}
                  {stat.suffix ?? ''}
                </p>
              </div>
              <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </div>
          </GlassCard>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <GlassCard className="p-5 hover:border-brand-500/30 transition-all duration-300 group cursor-pointer">
                <div className={`w-10 h-10 rounded-xl ${action.gradient} flex items-center justify-center mb-4`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-white font-semibold mb-1">{action.label}</h3>
                <p className="text-muted-foreground text-sm">{action.description}</p>
                <div className="mt-4 flex items-center text-brand-400 text-sm font-medium group-hover:gap-2 transition-all">
                  <span>Get started</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Recent Videos */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Videos</h2>
          <Link href="/dashboard/videos">
            <Button variant="ghost" size="sm" className="text-brand-400 hover:text-brand-300">
              View all <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </Link>
        </div>

        <GlassCard className="p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mx-auto mb-4">
            <Play className="w-8 h-8 text-brand-400" />
          </div>
          <h3 className="text-white font-semibold mb-2">No videos yet</h3>
          <p className="text-muted-foreground text-sm mb-6">
            Create your first AI-powered devotional video to get started
          </p>
          <Link href="/dashboard/create">
            <Button className="bg-brand-gradient hover:opacity-90">
              <Sparkles className="w-4 h-4 mr-2" />
              Create First Video
            </Button>
          </Link>
        </GlassCard>
      </motion.div>
    </div>
  )
}
