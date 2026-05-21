// ====================================================
// AI Service — OpenAI + ElevenLabs abstraction layer
// ====================================================

import OpenAI from 'openai'
import { cacheGet, cacheSet } from '../config/redis'
import { logger } from '../utils/logger'
import type { AIGenerationRequest, AIGenerationResult, TTSRequest, TTSResult } from '@dosholyreel/types'
import { PROMPT_TEMPLATES } from '../prompts/templates'
import crypto from 'crypto'

const openai = new OpenAI({
  apiKey: process.env['OPENAI_API_KEY'],
})

export class AIService {
  // ---- Core text generation ----
  async generate(request: AIGenerationRequest): Promise<AIGenerationResult> {
    const cacheKey = this.buildCacheKey(request)
    const cached = await cacheGet<AIGenerationResult>(cacheKey)
    if (cached) {
      logger.info(`AI cache hit: ${request.taskType}`)
      return { ...cached, cached: true }
    }

    const template = PROMPT_TEMPLATES[request.taskType]
    if (!template) {
      throw new Error(`No prompt template for task: ${request.taskType}`)
    }

    const systemPrompt = template.systemPrompt
    const userPrompt = this.interpolatePrompt(template.userPromptTemplate, request.context)

    const startTime = Date.now()

    const response = await openai.chat.completions.create({
      model: request.model ?? process.env['OPENAI_MODEL'] ?? 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: request.temperature ?? 0.8,
      max_tokens: request.maxTokens ?? parseInt(process.env['OPENAI_MAX_TOKENS'] ?? '2048', 10),
    })

    const content = response.choices[0]?.message?.content ?? ''
    const tokensUsed = response.usage?.total_tokens ?? 0
    const durationMs = Date.now() - startTime

    const result: AIGenerationResult = {
      taskType: request.taskType,
      content,
      tokensUsed,
      provider: 'openai',
      model: request.model ?? 'gpt-4o',
      durationMs,
      cached: false,
    }

    // Cache for 1 hour
    await cacheSet(cacheKey, result, 3600)

    logger.info(`AI generated: ${request.taskType} | ${tokensUsed} tokens | ${durationMs}ms`)
    return result
  }

  // ---- Devotional Script ----
  async generateDevotionalScript(
    verse: { reference: string; text: string; book: string },
    options: {
      tone?: string
      audience?: string
      duration?: number
      churchName?: string
    } = {}
  ): Promise<string> {
    const result = await this.generate({
      taskType: 'devotional_script',
      context: {
        verse: {
          reference: verse.reference,
          text: verse.text,
          book: verse.book,
          chapter: 0,
          verse: 0,
          translation: 'KJV',
        },
        tone: (options.tone as AIGenerationRequest['context']['tone']) ?? 'devotional',
        audience: options.audience,
        duration: options.duration ?? 60,
        churchName: options.churchName,
      },
      userId: 'system',
    })
    return result.content
  }

  // ---- Caption Generator ----
  async generateCaption(
    verse: { reference: string; text: string },
    platform: string,
    script: string
  ): Promise<string> {
    const result = await this.generate({
      taskType: 'caption',
      context: {
        verse: {
          reference: verse.reference,
          text: verse.text,
          book: '',
          chapter: 0,
          verse: 0,
          translation: 'KJV',
        },
        customContext: `Platform: ${platform}\nScript excerpt: ${script.substring(0, 200)}`,
      },
      userId: 'system',
    })
    return result.content
  }

  // ---- Hashtag Generator ----
  async generateHashtags(
    verse: { reference: string; text: string },
    platform: string,
    niche: string
  ): Promise<string[]> {
    const result = await this.generate({
      taskType: 'hashtags',
      context: {
        verse: {
          reference: verse.reference,
          text: verse.text,
          book: '',
          chapter: 0,
          verse: 0,
          translation: 'KJV',
        },
        customContext: `Platform: ${platform}\nNiche: ${niche}`,
      },
      userId: 'system',
    })

    // Parse hashtags from response
    const lines = result.content.split(/[\n,]/)
    return lines
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter((tag) => tag.length > 0 && tag.length <= 30)
      .slice(0, 30)
      .map((tag) => `#${tag}`)
  }

  // ---- Prayer Generator ----
  async generatePrayer(
    topic: string,
    context: string,
    style: 'intercessory' | 'thanksgiving' | 'devotional' | 'warfare' = 'devotional'
  ): Promise<string> {
    const result = await this.generate({
      taskType: 'prayer',
      context: {
        topic,
        customContext: `Style: ${style}\nContext: ${context}`,
      },
      userId: 'system',
    })
    return result.content
  }

