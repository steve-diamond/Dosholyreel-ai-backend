# DOSHOLYREEL-AI

> Enterprise-grade AI-powered Christian media automation and church community platform.

## Overview

DOSHOLYREEL-AI helps pastors, churches, and Christian content creators generate devotional video content, scripture reels, and social media posts powered by AI — all from a single platform.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo + npm workspaces |
| Frontend | Next.js 15, React 19, TypeScript, TailwindCSS v3 |
| Backend | Node.js + Express.js 4.x, TypeScript |
| Database | MongoDB Atlas (Mongoose v8) |
| Cache / Queue | Redis (ioredis v5) + BullMQ v5 |
| AI | OpenAI GPT-4o, Whisper, ElevenLabs TTS |
| Video | Remotion + FFmpeg |
| Storage | Cloudinary + AWS S3-compatible |
| Payments | Paystack + Flutterwave |
| Auth | JWT (access 15m / refresh 7d), bcrypt, TOTP MFA |

## Monorepo Structure

```
dosholyreel-ai/
├── apps/
│   ├── api/          # Express REST API
│   └── web/          # Next.js frontend
├── packages/
│   └── types/        # Shared TypeScript types
├── workers/          # BullMQ background workers (inside apps/api)
├── docker-compose.yml
└── turbo.json
```

## Quick Start

### Prerequisites
- Node.js >= 20.0.0
- npm >= 10.0.0
- MongoDB Atlas URI
- Redis (local or Upstash)

### Setup

```bash
# Clone and install
git clone https://github.com/yourorg/dosholyreel-ai.git
cd dosholyreel-ai
npm install

# Configure environment
cp .env.example .env
# Fill in all values in .env

# Start development
npm run dev
```

This starts:
- API at http://localhost:5000
- Web at http://localhost:3000

### Docker

```bash
# Production
docker-compose up --build -d
```

## Environment Variables

See [.env.example](.env.example) for all required variables.

Key variables:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `REDIS_URL` | Redis connection URL |
| `JWT_SECRET` | JWT signing secret (min 64 chars) |
| `OPENAI_API_KEY` | OpenAI API key |
| `ELEVENLABS_API_KEY` | ElevenLabs TTS API key |
| `CLOUDINARY_*` | Cloudinary credentials |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `FLUTTERWAVE_SECRET_KEY` | Flutterwave secret key |

## API Documentation

Base URL: `http://localhost:5000/api/v1`

Key endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login |
| POST | `/videos/generate` | Queue AI video generation |
| GET | `/videos` | List user's videos |
| POST | `/ai/script` | Generate devotional script |
| GET | `/community/feed` | Get community feed |
| GET | `/analytics/dashboard` | Dashboard analytics |

## AI Pipeline

1. User submits scripture + style preferences
2. API queues job in `ai-processing` BullMQ queue
3. AI Worker generates: script → caption → hashtags → voiceover text → TTS audio → subtitles
4. Render Worker invokes Remotion to compose the video
5. Social Worker publishes to selected platforms
6. User notified via `notifications` queue

## Subscription Plans

| Plan | Price | Videos/Month |
|------|-------|-------------|
| Free | $0 | 5 |
| Creator | $15 | 50 |
| Church | $49 | 200 |
| Enterprise | $199 | Unlimited |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit: `git commit -m 'feat: add your feature'`
4. Push and open a PR

## License

MIT © DOSHOLYREEL-AI
