'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, BookOpen, Mic, Film, Globe, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GlassCard } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { useMutation } from '@tanstack/react-query'
import apiClient from '@/lib/api-client'

// Step 1: Scripture
const scriptureSchema = z.object({
  book: z.string().min(1, 'Book is required'),
  chapter: z.coerce.number().min(1),
  verse: z.coerce.number().min(1),
  text: z.string().min(10, 'Verse text is required'),
  reference: z.string().min(1),
  translation: z.string().default('KJV'),
})

// Step 2: Style
const styleSchema = z.object({
  template: z.enum([
    'worship', 'prayer', 'devotional', 'sermon_clip', 'testimony',
    'youth_reel', 'african_church', 'minimalist', 'viral_reel',
  ]),
  aspectRatio: z.enum(['9:16', '16:9', '1:1', '4:5']),
  tone: z.string().default('inspirational'),
})

// Step 3: Voice
const voiceSchema = z.object({
  voiceProvider: z.enum(['elevenlabs', 'openai']),
  voiceId: z.string().optional(),
  includeSubtitles: z.boolean().default(true),
  subtitleStyle: z.enum(['minimal', 'bold', 'cinematic']).default('cinematic'),
})

const fullSchema = scriptureSchema.merge(styleSchema).merge(voiceSchema)
type CreateVideoForm = z.infer<typeof fullSchema>

const templates = [
  { value: 'worship', label: 'Worship', emoji: '🙏', description: 'Cinematic worship style' },
  { value: 'prayer', label: 'Prayer', emoji: '✨', description: 'Intimate prayer atmosphere' },
  { value: 'devotional', label: 'Devotional', emoji: '📖', description: 'Daily devotional format' },
  { value: 'youth_reel', label: 'Youth Reel', emoji: '🔥', description: 'High energy youth content' },
  { value: 'african_church', label: 'African Church', emoji: '🌍', description: 'African church tradition' },
  { value: 'viral_reel', label: 'Viral Reel', emoji: '📱', description: 'Social media optimized' },
  { value: 'minimalist', label: 'Minimalist', emoji: '🤍', description: 'Clean, simple design' },
  { value: 'sermon_clip', label: 'Sermon Clip', emoji: '🎙️', description: 'Sermon highlight clip' },
]

const steps = [
  { label: 'Scripture', icon: BookOpen },
  { label: 'Style', icon: Film },
  { label: 'Voice', icon: Mic },
  { label: 'Generate', icon: Sparkles },
]

