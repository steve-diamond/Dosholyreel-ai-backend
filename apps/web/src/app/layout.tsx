import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { QueryProvider } from '@/components/providers/query-provider'
import { Toaster } from '@/components/ui/toaster'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'DOSHOLYREEL-AI — AI-Powered Christian Media Platform',
    template: '%s | DOSHOLYREEL-AI',
  },
  description:
    'Create stunning AI-powered devotional videos, connect with churches, and grow your Christian ministry with DOSHOLYREEL-AI.',
  keywords: [
    'Christian media',
    'AI video generator',
    'Bible verse videos',
    'church networking',
    'devotional content',
    'Christian creator',
    'ministry platform',
  ],
  authors: [{ name: 'DOSHOLYREEL-AI' }],
  creator: 'DOSHOLYREEL-AI',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env['NEXT_PUBLIC_APP_URL'] ?? 'https://dosholyreel.ai',
    title: 'DOSHOLYREEL-AI — AI-Powered Christian Media Platform',
    description: 'Create stunning devotional videos with AI. Connect with churches. Grow your ministry.',
    siteName: 'DOSHOLYREEL-AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DOSHOLYREEL-AI',
    description: 'AI-Powered Christian Media Automation Platform',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0d0d0f' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans min-h-screen bg-background antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            {children}
            <Toaster />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
