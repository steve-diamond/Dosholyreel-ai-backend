'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { GlassCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/auth.store'

export default function SettingsPage() {
  const { user, setUser } = useAuthStore()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    bio: '',
    website: '',
    location: '',
  })

  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiClient.get('/users/me').then((r) => r.data),
    onSuccess: (d: { data: typeof form & { bio?: string; website?: string; location?: string } }) => {
      setForm((prev) => ({
        ...prev,
        firstName: d.data.firstName ?? prev.firstName,
        lastName: d.data.lastName ?? prev.lastName,
        bio: d.data.bio ?? '',
        website: d.data.website ?? '',
        location: d.data.location ?? '',
      }))
    },
  } as Parameters<typeof useQuery>[0])

  const updateMutation = useMutation({
    mutationFn: (data: typeof form) => apiClient.patch('/users/me', data).then((r) => r.data),
    onSuccess: (d) => {
      setUser(d.data)
      toast({ title: 'Profile updated', variant: 'success' })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
    onError: () => toast({ title: 'Update failed', variant: 'destructive' }),
  })

  const fields = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'bio', label: 'Bio', multiline: true },
    { key: 'website', label: 'Website' },
    { key: 'location', label: 'Location' },
  ] as const

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-300 mt-1">Manage your account</p>
      </div>

      <GlassCard>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm text-dark-300 mb-1">{field.label}</label>
              {('multiline' in field && field.multiline) ? (
                <textarea
                  value={form[field.key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  rows={3}
                  className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2.5 text-white text-sm outline-none focus:border-brand-500 resize-none"
                />
              ) : (
                <input
                  type="text"
                  value={form[field.key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2.5 text-white text-sm outline-none focus:border-brand-500"
                />
              )}
            </div>
          ))}
          <Button
            variant="gradient"
            onClick={() => updateMutation.mutate(form)}
            loading={updateMutation.isPending}
          >
            Save Changes
          </Button>
        </CardContent>
      </GlassCard>

      <GlassCard>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-sm text-dark-300">Email</p>
            <p className="text-white">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm text-dark-300">Username</p>
            <p className="text-white">@{user?.username}</p>
          </div>
          <div>
            <p className="text-sm text-dark-300">Plan</p>
            <p className="text-white capitalize">{user?.subscriptionTier ?? 'free'}</p>
          </div>
        </CardContent>
      </GlassCard>
    </div>
  )
}
