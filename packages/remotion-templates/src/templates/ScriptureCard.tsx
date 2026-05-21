// ====================================================
// ScriptureCard Template — 1:1 square (Instagram post)
// ====================================================

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import React from 'react'

export interface ScriptureCardProps {
  scripture: string
  scriptureText: string
  translation: string
  primaryColor: string
  accentColor: string
}

export function ScriptureCardTemplate({
  scripture,
  scriptureText,
  translation,
  primaryColor,
  accentColor,
}: ScriptureCardProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const appear = spring({ frame, fps, config: { damping: 14, stiffness: 100 } })
  const scale = interpolate(appear, [0, 1], [0.92, 1])
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' })

  // Particle dots animation
  const dot1Opacity = interpolate(frame, [10, 25], [0, 0.4], { extrapolateRight: 'clamp' })
  const dot2Opacity = interpolate(frame, [20, 35], [0, 0.3], { extrapolateRight: 'clamp' })
  const dot3Opacity = interpolate(frame, [30, 45], [0, 0.25], { extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill
      style={{
        background: '#0a0a0f',
        fontFamily: 'sans-serif',
        opacity,
      }}
    >
      {/* Radial glow background */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${primaryColor}30 0%, transparent 70%)`,
        }}
      />

      {/* Decorative dots */}
      {[
        { top: '15%', left: '10%', size: 6, opacity: dot1Opacity },
        { top: '75%', left: '85%', size: 4, opacity: dot2Opacity },
        { top: '60%', left: '15%', size: 5, opacity: dot3Opacity },
      ].map((dot, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            borderRadius: '50%',
            background: accentColor,
            opacity: dot.opacity,
          }}
        />
      ))}

      {/* Card content */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 80,
          transform: `scale(${scale})`,
        }}
      >
        {/* Quote mark */}
        <div
          style={{
            fontSize: 120,
            lineHeight: 0.5,
            color: primaryColor,
            opacity: 0.4,
            alignSelf: 'flex-start',
            marginBottom: 20,
            fontFamily: 'Georgia, serif',
          }}
        >
          "
        </div>

        <p
          style={{
            fontSize: 34,
            lineHeight: 1.65,
            color: '#f1f5f9',
            textAlign: 'center',
            margin: '0 0 40px',
            fontWeight: 400,
            fontStyle: 'italic',
          }}
        >
          {scriptureText}
        </p>

        {/* Reference badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            background: `linear-gradient(135deg, ${primaryColor}22, ${accentColor}22)`,
            border: `1px solid ${primaryColor}44`,
            borderRadius: 100,
            padding: '10px 28px',
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 800, color: '#ffffff' }}>{scripture}</span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: accentColor,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            {translation}
          </span>
        </div>
      </AbsoluteFill>

      {/* Bottom gradient bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${primaryColor}, ${accentColor}, ${primaryColor})`,
        }}
      />
    </AbsoluteFill>
  )
}
