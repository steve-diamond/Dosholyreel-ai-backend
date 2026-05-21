// ====================================================
// Devotional Template — 9:16 portrait (Reels/Shorts)
// ====================================================

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import React from 'react'

export interface DevotionalProps {
  title: string
  scripture: string
  scriptureText: string
  body: string
  speakerName: string
  primaryColor: string
  accentColor: string
}

export function DevotionalTemplate({
  title,
  scripture,
  scriptureText,
  body,
  speakerName,
  primaryColor,
  accentColor,
}: DevotionalProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' })

  const titleSpring = spring({ frame, fps, config: { damping: 12, stiffness: 80 } })
  const titleY = interpolate(titleSpring, [0, 1], [30, 0])

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${primaryColor} 0%, #0a0a0f 40%, #0a0a0f 100%)`,
        opacity,
        fontFamily: 'sans-serif',
      }}
    >
      {/* Top glow */}
      <div
        style={{
          position: 'absolute',
          top: -100,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 600,
          height: 400,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${primaryColor}55 0%, transparent 70%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '80px 60px',
          justifyContent: 'space-between',
        }}
      >
        {/* Tag */}
        <div
          style={{
            alignSelf: 'flex-start',
            background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
            borderRadius: 100,
            padding: '6px 18px',
            fontSize: 13,
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          Daily Devotional
        </div>

        {/* Main content */}
        <div style={{ textAlign: 'center', transform: `translateY(${titleY}px)` }}>
          <h1 style={{ fontSize: 52, fontWeight: 900, color: '#ffffff', margin: '0 0 32px', lineHeight: 1.15 }}>
            {title}
          </h1>

          {/* Scripture block */}
          <div
            style={{
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 16,
              padding: '28px 32px',
              marginBottom: 32,
              borderLeft: `4px solid ${accentColor}`,
              textAlign: 'left',
            }}
          >
            <p style={{ fontSize: 22, color: '#f1f5f9', fontStyle: 'italic', lineHeight: 1.7, margin: '0 0 12px' }}>
              "{scriptureText}"
            </p>
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: accentColor,
                letterSpacing: 1,
              }}
            >
              {scripture}
            </span>
          </div>

          <p style={{ fontSize: 20, color: '#94a3b8', lineHeight: 1.75, margin: 0 }}>{body}</p>
        </div>

        {/* Footer */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 40,
              height: 3,
              background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
              borderRadius: 2,
              margin: '0 auto 16px',
            }}
          />
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', margin: 0 }}>{speakerName}</p>
        </div>
      </div>
    </AbsoluteFill>
  )
}
