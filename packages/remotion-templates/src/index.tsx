// @ts-nocheck
// ====================================================
// Remotion Templates — Entry point
// ====================================================

import { Composition, registerRoot } from 'remotion'
import { SermonVideoTemplate } from './templates/SermonVideo'
import { DevotionalTemplate } from './templates/Devotional'
import { ScriptureCardTemplate } from './templates/ScriptureCard'
import { AnnouncementTemplate } from './templates/Announcement'
import { TestimonyTemplate } from './templates/Testimony'

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="SermonVideo"
        component={SermonVideoTemplate}
        durationInFrames={1800} // 60s @ 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: 'Sermon Title',
          scripture: 'John 3:16',
          scriptureText: 'For God so loved the world...',
          points: ['Point 1', 'Point 2', 'Point 3'],
          speakerName: 'Pastor Name',
          churchName: 'Your Church',
          backgroundVideoUrl: '',
          logoUrl: '',
          primaryColor: '#6366f1',
          accentColor: '#fcc419',
        }}
      />
      <Composition
        id="Devotional"
        component={DevotionalTemplate}
        durationInFrames={900} // 30s
        fps={30}
        width={1080}
        height={1920} // Portrait for Reels/Shorts
        defaultProps={{
          title: 'Daily Devotional',
          scripture: 'Psalm 23:1',
          scriptureText: 'The Lord is my shepherd...',
          body: 'Devotional content here...',
          speakerName: 'Pastor Name',
          primaryColor: '#6366f1',
          accentColor: '#fcc419',
        }}
      />
      <Composition
        id="ScriptureCard"
        component={ScriptureCardTemplate}
        durationInFrames={300} // 10s
        fps={30}
        width={1080}
        height={1080} // Square for Instagram
        defaultProps={{
          scripture: 'John 3:16',
          scriptureText: 'For God so loved the world that he gave his one and only Son...',
          translation: 'NIV',
          primaryColor: '#6366f1',
          accentColor: '#fcc419',
        }}
      />
      <Composition
        id="Announcement"
        component={AnnouncementTemplate}
        durationInFrames={450} // 15s
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: 'Upcoming Event',
          subtitle: 'Join us this Sunday',
          date: 'Sunday, January 1st',
          time: '10:00 AM',
          location: 'Main Sanctuary',
          churchName: 'Your Church',
          primaryColor: '#6366f1',
          accentColor: '#fcc419',
        }}
      />
      <Composition
        id="Testimony"
        component={TestimonyTemplate}
        durationInFrames={1200} // 40s
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          title: 'Testimony',
          body: 'Share your testimony here...',
          personName: 'Name',
          category: 'Healing',
          primaryColor: '#6366f1',
          accentColor: '#fcc419',
        }}
      />
    </>
  )
}

registerRoot(RemotionRoot)
