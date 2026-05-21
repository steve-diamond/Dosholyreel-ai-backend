'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminStore } from '@/stores/admin.store'

export default function AdminRootPage() {
  const router = useRouter()
  const { isAuthenticated } = useAdminStore()

  useEffect(() => {
    router.replace(isAuthenticated ? '/dashboard' : '/login')
  }, [isAuthenticated, router])

  return null
}