export default function CreateVideoPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const { toast } = useToast()

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CreateVideoForm>({
    resolver: zodResolver(fullSchema),
    defaultValues: {
      translation: 'KJV',
      template: 'worship',
      aspectRatio: '9:16',
      tone: 'inspirational',
      voiceProvider: 'elevenlabs',
      includeSubtitles: true,
      subtitleStyle: 'cinematic',
    },
  })

  const selectedTemplate = watch('template')
  const selectedAspectRatio = watch('aspectRatio')

  const createMutation = useMutation({
    mutationFn: async (data: CreateVideoForm) => {
      const res = await apiClient.post<{ data: { videoId: string } }>('/videos/generate', {
        verse: {
          book: data.book,
          chapter: data.chapter,
          verse: data.verse,
          text: data.text,
          reference: data.reference,
          translation: data.translation,
        },
        template: data.template,
        config: {
          aspectRatio: data.aspectRatio,
          voiceId: data.voiceId,
          subtitles: { enabled: data.includeSubtitles, style: data.subtitleStyle },
        },
        tone: data.tone,
      })
      return res.data.data
    },
    onSuccess: (data) => {
      toast({ title: 'Video queued!', description: 'Your video is being generated. This may take a few minutes.' })
    },
    onError: () => {
      toast({ title: 'Generation failed', description: 'Please try again.', variant: 'destructive' })
    },
  })

  const onSubmit = (data: CreateVideoForm) => {
    createMutation.mutate(data)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Create Video</h1>
        <p className="text-muted-foreground text-sm mt-1">Generate an AI-powered devotional video</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-2">
        {steps.map((step, i) => (
          <div key={step.label} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => i < currentStep && setCurrentStep(i)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                i === currentStep
                  ? 'text-brand-400'
                  : i < currentStep
                  ? 'text-green-400 cursor-pointer'
                  : 'text-muted-foreground cursor-default'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs border ${
                  i === currentStep
                    ? 'border-brand-500 bg-brand-500/20 text-brand-400'
                    : i < currentStep
                    ? 'border-green-500 bg-green-500/20 text-green-400'
                    : 'border-border text-muted-foreground'
                }`}
              >
                {i < currentStep ? '✓' : i + 1}
              </div>
              <span className="hidden sm:block">{step.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px ${i < currentStep ? 'bg-green-500/30' : 'bg-border'}`} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          {/* Step 0: Scripture */}
          {currentStep === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <GlassCard className="p-6 space-y-5">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-brand-400" />
                  Choose Your Scripture
                </h2>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Book</label>
                    <input {...register('book')} placeholder="e.g. John" className="input-field" />
                    {errors.book && <p className="text-destructive text-xs mt-1">{errors.book.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Chapter</label>
                    <input {...register('chapter')} type="number" min={1} placeholder="3" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Verse</label>
                    <input {...register('verse')} type="number" min={1} placeholder="16" className="input-field" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Reference</label>
                  <input {...register('reference')} placeholder="e.g. John 3:16" className="input-field" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Verse Text</label>
                  <textarea
                    {...register('text')}
                    rows={3}
                    placeholder="For God so loved the world..."
                    className="w-full rounded-lg bg-dark-800 border border-border px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition resize-none"
                  />
                  {errors.text && <p className="text-destructive text-xs mt-1">{errors.text.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Translation</label>
                  <select {...register('translation')} className="input-field">
                    <option value="KJV">KJV — King James Version</option>
                    <option value="NIV">NIV — New International Version</option>
                    <option value="ESV">ESV — English Standard Version</option>
                    <option value="NKJV">NKJV — New King James Version</option>
                    <option value="NLT">NLT — New Living Translation</option>
                    <option value="AMP">AMP — Amplified Bible</option>
                  </select>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Step 1: Style */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <GlassCard className="p-6 space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Film className="w-5 h-5 text-brand-400" />
                  Choose Your Style
                </h2>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">Template</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {templates.map((tmpl) => (
                      <button
                        key={tmpl.value}
                        type="button"
                        onClick={() => setValue('template', tmpl.value as CreateVideoForm['template'])}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selectedTemplate === tmpl.value
                            ? 'border-brand-500 bg-brand-500/10'
                            : 'border-border bg-dark-800 hover:border-border/80'
                        }`}
                      >
                        <span className="text-2xl block mb-1">{tmpl.emoji}</span>
                        <span className="text-sm font-medium text-white block">{tmpl.label}</span>
                        <span className="text-xs text-muted-foreground">{tmpl.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">Aspect Ratio</label>
                  <div className="flex gap-3">
                    {(['9:16', '16:9', '1:1', '4:5'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setValue('aspectRatio', ratio)}
                        className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                          selectedAspectRatio === ratio
                            ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                            : 'border-border bg-dark-800 text-muted-foreground hover:text-white'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Tone</label>
                  <select {...register('tone')} className="input-field">
                    <option value="inspirational">Inspirational</option>
                    <option value="urgent">Urgent / Evangelistic</option>
                    <option value="gentle">Gentle / Comforting</option>
                    <option value="celebratory">Celebratory</option>
                    <option value="prophetic">Prophetic</option>
                    <option value="teaching">Teaching</option>
                  </select>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Step 2: Voice */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <GlassCard className="p-6 space-y-5">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Mic className="w-5 h-5 text-brand-400" />
                  Voice & Subtitles
                </h2>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">Voice Provider</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['elevenlabs', 'openai'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setValue('voiceProvider', p)}
                        className={`p-4 rounded-xl border text-left transition-all ${
                          watch('voiceProvider') === p
                            ? 'border-brand-500 bg-brand-500/10'
                            : 'border-border bg-dark-800 hover:border-border/80'
                        }`}
                      >
                        <span className="text-sm font-semibold text-white block mb-1">
                          {p === 'elevenlabs' ? '🎙 ElevenLabs' : '🤖 OpenAI TTS'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {p === 'elevenlabs' ? 'Premium, ultra-realistic voices' : 'Fast, reliable AI voice'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="subtitles"
                    {...register('includeSubtitles')}
                    className="w-4 h-4 rounded border-border text-brand-500"
                  />
                  <label htmlFor="subtitles" className="text-sm text-foreground">Include subtitles (auto-generated by Whisper)</label>
                </div>

                {watch('includeSubtitles') && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Subtitle Style</label>
                    <select {...register('subtitleStyle')} className="input-field">
                      <option value="cinematic">Cinematic</option>
                      <option value="bold">Bold</option>
                      <option value="minimal">Minimal</option>
                    </select>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          )}

          {/* Step 3: Generate */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <GlassCard className="p-8 text-center space-y-6">
                {createMutation.isPending ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto animate-pulse">
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Generating your video...</h3>
                    <p className="text-muted-foreground text-sm">AI is crafting your devotional content. This may take 1-3 minutes.</p>
                  </>
                ) : createMutation.isSuccess ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto">
                      <span className="text-4xl">✅</span>
                    </div>
                    <h3 className="text-xl font-bold text-white">Video queued successfully!</h3>
                    <p className="text-muted-foreground text-sm">Your video is being processed. You&apos;ll be notified when it&apos;s ready.</p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto shadow-glow">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Ready to Generate</h3>
                    <p className="text-muted-foreground text-sm">Your video will be created using AI. Review your settings below before generating.</p>
                    <Button
                      type="submit"
                      size="xl"
                      className="bg-brand-gradient hover:opacity-90 font-semibold shadow-glow"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate Video
                    </Button>
                  </>
                )}
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        {!createMutation.isSuccess && (
          <div className="flex justify-between mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            {currentStep < steps.length - 1 && (
              <Button
                type="button"
                onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
                className="bg-brand-gradient hover:opacity-90"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        )}
      </form>

      <style>{`
        .input-field {
          @apply w-full h-10 rounded-lg bg-dark-800 border border-border px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition;
        }
      `}</style>
    </div>
  )
}
