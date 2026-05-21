import { Queue } from 'bullmq'

const connection = { host: process.env['REDIS_HOST'] ?? 'localhost', port: Number(process.env['REDIS_PORT'] ?? 6379) }

export const aiQueue = new Queue('ai-processing', { connection })
export const renderQueue = new Queue('video-render', { connection })
export const socialQueue = new Queue('social-publishing', { connection })
export const analyticsQueue = new Queue('analytics', { connection })
export const notificationQueue = new Queue('notifications', { connection })

export const queues = {
  ai: aiQueue,
  render: renderQueue,
  social: socialQueue,
  analytics: analyticsQueue,
  notification: notificationQueue,
}
