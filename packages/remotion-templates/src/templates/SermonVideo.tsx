// ====================================================
// SermonVideo Template — 16:9 landscape, 60 seconds
// ====================================================

import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Video,
  Img,
  Sequence,
  Audio,
} from 'remotion'
import React from 'react'

export interface SermonVideoProps {
  title: string
  scripture: string
  scriptureText: string
  points: string[]
  speakerName: string
  churchName: string
  backgroundVideoUrl?: string
  logoUrl?: string
  primaryColor: string
  accentColor: string
}

export function SermonVideoTemplate(props: SermonVideoProps) {
  const {
    title,
    scripture,
    scriptureText,
    points,
    speakerName,
    churchName,
    backgroundVideoUrl,
    logoUrl,
    primaryColor,
    accentColor,
  } = props

  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  // Fade in overall
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' })

  // Title entrance
  const titleY = spring({ frame, fps, config: { damping: 14, stiffness: 100 } })
  const titleTranslateY = interpolate(titleY, [0, 1], [40, 0])

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0a0f', opacity }}>
      {/* Background */}
      {backgroundVideoUrl ? (
        <Video
          src={backgroundVideoUrl}
          style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }}
        />
      ) : (
        <GradientBackground primaryColor={primaryColor} accentColor={accentColor} frame={frame} />
      )}

      {/* Dark overlay */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(10,10,15,0.6) 0%, rgba(10,10,15,0.85) 100%)',
        }}
      />

      {/* Header bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
        }}
      />

      {/* Logo + Church name */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {logoUrl && (
          <Img src={logoUrl} style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />
        )}
        <span style={{ fontSize: 18, fontWeight: 700, color: '#ffffff', fontFamily: 'sans-serif' }}>
          {churchName}
        </span>
      </div>

      {/* Main content */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 120px',
        }}
      >
        {/* Sequence: Title → Scripture → Points */}
        <Sequence from={0} durationInFrames={Math.floor(durationInFrames / 3)}>
          <TitleSlide
            title={title}
            speakerName={speakerName}
            primaryColor={primaryColor}
            accentColor={accentColor}
            translateY={titleTranslateY}
          />
        </Sequence>

        <Sequence from={Math.floor(durationInFrames / 3)} durationInFrames={Math.floor(durationInFrames / 3)}>
          <ScriptureSlide
            scripture={scripture}
            scriptureText={scriptureText}
            primaryColor={primaryColor}
            accentColor={accentColor}
            fps={fps}
            frame={frame - Math.floor(durationInFrames / 3)}
          />
        </Sequence>

        <Sequence from={Math.floor((durationInFrames / 3) * 2)}>
          <KeyPointsSlide
            points={points}
            accentColor={accentColor}
            primaryColor={primaryColor}
            fps={fps}
            frame={frame - Math.floor((durationInFrames / 3) * 2)}
          />
        </Sequence>
      </AbsoluteFill>

      {/* Bottom bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, ${accentColor}, ${primaryColor})`,
        }}
      />
    </AbsoluteFill>
  )
}

function GradientBackground({
  primaryColor,
  accentColor,
  frame,
}: {
  primaryColor: string
  accentColor: string
  frame: number
}) {
  const angle = interpolate(frame, [0, 1800], [135, 225])
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${angle}deg, ${primaryColor}22 0%, #0a0a0f 50%, ${accentColor}11 100%)`,
      }}
    />
  )
}

function TitleSlide({
  title,
  speakerName,
  primaryColor,
  accentColor,
  translateY,
}: {
  title: string
  speakerName: string
  primaryColor: string
  accentColor: string
  translateY: number
}) {
  return (
    <div
      style={{
        textAlign: 'center',
        transform: `translateY(${translateY}px)`,
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: 4,
          color: accentColor,
          textTransform: 'uppercase',
          marginBottom: 24,
        }}
      >
        Sunday Message
      </div>
      <h1
        style={{
          fontSize: 72,
          fontWeight: 900,
          color: '#ffffff',
          lineHeight: 1.1,
          margin: 0,
          textShadow: '0 4px 24px rgba(0,0,0,0.5)',
        }}
      >
        {title}
      </h1>
      <div
        style={{
          marginTop: 32,
          width: 80,
          height: 4,
          background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
          borderRadius: 2,
          margin: '32px auto 0',
        }}
      />
      <p
        style={{
          marginTop: 24,
          fontSize: 22,
          color: 'rgba(255,255,255,0.7)',
          fontWeight: 500,
        }}
      >
        {speakerName}
      </p>
    </div>
  )
}

function ScriptureSlide({
  scripture,
  scriptureText,
  primaryColor,
  accentColor,
  fps,
  frame,
}: {
  scripture: string
  scriptureText: string
  primaryColor: string
  accentColor: string
  fps: number
  frame: number
}) {
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' })

  return (
    <div
      style={{
        textAlign: 'center',
        opacity,
        fontFamily: 'sans-serif',
        maxWidth: 900,
      }}
    >
      <div
        style={{
          fontSize: 48,
          color: accentColor,
          marginBottom: 8,
          fontWeight: 400,
          letterSpacing: 2,
        }}
      >
        "
      </div>
      <p
        style={{
          fontSize: 32,
          lineHeight: 1.6,
          color: '#f1f5f9',
          fontStyle: 'italic',
          margin: '0 0 32px',
          fontWeight: 400,
        }}
      >
        {scriptureText}
      </p>
      <div
        style={{
          display: 'inline-block',
          background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
          borderRadius: 8,
          padding: '8px 24px',
          fontSize: 18,
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: 1,
        }}
      >
        {scripture}
      </div>
    </div>
  )
}

function KeyPointsSlide({
  points,
  accentColor,
  primaryColor,
  fps,
  frame,
}: {
  points: string[]
  accentColor: string
  primaryColor: string
  fps: number
  frame: number
}) {
  return (
    <div style={{ width: '100%', fontFamily: 'sans-serif' }}>
      <h2
        style={{
          textAlign: 'center',
          fontSize: 32,
          fontWeight: 700,
          color: '#ffffff',
          marginBottom: 40,
          textTransform: 'uppercase',
          letterSpacing: 3,
        }}
      >
        Key Takeaways
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900, margin: '0 auto' }}>
        {points.map((point, i) => {
          const pointOpacity = interpolate(
            frame,
            [i * 15, i * 15 + 15],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
          const pointX = interpolate(
            frame,
            [i * 15, i * 15 + 15],
            [-40, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                opacity: pointOpacity,
                transform: `translateX(${pointX}px)`,
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 12,
                padding: '16px 24px',
                borderLeft: `4px solid ${accentColor}`,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  fontWeight: 900,
                  color: '#ffffff',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <span style={{ fontSize: 22, color: '#f1f5f9', fontWeight: 500 }}>{point}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
