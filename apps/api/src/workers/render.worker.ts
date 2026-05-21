import { Worker, type Job } from 'bullmq'
import { Video } from '../models/video.model'
import { notificationQueue } from '../queues'
import { logger } from '../utils/logger'

// NOTE: Remotion rendering would be invoked here via @remotion/renderer
// This is a stub that simulates rendering for now

const connection = {
  host: process.env['REDIS_HOST'] ?? 'localhost',
  port: Number(process.env['REDIS_PORT'] ?? 6379),
}

interface RenderJobData {
  videoId: string
  template: string
  config?: Record<string, unknown>
}

export const renderWorker = new Worker<RenderJobData>(
  'video-render',
  async (job: Job<RenderJobData>) => {
    const { videoId, template } = job.data
    logger.info(`[Render Worker] Rendering video ${videoId} with template ${template}`)

    await Video.findByIdAndUpdate(videoId, { status: 'rendering' })

    try {
      await job.updateProgress(10)

      // TODO: Invoke Remotion renderer
      // const { renderMedia, selectComposition } = await import('@remotion/renderer')
      // ...

      // For now: mark as completed with a placeholder
      await job.updateProgress(100)

      await Video.findByIdAndUpdate(videoId, {
        status: 'completed',
        publishedAt: new Date(),
        // file.url would be set from Cloudinary upload after render
      })

      // Notify user
      await notificationQueue.add('send-notification', {
        userId: (await Video.findById(videoId).select('userId').lean())?.userId,
        type: 'video_completed',
        data: { videoId },
      })

      logger.info(`[Render Worker] Video ${videoId} rendered successfully`)
    } catch (err) {
      logger.error(`[Render Worker] Failed to render video ${videoId}:`, err)
      await Video.findByIdAndUpdate(videoId, { status: 'failed' })
      throw err
    }
  },
  { connection, concurrency: 2 }
)

renderWorker.on('completed', (job) => {
  logger.info(`[Render Worker] Job ${job.id} done`)
})

renderWorker.on('failed', (job, err) => {
  logger.error(`[Render Worker] Job ${job?.id} failed: ${err.message}`)
})

export default renderWorker
