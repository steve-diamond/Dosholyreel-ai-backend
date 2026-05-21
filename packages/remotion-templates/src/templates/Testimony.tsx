// ====================================================
// Testimony Template — 9:16 portrait, 40 seconds
// ====================================================

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import React from 'react'

export interface TestimonyProps {
  title: string
  body: string
  personName: string
  category: string
  primaryColor: string
  accentColor: string
}

export function TestimonyTemplate({
  title,
  body,
  personName,
  category,
  primaryColor,
  accentColor,
}: TestimonyProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' })
  const titleSpring = spring({ frame, fps, config: { damping: 12, stiffness: 70 } })
  const titleY = interpolate(titleSpring, [0, 1], [40, 0])

  const bodyOpacity = interpolate(frame, [20, 40], [0, 1], { extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill style={{ background: '#0a0a0f', fontFamily: 'sans-serif', opacity }}>
      {/* Background glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 30%, ${primaryColor}25 0%, transparent 65%)`,
        }}
      />

      {/* Particle cross decoration */}
      <div
        style={{
          position: 'absolute',
          top: '8%',
          right: '8%',
          opacity: 0.1,
          fontSize: 120,
          color: '#ffffff',
        }}
      >
        ✝
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '80px 56px',
          justifyContent: 'space-between',
        }}
      >
        {/* Category badge */}
        <div
          style={{
            alignSelf: 'flex-start',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: `linear-gradient(135deg, ${primaryColor}33, ${accentColor}33)`,
            border: `1px solid ${accentColor}55`,
            borderRadius: 100,
            padding: '8px 20px',
          }}
        >
          <span style={{ fontSize: 16 }}>🙏</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: accentColor, letterSpacing: 1, textTransform: 'uppercase' }}>
            {category}
          </span>
        </div>

        {/* Main content */}
        <div style={{ transform: `translateY(${titleY}px)` }}>
          <h1 style={{ fontSize: 48, fontWeight: 900, color: '#ffffff', lineHeight: 1.15, margin: '0 0 32px' }}>
            {title}
          </h1>
          <p
            style={{
              fontSize: 20,
              color: '#94a3b8',
              lineHeight: 1.8,
              margin: 0,
              opacity: bodyOpacity,
            }}
          >
            {body}
          </p>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              color: '#ffffff',
              fontWeight: 900,
            }}
          >
            {personName.charAt(0).toUpperCase()}
          </div>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', margin: 0, fontWeight: 500 }}>
            {personName}
          </p>
        </div>
      </div>

      {/* Bottom gradient bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 5,
          background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
        }}
      />
    </AbsoluteFill>
  )
}