  // ---- Sermon Outline ----
  async generateSermonOutline(
    verse: { reference: string; text: string },
    topic: string,
    denomination?: string
  ): Promise<string> {
    const result = await this.generate({
      taskType: 'sermon_outline',
      context: {
        verse: {
          reference: verse.reference,
          text: verse.text,
          book: '',
          chapter: 0,
          verse: 0,
          translation: 'KJV',
        },
        topic,
        denomination,
      },
      userId: 'system',
    })
    return result.content
  }

  // ---- Text-to-Speech (ElevenLabs) ----
  async generateVoice(request: TTSRequest): Promise<TTSResult> {
    if (request.provider === 'elevenlabs') {
      return this.generateElevenLabsVoice(request)
    }
    return this.generateOpenAIVoice(request)
  }

  private async generateElevenLabsVoice(request: TTSRequest): Promise<TTSResult> {
    const apiKey = process.env['ELEVENLABS_API_KEY']
    if (!apiKey) throw new Error('ElevenLabs API key not configured')

    const voiceId = request.voiceId ?? process.env['ELEVENLABS_VOICE_ID']!

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          Accept: 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text: request.text,
          model_id: process.env['ELEVENLABS_MODEL'] ?? 'eleven_multilingual_v2',
          voice_settings: {
            stability: request.stability ?? 0.5,
            similarity_boost: request.similarityBoost ?? 0.75,
            style: request.style ?? 0.5,
            use_speaker_boost: request.speakerBoost ?? true,
          },
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`ElevenLabs API error: ${error}`)
    }

    const audioBuffer = await response.arrayBuffer()
    // TODO: Upload to Cloudinary and return URL
    const audioUrl = await this.uploadAudio(Buffer.from(audioBuffer))

    return {
      audioUrl,
      duration: Math.ceil(request.text.length / 15), // rough estimate
      charactersUsed: request.text.length,
      provider: 'elevenlabs',
    }
  }

  private async generateOpenAIVoice(request: TTSRequest): Promise<TTSResult> {
    const response = await openai.audio.speech.create({
      model: 'tts-1-hd',
      voice: 'onyx',
      input: request.text,
      response_format: 'mp3',
    })

    const audioBuffer = Buffer.from(await response.arrayBuffer())
    const audioUrl = await this.uploadAudio(audioBuffer)

    return {
      audioUrl,
      duration: Math.ceil(request.text.length / 15),
      charactersUsed: request.text.length,
      provider: 'openai_tts',
    }
  }

  // ---- Generate subtitles via Whisper ----
  async generateSubtitles(audioUrl: string, language = 'en') {
    // Download audio + transcribe via Whisper
    const audioResponse = await fetch(audioUrl)
    const audioBuffer = await audioResponse.arrayBuffer()
    const audioData = Buffer.from(new Uint8Array(audioBuffer))
    const audioFile = new File([audioData], 'audio.mp3', { type: 'audio/mpeg' })

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language,
      response_format: 'verbose_json',
      timestamp_granularities: ['word', 'segment'],
    })

    return transcription
  }

  private async uploadAudio(_buffer: Buffer): Promise<string> {
    // TODO: Integrate with Cloudinary/S3 upload service
    return 'https://placeholder-audio-url.com/audio.mp3'
  }

  private buildCacheKey(request: AIGenerationRequest): string {
    const data = JSON.stringify({
      taskType: request.taskType,
      context: request.context,
    })
    return `ai:${request.taskType}:${crypto.createHash('md5').update(data).digest('hex')}`
  }

  private interpolatePrompt(template: string, context: AIGenerationRequest['context']): string {
    return template
      .replace('{{VERSE_REFERENCE}}', context.verse?.reference ?? '')
      .replace('{{VERSE_TEXT}}', context.verse?.text ?? '')
      .replace('{{TOPIC}}', context.topic ?? '')
      .replace('{{AUDIENCE}}', context.audience ?? 'general Christian audience')
      .replace('{{TONE}}', context.tone ?? 'devotional')
      .replace('{{DURATION}}', String(context.duration ?? 60))
      .replace('{{CHURCH_NAME}}', context.churchName ?? 'our church')
      .replace('{{DENOMINATION}}', context.denomination ?? '')
      .replace('{{CUSTOM_CONTEXT}}', context.customContext ?? '')
  }
}
