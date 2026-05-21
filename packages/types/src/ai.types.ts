// ====================================================
// AI System Types
// ====================================================

import type { ID, Timestamps } from './common.types'
import type { BibleVerse, VideoTemplate } from './video.types'

export type AITaskType =
  | 'devotional_script'
  | 'prayer'
  | 'caption'
  | 'hashtags'
  | 'sermon_outline'
  | 'thumbnail_prompt'
  | 'voiceover'
  | 'subtitles'
  | 'engagement_hook'

export type AIProvider = 'openai' | 'anthropic' | 'gemini'
export type TTSProvider = 'elevenlabs' | 'openai_tts'

export interface AIPromptContext {
  verse?: BibleVerse
  template?: VideoTemplate
  topic?: string
  audience?: string
  tone?: 'inspirational' | 'educational' | 'evangelistic' | 'devotional' | 'youth' | 'solemn'
  duration?: number
  language?: string
  denomination?: string
  churchName?: string
  pastorName?: string
  customContext?: string
}

export interface AIGenerationRequest {
  taskType: AITaskType
  context: AIPromptContext
  userId: ID
  videoId?: ID
  provider?: AIProvider
  model?: string
  temperature?: number
  maxTokens?: number
}

export interface AIGenerationResult {
  taskType: AITaskType
  content: string
  tokensUsed: number
  provider: AIProvider
  model: string
  durationMs: number
  cached: boolean
}

export interface TTSRequest {
  text: string
  voiceId: string
  provider: TTSProvider
  stability?: number
  similarityBoost?: number
  style?: number
  speakerBoost?: boolean
}

export interface TTSResult {
  audioUrl: string
  duration: number
  charactersUsed: number
  provider: TTSProvider
}

export interface SubtitleSegment {
  startTime: number
  endTime: number
  text: string
  speaker?: string
}

export interface SubtitleResult {
  segments: SubtitleSegment[]
  fullText: string
  language: string
  srtContent: string
  vttContent: string
}

export interface AIUsageLog extends Timestamps {
  id: ID
  userId: ID
  taskType: AITaskType
  provider: AIProvider
  model: string
  tokensUsed: number
  estimatedCost: number
  durationMs: number
  success: boolean
  errorMessage?: string
  videoId?: ID
}

export interface PromptTemplate {
  id: ID
  name: string
  taskType: AITaskType
  systemPrompt: string
  userPromptTemplate: string
  variables: string[]
  version: number
  isActive: boolean
  updatedAt: Date
}
