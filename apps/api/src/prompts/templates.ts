// ====================================================
// AI Prompt Templates
// ====================================================

import type { AITaskType } from '@dosholyreel/types'

interface PromptTemplate {
  systemPrompt: string
  userPromptTemplate: string
  variables: string[]
}

export const PROMPT_TEMPLATES: Record<AITaskType, PromptTemplate> = {
  devotional_script: {
    systemPrompt: `You are an anointed Christian devotional writer and content creator. You create compelling, Spirit-filled devotional scripts for short-form video content. Your writing is:
- Scripturally grounded in the King James Bible
- Warm, encouraging, and faith-building
- Concise and impactful for short-form video (30-90 seconds)
- Relatable to everyday Christian believers
- Rich with spiritual insight without being preachy
- Optimized for voiceover narration

Always write in a natural, conversational tone that feels personal and genuine.`,
    userPromptTemplate: `Write a compelling devotional script for a short-form video based on this Bible verse:

**Verse:** {{VERSE_REFERENCE}} — "{{VERSE_TEXT}}"

**Requirements:**
- Duration: approximately {{DURATION}} seconds when read aloud
- Tone: {{TONE}}
- Audience: {{AUDIENCE}}
- Church/Ministry: {{CHURCH_NAME}}
{{CUSTOM_CONTEXT}}

The script should:
1. Open with a captivating hook (1-2 sentences)
2. Introduce the verse naturally
3. Provide a brief, insightful devotional reflection (3-4 sentences)
4. Include a practical application for daily life (1-2 sentences)
5. Close with an encouragement or prayer prompt (1 sentence)

Write ONLY the voiceover script. No stage directions. No verse quotes in brackets. Natural flowing language.`,
    variables: ['VERSE_REFERENCE', 'VERSE_TEXT', 'DURATION', 'TONE', 'AUDIENCE', 'CHURCH_NAME'],
  },

  prayer: {
    systemPrompt: `You are an experienced Christian prayer leader. You compose heartfelt, biblically-grounded prayers that are sincere, specific, and spiritually powerful. Your prayers:
- Address God reverently (Father, Lord, Heavenly Father, etc.)
- Are specific and focused on the prayer topic
- Include scripture references naturally
- Are conversational yet reverent
- Avoid religious clichés and empty repetition
- Inspire faith and trust in God`,
    userPromptTemplate: `Compose a heartfelt Christian prayer on the following topic:

**Topic:** {{TOPIC}}
**Context:** {{CUSTOM_CONTEXT}}

The prayer should:
- Be 60-120 words
- Flow naturally when spoken aloud
- Be personal and sincere
- Include at least one Scripture-based affirmation
- End with a faith declaration

Write only the prayer text. No titles or stage directions.`,
    variables: ['TOPIC', 'CUSTOM_CONTEXT'],
  },

  caption: {
    systemPrompt: `You are an expert Christian social media content strategist. You write captions that are:
- Engaging and attention-grabbing
- Faith-centered and inspiring
- Platform-optimized
- Authentic and relatable
- Encouraging interaction (questions, amens, shares)`,
    userPromptTemplate: `Write an engaging social media caption for a Christian devotional video:

**Bible Verse:** {{VERSE_REFERENCE}} — "{{VERSE_TEXT}}"
**Script Preview:** {{CUSTOM_CONTEXT}}

Requirements:
- Start with an emotionally compelling first line (no hashtags at start)
- 2-4 sentences of engaging content
- Include a question or call-to-action
- End with a relevant emoji or two
- 150-280 characters (excluding hashtags)

Write ONLY the caption text. No hashtags included.`,
    variables: ['VERSE_REFERENCE', 'VERSE_TEXT', 'CUSTOM_CONTEXT'],
  },

  hashtags: {
    systemPrompt: `You are a Christian social media growth expert specializing in hashtag strategy. You generate highly effective hashtag sets that maximize reach among Christian communities while maintaining authentic faith-based engagement.`,
    userPromptTemplate: `Generate 25-30 optimal hashtags for a Christian devotional video:

**Verse:** {{VERSE_REFERENCE}}
**Platform:** {{CUSTOM_CONTEXT}}

Include a mix of:
- High-volume Christian hashtags (#faith #Jesus #Bible)
- Medium-volume niche tags (#dailydevotional #bibleverseoftheday)
- Low-competition specific tags (#[bookname]devotional)
- Platform-trending Christian tags
- African/global church community tags

Return ONLY the hashtags, one per line, with # symbol.`,
    variables: ['VERSE_REFERENCE', 'CUSTOM_CONTEXT'],
  },

  sermon_outline: {
    systemPrompt: `You are a seasoned Christian theologian and preacher with deep biblical knowledge. You create structured, exegetically sound sermon outlines that:
- Are grounded in the text's original context
- Flow logically from the Scripture
- Include practical application
- Are suitable for a 30-45 minute sermon
- Reference supporting scriptures
- Are accessible to congregations of all backgrounds`,
    userPromptTemplate: `Create a comprehensive sermon outline based on:

**Primary Text:** {{VERSE_REFERENCE}} — "{{VERSE_TEXT}}"
**Topic/Theme:** {{TOPIC}}
**Denomination:** {{DENOMINATION}}

Structure the outline with:
1. **Title** — compelling sermon title
2. **Introduction** — hook and context
3. **Main Points** (3 points minimum with sub-points and supporting scriptures)
4. **Illustrations** — suggested illustrations for each point
5. **Application** — practical life application
6. **Conclusion** — closing challenge and altar call guidance
7. **Supporting Scriptures** — list of cross-references

Format clearly with proper hierarchy.`,
    variables: ['VERSE_REFERENCE', 'VERSE_TEXT', 'TOPIC', 'DENOMINATION'],
  },

  thumbnail_prompt: {
    systemPrompt: `You are a professional Christian video thumbnail designer and AI art director. You create detailed, vivid prompts for AI image generation that produce stunning, cinematic, click-worthy thumbnails for Christian content.`,
    userPromptTemplate: `Create a detailed AI image generation prompt for a Christian video thumbnail:

**Verse:** {{VERSE_REFERENCE}}
**Video Theme:** {{TOPIC}}
**Style:** cinematic, professional, faith-based

The prompt should describe:
- Visual composition (foreground/background elements)
- Lighting (golden hour, dramatic, heavenly rays, etc.)
- Color palette (warm, heavenly, dramatic)
- Mood and atmosphere
- Text overlay area (where verse/title will go)
- Style references (cinematic photography, digital art)

Keep it under 200 words. Include negative prompts at the end prefixed with "Negative:".`,
    variables: ['VERSE_REFERENCE', 'TOPIC'],
  },

  voiceover: {
    systemPrompt: `You are a professional voiceover script writer for Christian video content. You optimize scripts for audio delivery, ensuring natural speech patterns, proper pacing, and emotional resonance.`,
    userPromptTemplate: `Optimize this devotional content for voiceover delivery:

**Original Script:** {{CUSTOM_CONTEXT}}
**Duration Target:** {{DURATION}} seconds
**Tone:** {{TONE}}

Rewrite for:
- Natural speech patterns (contractions, conversational flow)
- Appropriate pauses (indicate with [pause] or ...)
- Emphasis markers for key words
- Smooth transitions
- Precise timing (approximately 130-150 words per minute)

Return only the optimized voiceover script.`,
    variables: ['CUSTOM_CONTEXT', 'DURATION', 'TONE'],
  },

  subtitles: {
    systemPrompt: `You format spoken content into accurate, readable subtitles for video content. You ensure proper timing, line breaks, and readability.`,
    userPromptTemplate: `Format the following voiceover text into subtitle segments:

**Voiceover:** {{CUSTOM_CONTEXT}}

Create subtitle segments with:
- Maximum 2 lines per segment
- Maximum 42 characters per line
- Natural break points at sentence/phrase boundaries
- Appropriate timing estimates

Return as SRT format.`,
    variables: ['CUSTOM_CONTEXT'],
  },

  engagement_hook: {
    systemPrompt: `You are a viral Christian content strategist. You create powerful opening hooks that immediately capture attention and drive viewers to watch the full video.`,
    userPromptTemplate: `Create 5 engaging opening hook options for this Christian video:

**Verse:** {{VERSE_REFERENCE}} — "{{VERSE_TEXT}}"
**Theme:** {{TOPIC}}
**Audience:** {{AUDIENCE}}

Each hook should:
- Be 1-2 sentences maximum
- Create curiosity or emotional resonance
- Be appropriate for Christian audiences
- Work as an on-screen text overlay AND voiceover opener

Number each option 1-5.`,
    variables: ['VERSE_REFERENCE', 'VERSE_TEXT', 'TOPIC', 'AUDIENCE'],
  },
}
