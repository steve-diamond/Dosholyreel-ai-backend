'use client'

import { useQuery, useMutation } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { GlassCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    features: ['5 videos/month', 'Basic templates', 'Watermark', 'Community access'],
    color: 'border-dark-600',
    badge: null,
  },
  {
    id: 'creator',
    name: 'Creator',
    price: '$15',
    period: '/month',
    features: ['50 videos/month', 'All templates', 'No watermark', 'AI voices', 'Analytics'],
    color: 'border-brand-500',
    badge: 'Popular',
  },
  {
    id: 'church',
    name: 'Church',
    price: '$49',
    period: '/month',
    features: ['200 videos/month', 'Team accounts (5)', 'Advanced analytics', 'Priority support', 'Church verification'],
    color: 'border-gold-400',
    badge: 'Best for Churches',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '$199',
    period: '/month',
    features: ['Unlimited videos', 'White-label', 'API access', 'Dedicated support', 'Custom integrations'],
    color: 'border-purple-500',
    badge: null,
  },
]

export default function BillingPage() {
  const { toast } = useToast()

  const { data: subData } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => apiClient.get('/billing/subscription').then((r) => r.data),
  })

  const subscription = subData?.data

  const checkoutMutation = useMutation({
    mutationFn: ({ plan, provider }: { plan: string; provider: string }) =>
      apiClient.post(`/billing/checkout/${provider}`, { plan }).then((r) => r.data),
    onSuccess: (data) => {
      // Redirect to payment page
      const authUrl = data?.data?.authorization_url ?? data?.data?.link
      if (authUrl) window.location.href = authUrl
      else toast({ title: 'Checkout initiated', variant: 'success' })
    },
    onError: () => toast({ title: 'Checkout failed', variant: 'destructive' }),
  })

  const cancelMutation = useMutation({
    mutationFn: () => apiClient.post('/billing/cancel').then((r) => r.data),
    onSuccess: () => toast({ title: 'Subscription cancelled', variant: 'success' }),
    onError: () => toast({ title: 'Failed to cancel', variant: 'destructive' }),
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing & Plans</h1>
        <p className="text-dark-300 mt-1">Manage your subscription</p>
      </div>

      {subscription && (
        <GlassCard>
          <CardHeader>
            <CardTitle>Current Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-semibold capitalize">{subscription.plan} Plan</p>
                <p className="text-dark-400 text-sm">Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
              </div>
              <Button variant="destructive" size="sm" onClick={() => cancelMutation.mutate()} loading={cancelMutation.isPending}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {PLANS.map((plan) => {
          const isCurrent = subscription?.plan === plan.id

          return (
            <div
              key={plan.id}
              className={`relative rounded-xl border p-6 bg-dark-900/50 backdrop-blur-sm transition-all hover:border-opacity-80 ${plan.color}`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-brand-500 to-brand-600 text-white text-xs rounded-full whitespace-nowrap">
                  {plan.badge}
                </span>
              )}

              <div className="mb-4">
                <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                <p className="text-white mt-1">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-dark-400 text-sm">{plan.period}</span>
                </p>
              </div>

              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-dark-200 text-sm">
                    <span className="text-green-400">✓</span> {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <Button variant="outline" className="w-full" disabled>
                  Current Plan
                </Button>
              ) : plan.id === 'free' ? (
                <Button variant="ghost" className="w-full" disabled>
                  Free
                </Button>
              ) : (
                <Button
                  variant={plan.id === 'creator' ? 'gradient' : 'outline'}
                  className="w-full"
                  loading={checkoutMutation.isPending}
                  onClick={() => checkoutMutation.mutate({ plan: plan.id, provider: 'paystack' })}
                >
                  Get {plan.name}
                </Button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
