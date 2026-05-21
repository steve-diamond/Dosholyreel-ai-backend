import { Worker, type Job } from 'bullmq'
import { logger } from '../utils/logger'
import nodemailer from 'nodemailer'

const connection = {
  host: process.env['REDIS_HOST'] ?? 'localhost',
  port: Number(process.env['REDIS_PORT'] ?? 6379),
}

interface NotificationJobData {
  userId: string
  type: string
  data: Record<string, unknown>
  email?: string
  subject?: string
  html?: string
}

const transporter = nodemailer.createTransport({
  host: process.env['EMAIL_HOST'],
  port: Number(process.env['EMAIL_PORT'] ?? 587),
  secure: process.env['EMAIL_SECURE'] === 'true',
  auth: {
    user: process.env['EMAIL_USER'],
    pass: process.env['EMAIL_PASS'],
  },
})

export const notificationWorker = new Worker<NotificationJobData>(
  'notifications',
  async (job: Job<NotificationJobData>) => {
    const { userId, type, data, email, subject, html } = job.data

    logger.info(`[Notification Worker] Processing ${type} notification for user ${userId}`)

    // Send email if provided
    if (email && subject && html) {
      try {
        await transporter.sendMail({
          from: `"DOSHOLYREEL-AI" <${process.env['EMAIL_FROM'] ?? 'noreply@dosholyreel.ai'}>`,
          to: email,
          subject,
          html,
        })
        logger.info(`[Notification Worker] Email sent to ${email}`)
      } catch (err) {
        logger.error(`[Notification Worker] Email failed for ${email}:`, err)
        // Don't re-throw — best effort for email
      }
    }

    // TODO: Create in-app Notification document in DB
    // TODO: Push notification via FCM/APNs

    logger.info(`[Notification Worker] Notification ${type} processed for user ${userId}`)
  },
  { connection, concurrency: 10 }
)

notificationWorker.on('failed', (job, err) => {
  logger.error(`[Notification Worker] Job ${job?.id} failed: ${err.message}`)
})

export default notificationWorker
