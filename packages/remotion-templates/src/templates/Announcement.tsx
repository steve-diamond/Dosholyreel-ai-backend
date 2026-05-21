// ====================================================
// Announcement Template — 16:9 landscape, 15 seconds
// ====================================================

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import React from 'react'

export interface AnnouncementProps {
  title: string
  subtitle: string
  date: string
  time: string
  location: string
  churchName: string
  primaryColor: string
  accentColor: string
}

export function AnnouncementTemplate({
  title,
  subtitle,
  date,
  time,
  location,
  churchName,
  primaryColor,
  accentColor,
}: AnnouncementProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' })

  const leftSpring = spring({ frame, fps, config: { damping: 14, stiffness: 90 } })
  const leftX = interpolate(leftSpring, [0, 1], [-60, 0])

  const rightSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 90 } })
  const rightX = interpolate(rightSpring, [0, 1], [60, 0])

  return (
    <AbsoluteFill style={{ background: '#0a0a0f', fontFamily: 'sans-serif', opacity }}>
      {/* Background gradient */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(135deg, ${primaryColor}18 0%, transparent 60%, ${accentColor}10 100%)`,
        }}
      />

      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
        }}
      />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          padding: '0 120px',
          gap: 80,
        }}
      >
        {/* Left: Title */}
        <div style={{ flex: 1, transform: `translateX(${leftX}px)` }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 4,
              color: accentColor,
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            {churchName}
          </div>
          <h1
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: '#ffffff',
              lineHeight: 1.1,
              margin: '0 0 16px',
            }}
          >
            {title}
          </h1>
          <p style={{ fontSize: 24, color: 'rgba(255,255,255,0.65)', margin: 0 }}>{subtitle}</p>
        </div>

        {/* Right: Details */}
        <div
          style={{
            flex: '0 0 380px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            transform: `translateX(${rightX}px)`,
          }}
        >
          {[
            { icon: '📅', label: 'Date', value: date },
            { icon: '🕙', label: 'Time', value: time },
            { icon: '📍', label: 'Location', value: location },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 12,
                padding: '16px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span style={{ fontSize: 28 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 18, color: '#f1f5f9', fontWeight: 700, marginTop: 2 }}>
                  {item.value}
                </div>
              </div>
            </div>
          ))}

          {/* CTA Button */}
          <div
            style={{
              marginTop: 8,
              background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
              borderRadius: 12,
              padding: '16px 32px',
              textAlign: 'center',
              fontSize: 18,
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: 0.5,
            }}
          >
            Everyone is Welcome! 🙌
          </div>
        </div>
      </AbsoluteFill>

      {/* Bottom accent bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${accentColor}, ${primaryColor})`,
        }}
      />
    </AbsoluteFill>
  )
}
