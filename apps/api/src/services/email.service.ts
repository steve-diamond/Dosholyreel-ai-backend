// @ts-nocheck
// ====================================================
// Email Service — Resend (transactional email)
// ====================================================

import { Resend } from 'resend'
import { logger } from '../utils/logger'
import {
  welcomeTemplate,
  verifyEmailTemplate,
  passwordResetTemplate,
  videoReadyTemplate,
  subscriptionConfirmTemplate,
  subscriptionCancelledTemplate,
  weeklyDigestTemplate,
} from '../templates/email'

const resend = new Resend(process.env['RESEND_API_KEY'])
const FROM_ADDRESS = process.env['EMAIL_FROM'] ?? 'DosHolyReel <noreply@dosholyreel.com>'

async function send(to: string, subject: string, html: string): Promise<void> {
  try {
    await resend.emails.send({ from: FROM_ADDRESS, to, subject, html })
    logger.info(`Email sent: "${subject}" → ${to}`)
  } catch (err) {
    logger.error(`Email send failed to ${to}:`, err)
    throw err
  }
}

export const EmailService = {
  async sendWelcome(to: string, firstName: string): Promise<void> {
    await send(to, 'Welcome to DosHolyReel! 🎬', welcomeTemplate({ firstName }))
  },

  async sendVerifyEmail(to: string, firstName: string, token: string): Promise<void> {
    const link = `${process.env['APP_URL']}/verify-email?token=${token}`
    await send(to, 'Verify your DosHolyReel email', verifyEmailTemplate({ firstName, link }))
  },

  async sendPasswordReset(to: string, firstName: string, token: string): Promise<void> {
    const link = `${process.env['APP_URL']}/reset-password?token=${token}`
    await send(to, 'Reset your password', passwordResetTemplate({ firstName, link }))
  },

  async sendVideoReady(
    to: string,
    firstName: string,
    videoTitle: string,
    videoId: string
  ): Promise<void> {
    const link = `${process.env['APP_URL']}/videos/${videoId}`
    await send(
      to,
      `Your video "${videoTitle}" is ready!`,
      videoReadyTemplate({ firstName, videoTitle, link })
    )
  },

  async sendSubscriptionConfirm(
    to: string,
    firstName: string,
    plan: string,
    renewsAt: Date
  ): Promise<void> {
    await send(
      to,
      'Subscription confirmed — DosHolyReel',
      subscriptionConfirmTemplate({ firstName, plan, renewsAt })
    )
  },

  async sendSubscriptionCancelled(
    to: string,
    firstName: string,
    plan: string,
    expiresAt: Date
  ): Promise<void> {
    await send(
      to,
      'Your subscription has been cancelled',
      subscriptionCancelledTemplate({ firstName, plan, expiresAt })
    )
  },

  async sendWeeklyDigest(
    to: string,
    firstName: string,
    stats: { videosCreated: number; totalViews: number; totalLikes: number; topVideo?: string }
  ): Promise<void> {
    await send(
      to,
      'Your weekly DosHolyReel recap 📊',
      weeklyDigestTemplate({ firstName, stats })
    )
  },
}
