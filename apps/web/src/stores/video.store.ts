import { create } from 'zustand'

interface Video {
  _id: string
  title: string
  status: string
  thumbnail?: string
  platforms?: { platform: string }[]
  createdAt: string
  analytics?: { views: number; likes: number }
}

interface VideoState {
  videos: Video[]
  currentVideo: Video | null
  isGenerating: boolean
  generationProgress: number
  setVideos: (videos: Video[]) => void
  addVideo: (video: Video) => void
  setCurrentVideo: (video: Video | null) => void
  updateVideo: (id: string, updates: Partial<Video>) => void
  setGenerating: (val: boolean) => void
  setProgress: (val: number) => void
}

export const useVideoStore = create<VideoState>((set) => ({
  videos: [],
  currentVideo: null,
  isGenerating: false,
  generationProgress: 0,
  setVideos: (videos) => set({ videos }),
  addVideo: (video) => set((s) => ({ videos: [video, ...s.videos] })),
  setCurrentVideo: (video) => set({ currentVideo: video }),
  updateVideo: (id, updates) =>
    set((s) => ({
      videos: s.videos.map((v) => (v._id === id ? { ...v, ...updates } : v)),
    })),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setProgress: (generationProgress) => set({ generationProgress }),
}))
