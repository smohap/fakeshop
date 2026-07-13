'use client'
import { useRef, useState } from 'react'
import { useAppStore } from '@/context/AppStore'
import { assistantReply } from '@/lib/assistant'
import { PRODUCTS } from '@/lib/data'

interface Msg {
  role: 'user' | 'bot'
  text: string
}

const GREETING: Msg = {
  role: 'bot',
  text: 'Hi! I’m your WishMart assistant. Ask me to find something cheap, compare concepts, or check if something will fit.',
}

export function AssistantPanel() {
  const { assistantOpen, closeAssistant } = useAppStore()
  const [messages, setMessages] = useState<Msg[]>([GREETING])
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  function send(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    const reply = assistantReply(text, PRODUCTS)
    setMessages((m) => [...m, { role: 'user', text }, { role: 'bot', text: reply }])
    setInput('')
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
    })
  }

  return (
    <>
      <div
        onClick={closeAssistant}
        className={`fixed inset-0 z-[92] bg-black/30 transition-opacity ${
          assistantOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        role="dialog"
        aria-label="Shopping assistant"
        aria-hidden={!assistantOpen}
        className={`glass-strong fixed inset-x-3 bottom-3 z-[93] mx-auto flex max-h-[70vh] max-w-md flex-col rounded-2xl transition-transform duration-300 md:inset-x-auto md:right-6 md:w-96 ${
          assistantOpen ? 'translate-y-0' : 'pointer-events-none translate-y-[120%]'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-2 font-display text-sm font-bold">
            <span>✨</span> Shopping Assistant
          </div>
          <button onClick={closeAssistant} aria-label="Close assistant" className="text-lg text-ink-faint">
            ×
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-snug ${
                m.role === 'user'
                  ? 'ml-auto bg-ink text-paper'
                  : 'glass text-ink'
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>

        <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything…"
            aria-label="Message"
            className="glass flex-1 rounded-xl px-3 py-2 text-[13px] outline-none"
          />
          <button type="submit" className="rounded-xl bg-ink px-4 py-2 text-[13px] font-bold text-paper">
            Send
          </button>
        </form>
      </div>
    </>
  )
}
