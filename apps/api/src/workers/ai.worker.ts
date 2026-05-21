import { Worker, type Job } from 'bullmq'
import { Video } from '../models/video.model'
import { AIService } from '../services/ai.service'
import { renderQueue } from '../queues'
import { logger } from '../utils/logger'

const aiService = new AIService()

const connection = {
  host: process.env['REDIS_HOST'] ?? 'localhost',
  port: Number(process.env['REDIS_PORT'] ?? 6379),
}

interface AIJobData {
  videoId: string
  userId: string
  verse: {
    reference: string
    text: string
    book: string
    chapter: number
    verse: number
    translation: string
  }
  template: string
  tone: string
  config?: Record<string, unknown>
}

export const aiWorker = new Worker<AIJobData>(
  'ai-processing',
  async (job: Job<AIJobData>) => {
    const { videoId, verse, template, tone } = job.data

    logger.info(`[AI Worker] Processing job ${job.id} for video ${videoId}`)

    // Update status
    await Video.findByIdAndUpdate(videoId, { status: 'ai_generating' })

    try {
      await job.updateProgress(10)

      // 1. Generate devotional script
      const scriptResult = await aiService.generateDevotionalScript(
        { reference: verse.reference, text: verse.text, book: verse.book },
        { tone, duration: 60 }
      )
      await job.updateProgress(30)

      // 2. Generate caption
      const captionResult = await aiService.generateCaption(
        { reference: verse.reference, text: verse.text },
        'instagram',
        scriptResult
      )
      await job.updateProgress(45)

      // 3. Generate hashtags
      const hashtagResult = await aiService.generateHashtags(
        { reference: verse.reference, text: verse.text },
        'instagram',
        'ministry'
      )
      await job.updateProgress(55)

      // 4. Generate voiceover text
      const voiceoverResult = await aiService.generate({
        taskType: 'voiceover',
        context: {
          verse: verse as { book: string; chapter: number; verse: number; text: string; reference: string; translation: 'KJV' | 'NIV' | 'ESV' | 'NLT' | 'NKJV' },
          topic: tone,
          audience: 'general',
          tone: tone as 'inspirational' | 'educational' | 'evangelistic' | 'devotional' | 'youth' | 'solemn' | undefined,
          duration: 60,
        },
        userId: job.data.userId,
      })
      await job.updateProgress(70)

      // 5. Generate TTS audio
      const ttsResult = await aiService.generateVoice({
        text: voiceoverResult.content,
        provider: 'elevenlabs',
        voiceId: process.env['ELEVENLABS_DEFAULT_VOICE_ID'] ?? 'pNInz6obpgDQGcFmaJgB',
        stability: 0.5,
        similarityBoost: 0.75,
      })
      await job.updateProgress(85)

      // 6. Generate subtitles
      let subtitleResult = null
      if (ttsResult.audioUrl) {
        try {
          subtitleResult = await aiService.generateSubtitles(ttsResult.audioUrl)
        } catch (err) {
          logger.warn(`[AI Worker] Subtitle generation failed for ${videoId}:`, err)
        }
      }
      await job.updateProgress(90)

      // Save AI content
      await Video.findByIdAndUpdate(videoId, {
        status: 'rendering',
        aiContent: {
          devotionalScript: scriptResult,
          caption: captionResult,
          hashtags: hashtagResult,
          voiceoverText: voiceoverResult.content,
          subtitles: subtitleResult?.segments ?? [],
        },
        audio: ttsResult.audioUrl ? { url: ttsResult.audioUrl, duration: ttsResult.duration } : undefined,
      })

      // Queue render job
      await renderQueue.add(
        'render-video',
        { videoId, template, config: job.data.config },
        { attempts: 2 }
      )

      await job.updateProgress(100)
      logger.info(`[AI Worker] Job ${job.id} completed for video ${videoId}`)
    } catch (err) {
      logger.error(`[AI Worker] Job ${job.id} failed for video ${videoId}:`, err)
      await Video.findByIdAndUpdate(videoId, { status: 'failed' })
      throw err
    }
  },
  {
    connection,
    concurrency: 3,
  }
)

aiWorker.on('completed', (job) => {
  logger.info(`[AI Worker] Job ${job.id} completed`)
})

aiWorker.on('failed', (job, err) => {
  logger.error(`[AI Worker] Job ${job?.id} failed:`, err.message)
})

export default aiWorker
