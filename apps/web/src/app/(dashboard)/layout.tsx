'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Video,
  Sparkles,
  Calendar,
  BarChart3,
  Users,
  Church,
  UserCheck,
  Heart,
  MessageSquare,
  ShoppingBag,
  Settings,
  CreditCard,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bell,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import apiClient from '@/lib/api-client'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/videos', icon: Video, label: 'My Videos' },
  { href: '/dashboard/create', icon: Sparkles, label: 'Create Video', highlight: true },
  { href: '/dashboard/schedule', icon: Calendar, label: 'Scheduler' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { separator: true },
  { href: '/dashboard/community', icon: Users, label: 'Community' },
  { href: '/dashboard/churches', icon: Church, label: 'Churches' },
  { href: '/dashboard/pastors', icon: UserCheck, label: 'Pastors' },
  { href: '/dashboard/prayer', icon: Heart, label: 'Prayer Room' },
  { href: '/dashboard/messages', icon: MessageSquare, label: 'Messages' },
  { separator: true },
  { href: '/dashboard/marketplace', icon: ShoppingBag, label: 'Marketplace' },
  { href: '/dashboard/billing', icon: CreditCard, label: 'Billing' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  { href: '/dashboard/admin', icon: Shield, label: 'Admin', adminOnly: true },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout')
    } finally {
      sessionStorage.removeItem('access_token')
      router.push('/auth/login')
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 240 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="fixed left-0 top-0 bottom-0 z-40 flex flex-col bg-dark-900 border-r border-border overflow-hidden"
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-border flex-shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center flex-shrink-0 shadow-glow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="font-display font-bold text-sm gradient-text whitespace-nowrap overflow-hidden"
                >
                  DOSHOLYREEL-AI
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
          {navItems.map((item, i) => {
            if ('separator' in item && item.separator) {
              return <div key={i} className="my-2 border-t border-border" />
            }

            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon!

            return (
              <Link
                key={item.href}
                href={item.href!}
                className={cn(
                  'sidebar-item',
                  isActive && 'active',
                  item.highlight && !isActive && 'text-brand-400 hover:text-brand-300',
                  collapsed && 'justify-center px-2'
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={cn('w-4 h-4 flex-shrink-0', item.highlight && 'text-brand-400')} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            )
          })}
        </nav>

        {/* Collapse toggle & logout */}
        <div className="p-2 border-t border-border space-y-1">
          <button
            onClick={handleLogout}
            className={cn(
              'sidebar-item w-full text-destructive hover:text-destructive hover:bg-destructive/10',
              collapsed && 'justify-center px-2'
            )}
            title={collapsed ? 'Sign out' : undefined}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span className="text-sm">Sign out</span>}
          </button>
          <button
            onClick={() => setCollapsed((v) => !v)}
            className={cn('sidebar-item w-full', collapsed && 'justify-center px-2')}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-sm">Collapse</span>
              </>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main content area */}
      <div
        className="flex-1 flex flex-col transition-all duration-200"
        style={{ marginLeft: collapsed ? 64 : 240 }}
      >
        {/* Top bar */}
        <header className="h-16 border-b border-border bg-dark-900/50 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
          <div />
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Bell className="w-4 h-4" />
            </Button>
            <div className="w-8 h-8 rounded-full bg-brand-gradient flex items-center justify-center text-xs font-bold text-white">
              U
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
