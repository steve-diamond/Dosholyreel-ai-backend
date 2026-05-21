import { Worker, type Job } from 'bullmq'
import { Video } from '../models/video.model'
import { logger } from '../utils/logger'

const connection = {
  host: process.env['REDIS_HOST'] ?? 'localhost',
  port: Number(process.env['REDIS_PORT'] ?? 6379),
}

interface SocialJobData {
  videoId: string
  userId: string
  platforms: string[]
  caption: string
  hashtags: string[]
  scheduledAt?: string
}

export const socialWorker = new Worker<SocialJobData>(
  'social-publishing',
  async (job: Job<SocialJobData>) => {
    const { videoId, platforms, caption, hashtags } = job.data

    logger.info(`[Social Worker] Publishing video ${videoId} to ${platforms.join(', ')}`)

    const video = await Video.findById(videoId)
    if (!video || !video.file?.url) {
      throw new Error('Video not found or not rendered')
    }

    await Video.findByIdAndUpdate(videoId, { status: 'publishing' })

    const results: Record<string, { success: boolean; platformPostId?: string; error?: string }> = {}
    const fullCaption = `${caption}\n\n${hashtags.join(' ')}`

    for (const platform of platforms) {
      try {
        // TODO: Integrate platform-specific APIs
        // YouTube: googleapis
        // Instagram: instagram-private-api / Meta Graph API
        // TikTok: TikTok API
        // etc.

        logger.info(`[Social Worker] Publishing to ${platform}...`)
        results[platform] = { success: true, platformPostId: `placeholder_${Date.now()}` }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Unknown error'
        logger.error(`[Social Worker] Failed to publish to ${platform}: ${errMsg}`)
        results[platform] = { success: false, error: errMsg }
      }
    }

    // Update video with publication results
    const publishedPlatforms = platforms.filter((p) => results[p]?.success)
    await Video.findByIdAndUpdate(videoId, {
      status: publishedPlatforms.length > 0 ? 'published' : 'failed',
      isPublic: publishedPlatforms.length > 0,
      publishedAt: publishedPlatforms.length > 0 ? new Date() : undefined,
      $push: {
        platforms: {
          $each: publishedPlatforms.map((p) => ({
            platform: p,
            platformVideoId: results[p]?.platformPostId,
            publishedAt: new Date(),
            url: '',
            status: 'published',
          })),
        },
      },
    })

    logger.info(`[Social Worker] Published video ${videoId}: ${JSON.stringify(results)}`)
    return results
  },
  { connection, concurrency: 5 }
)

socialWorker.on('failed', (job, err) => {
  logger.error(`[Social Worker] Job ${job?.id} failed: ${err.message}`)
})

export default socialWorker
