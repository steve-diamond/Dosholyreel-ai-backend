'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Play, Sparkles, Globe, Shield, Zap, BookOpen, Users, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-dark-950 text-white overflow-hidden">
      {/* ---- Navigation ---- */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-dark-950/80 border-b border-white/5">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">DOSHOLYREEL-AI</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#community" className="hover:text-white transition-colors">Community</Link>
            <Link href="/churches" className="hover:text-white transition-colors">Churches</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm" className="bg-brand-gradient hover:opacity-90">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ---- Hero Section ---- */}
      <section className="relative pt-32 pb-20 px-4">
        {/* Background gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 w-64 h-64 bg-gold-500/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto text-center relative z-10">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm mb-6"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Christian Content Creation</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-display font-bold leading-tight mb-6"
          >
            <span className="text-white">Create Powerful</span>
            <br />
            <span className="gradient-text">Bible Verse Videos</span>
            <br />
            <span className="text-white">With AI</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10"
          >
            Automatically generate devotional scripts, AI voiceovers, cinematic videos, and
            publish to YouTube, Instagram, TikTok & more — all powered by the Holy Spirit and AI.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/auth/register">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-brand-gradient hover:opacity-90 text-white font-semibold px-8 h-12 gap-2"
              >
                Start Creating Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto border-white/20 text-white hover:bg-white/5 h-12 gap-2"
            >
              <Play className="w-4 h-4" />
              Watch Demo
            </Button>
          </motion.div>

          {/* Social proof */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-6 text-sm text-muted-foreground"
          >
            Trusted by <span className="text-gold-400 font-semibold">1,000+ Christian creators</span> and <span className="text-gold-400 font-semibold">500+ churches</span> worldwide
          </motion.p>
        </div>
      </section>

      {/* ---- Features Grid ---- */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Everything You Need to{' '}
              <span className="gradient-text">Grow Your Ministry Online</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From AI video generation to church networking — DOSHOLYREEL-AI is the complete platform for Christian creators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="glass-card p-6 group hover:border-brand-500/30 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-brand-400" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- CTA Section ---- */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="glass-card p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-brand-gradient opacity-5" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                Ready to Transform Your Ministry?
              </h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
                Join thousands of Christian creators using AI to spread the Gospel daily.
              </p>
              <Link href="/auth/register">
                <Button
                  size="lg"
                  className="bg-brand-gradient hover:opacity-90 text-white font-semibold px-10 h-14 text-lg"
                >
                  Get Started Free Today
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-gradient flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-display font-bold gradient-text">DOSHOLYREEL-AI</span>
            </div>
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} DOSHOLYREEL-AI. Spreading the Gospel through technology.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

const features = [
  {
    icon: Sparkles,
    title: 'AI Video Generation',
    description: 'Automatically generate devotional scripts, voiceovers, subtitles, and cinematic videos from KJV Bible verses.',
  },
  {
    icon: Globe,
    title: 'Multi-Platform Auto-Posting',
    description: 'Publish to YouTube Shorts, Instagram Reels, TikTok, Facebook, Snapchat, and X with one click.',
  },
  {
    icon: BookOpen,
    title: 'AI Scripture Tools',
    description: 'Generate sermon outlines, prayer scripts, captions, hashtags, and devotional content with AI.',
  },
  {
    icon: Users,
    title: 'Church Community',
    description: 'Connect with churches, pastors, and Christian creators. Build meaningful ministry relationships.',
  },
  {
    icon: Video,
    title: 'Cinematic Templates',
    description: 'Choose from worship, prayer, youth reels, African church style, and viral reel templates.',
  },
  {
    icon: Shield,
    title: 'Ministry Verification',
    description: 'Get verified as a pastor, church, or ministry. Build trust in the Christian community.',
  },
  {
    icon: Zap,
    title: 'Smart Scheduling',
    description: 'Schedule posts for optimal times. Queue multiple videos. Automate your content calendar.',
  },
  {
    icon: Play,
    title: 'Analytics Dashboard',
    description: 'Track views, engagement, and growth across all platforms from one powerful dashboard.',
  },
  {
    icon: Globe,
    title: 'Prayer Community',
    description: 'Submit and respond to prayer requests. Join prayer rooms. Witness answered prayers.',
  },
]
