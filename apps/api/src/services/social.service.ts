// @ts-nocheck
// ====================================================
// Social Publishing Service — YouTube, Instagram, TikTok
// ====================================================

import { logger } from '../utils/logger'
import SocialAccount, { type ISocialAccount } from '../models/socialAccount.model'
import type mongoose from 'mongoose'

// ---- YouTube ----
export async function publishToYouTube(
  account: ISocialAccount,
  videoPath: string,
  metadata: { title: string; description: string; tags: string[]; privacy: string }
): Promise<{ videoId: string; url: string }> {
  const { google } = await import('googleapis')

  const oauth2Client = new google.auth.OAuth2(
    process.env['YOUTUBE_CLIENT_ID'],
    process.env['YOUTUBE_CLIENT_SECRET'],
    process.env['YOUTUBE_REDIRECT_URI']
  )

  oauth2Client.setCredentials({
    access_token: account.accessToken,
    refresh_token: account.refreshToken,
  })

  // Auto-refresh token if needed
  const { credentials } = await oauth2Client.refreshAccessToken()
  if (credentials.access_token && credentials.access_token !== account.accessToken) {
    await SocialAccount.findByIdAndUpdate(account._id, {
      accessToken: credentials.access_token,
      tokenExpiresAt: credentials.expiry_date ? new Date(credentials.expiry_date) : undefined,
    })
  }

  const youtube = google.youtube({ version: 'v3', auth: oauth2Client })
  const { createReadStream } = await import('fs')

  const response = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title: metadata.title.slice(0, 100),
        description: metadata.description.slice(0, 5000),
        tags: metadata.tags.slice(0, 500),
        categoryId: '29', // Nonprofits & Activism
      },
      status: {
        privacyStatus: metadata.privacy as 'public' | 'unlisted' | 'private',
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: createReadStream(videoPath),
    },
  })

  const videoId = response.data.id ?? ''
  logger.info(`Published to YouTube: ${videoId}`)
  return { videoId, url: `https://www.youtube.com/watch?v=${videoId}` }
}

// ---- Instagram (Graph API) ----
export async function publishToInstagram(
  account: ISocialAccount,
  videoUrl: string,
  caption: string
): Promise<{ mediaId: string; url: string }> {
  const igAccountId = account.pageId
  if (!igAccountId) throw new Error('Instagram business account ID not set')

  // Step 1: Create media container
  const containerRes = await fetch(
    `https://graph.facebook.com/v19.0/${igAccountId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        video_url: videoUrl,
        caption: caption.slice(0, 2200),
        media_type: 'REELS',
        access_token: account.accessToken,
      }),
    }
  )

  if (!containerRes.ok) {
    const err = await containerRes.text()
    throw new Error(`Instagram container creation failed: ${err}`)
  }

  const container = (await containerRes.json()) as { id: string }

  // Step 2: Poll until container is FINISHED
  await pollInstagramContainer(container.id, account.accessToken)

  // Step 3: Publish
  const publishRes = await fetch(
    `https://graph.facebook.com/v19.0/${igAccountId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: container.id,
        access_token: account.accessToken,
      }),
    }
  )

  if (!publishRes.ok) {
    const err = await publishRes.text()
    throw new Error(`Instagram publish failed: ${err}`)
  }

  const published = (await publishRes.json()) as { id: string }
  logger.info(`Published to Instagram: ${published.id}`)
  return { mediaId: published.id, url: `https://www.instagram.com/p/${published.id}/` }
}

async function pollInstagramContainer(
  containerId: string,
  accessToken: string,
  maxAttempts = 20
): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5000))

    const res = await fetch(
      `https://graph.facebook.com/v19.0/${containerId}?fields=status_code&access_token=${accessToken}`
    )
    const data = (await res.json()) as { status_code: string }

    if (data.status_code === 'FINISHED') return
    if (data.status_code === 'ERROR') throw new Error('Instagram media processing failed')
  }
  throw new Error('Instagram container processing timed out')
}

