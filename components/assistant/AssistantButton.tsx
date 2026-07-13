'use client'
import { useAppStore } from '@/context/AppStore'

export function AssistantButton() {
  const { toggleAssistant, assistantOpen } = useAppStore()
  return (
    <button
      onClick={toggleAssistant}
      aria-label="Open shopping assistant"
      aria-expanded={assistantOpen}
      className="glass-strong fixed bottom-24 right-4 z-[85] flex h-14 w-14 items-center justify-center rounded-full text-2xl shadow-lg transition hover:scale-105 md:bottom-6"
    >
      ✨
    </button>
  )
}
