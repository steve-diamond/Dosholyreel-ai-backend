'use client'

import { useState } from 'react'

const SECTIONS = [
  {
    title: 'General',
    fields: [
      { key: 'platformName', label: 'Platform Name', value: 'DosHolyReel', type: 'text' },
      { key: 'supportEmail', label: 'Support Email', value: 'support@dosholyreel.com', type: 'email' },
    ],
  },
  {
    title: 'AI Settings',
    fields: [
      { key: 'aiModel', label: 'Default AI Model', value: 'gpt-4o', type: 'text' },
      { key: 'maxTokens', label: 'Max Tokens per Request', value: '4096', type: 'number' },
    ],
  },
  {
    title: 'Subscription Limits',
    fields: [
      { key: 'freeVideosPerMonth', label: 'Free Tier Videos/Month', value: '5', type: 'number' },
      { key: 'proVideosPerMonth', label: 'Pro Tier Videos/Month', value: '50', type: 'number' },
    ],
  },
]

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>
      <form onSubmit={handleSave} className="space-y-6">
        {SECTIONS.map((section) => (
          <div key={section.title} className="bg-[#0d0d1a] border border-[#1e1e2e] rounded-xl p-6">
            <h2 className="text-white font-semibold mb-4">{section.title}</h2>
            <div className="space-y-4">
              {section.fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-xs text-slate-400 mb-1.5 font-medium">{f.label}</label>
                  <input
                    type={f.type}
                    defaultValue={f.value}
                    className="w-full px-4 py-2 rounded-lg bg-[#13131f] border border-[#1e1e2e] text-white text-sm placeholder-slate-600 focus:outline-none focus:border-brand-500 transition"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg bg-brand-500 text-white text-sm font-medium hover:bg-brand-600 transition"
        >
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}