// ---- TikTok ----
export async function publishToTikTok(
  account: ISocialAccount,
  videoPath: string,
  metadata: { title: string; privacy: string }
): Promise<{ shareId: string }> {
  // TikTok Content Posting API v2
  // Step 1: Init upload
  const initRes = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${account.accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({
      post_info: {
        title: metadata.title.slice(0, 150),
        privacy_level: mapTikTokPrivacy(metadata.privacy),
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
      },
      source_info: {
        source: 'FILE_UPLOAD',
        video_size: await getFileSize(videoPath),
        chunk_size: 10 * 1024 * 1024, // 10 MB
        total_chunk_count: 1,
      },
    }),
  })

  if (!initRes.ok) {
    const err = await initRes.text()
    throw new Error(`TikTok init failed: ${err}`)
  }

  const initData = (await initRes.json()) as {
    data: { publish_id: string; upload_url: string }
  }

  const { publish_id, upload_url } = initData.data
  const { createReadStream, statSync } = await import('fs')
  const fileSize = statSync(videoPath).size

  // Step 2: Upload video
  const uploadRes = await fetch(upload_url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(fileSize),
      'Content-Range': `bytes 0-${fileSize - 1}/${fileSize}`,
    },
    body: createReadStream(videoPath) as unknown as BodyInit,
  })

  if (!uploadRes.ok) {
    throw new Error(`TikTok video upload failed: ${uploadRes.status}`)
  }

  logger.info(`Published to TikTok: ${publish_id}`)
  return { shareId: publish_id }
}

function mapTikTokPrivacy(privacy: string): string {
  const map: Record<string, string> = {
    public: 'PUBLIC_TO_EVERYONE',
    private: 'SELF_ONLY',
    unlisted: 'MUTUAL_FOLLOW_FRIENDS',
  }
  return map[privacy] ?? 'PUBLIC_TO_EVERYONE'
}

async function getFileSize(filePath: string): Promise<number> {
  const { statSync } = await import('fs')
  return statSync(filePath).size
}

// ---- OAuth URL generators ----
export function getYouTubeAuthUrl(state: string): string {
  const { google } = require('googleapis')
  const oauth2Client = new google.auth.OAuth2(
    process.env['YOUTUBE_CLIENT_ID'],
    process.env['YOUTUBE_CLIENT_SECRET'],
    process.env['YOUTUBE_REDIRECT_URI']
  )
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube.readonly',
    ],
    state,
    prompt: 'consent',
  })
}

export function getInstagramAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env['INSTAGRAM_APP_ID'] ?? '',
    redirect_uri: process.env['INSTAGRAM_REDIRECT_URI'] ?? '',
    scope: 'instagram_basic,instagram_content_publish,pages_read_engagement',
    response_type: 'code',
    state,
  })
  return `https://www.facebook.com/dialog/oauth?${params.toString()}`
}

export function getTikTokAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_key: process.env['TIKTOK_CLIENT_KEY'] ?? '',
    redirect_uri: process.env['TIKTOK_REDIRECT_URI'] ?? '',
    scope: 'video.publish,video.upload',
    response_type: 'code',
    state,
  })
  return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`
}

// ---- Token exchange ----
export async function exchangeYouTubeCode(
  code: string
): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date }> {
  const { google } = await import('googleapis')
  const oauth2Client = new google.auth.OAuth2(
    process.env['YOUTUBE_CLIENT_ID'],
    process.env['YOUTUBE_CLIENT_SECRET'],
    process.env['YOUTUBE_REDIRECT_URI']
  )
  const { tokens } = await oauth2Client.getToken(code)
  return {
    accessToken: tokens.access_token ?? '',
    refreshToken: tokens.refresh_token ?? '',
    expiresAt: new Date(tokens.expiry_date ?? Date.now() + 3600 * 1000),
  }
}

export async function exchangeInstagramCode(
  code: string
): Promise<{ accessToken: string; userId: string }> {
  const res = await fetch('https://graph.facebook.com/v19.0/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env['INSTAGRAM_APP_ID'],
      client_secret: process.env['INSTAGRAM_APP_SECRET'],
      code,
      redirect_uri: process.env['INSTAGRAM_REDIRECT_URI'],
      grant_type: 'authorization_code',
    }),
  })
  if (!res.ok) throw new Error(`Instagram token exchange failed: ${await res.text()}`)
  const data = (await res.json()) as { access_token: string; user_id: string }
  return { accessToken: data.access_token, userId: String(data.user_id) }
}

export async function exchangeTikTokCode(
  code: string
): Promise<{ accessToken: string; refreshToken: string; openId: string }> {
  const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: process.env['TIKTOK_CLIENT_KEY'] ?? '',
      client_secret: process.env['TIKTOK_CLIENT_SECRET'] ?? '',
      code,
      grant_type: 'authorization_code',
      redirect_uri: process.env['TIKTOK_REDIRECT_URI'] ?? '',
    }),
  })
  if (!res.ok) throw new Error(`TikTok token exchange failed: ${await res.text()}`)
  const data = (await res.json()) as {
    data: { access_token: string; refresh_token: string; open_id: string }
  }
  return {
    accessToken: data.data.access_token,
    refreshToken: data.data.refresh_token,
    openId: data.data.open_id,
  }
}
