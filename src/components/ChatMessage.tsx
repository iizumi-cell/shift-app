'use client'

import { useState } from 'react'

interface Props {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

function renderContent(content: string) {
  const parts = content.split(/(```[\s\S]*?```)/g)
  return parts.map((part, i) => {
    if (part.startsWith('```')) {
      const lines = part.split('\n')
      const lang = lines[0].replace('```', '').trim()
      const code = lines.slice(1, -1).join('\n')
      return <CodeBlock key={i} code={code} lang={lang} />
    }
    return (
      <span key={i} className="whitespace-pre-wrap">
        {part.split(/(\*\*[^*]+\*\*)/g).map((seg, j) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return <strong key={j} className="font-semibold">{seg.slice(2, -2)}</strong>
          }
          return seg
        })}
      </span>
    )
  })
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-ink/8">
      <div className="flex items-center justify-between px-4 py-2 bg-ink/4 border-b border-ink/8">
        <span className="text-xs font-medium text-ink/40 font-mono uppercase tracking-wider">
          {lang || 'text'} — シフト表 (TSV)
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-xs text-ink/50 hover:text-ink transition-colors px-2 py-1 rounded-md hover:bg-ink/5"
        >
          {copied ? (
            <>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 6L4.5 8.5L10 3" stroke="#3DB87A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-accent-green">コピー済</span>
            </>
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <rect x="4" y="4" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M3 8H2C1.45 8 1 7.55 1 7V2C1 1.45 1.45 1 2 1H7C7.55 1 8 1.45 8 2V3" stroke="currentColor" strokeWidth="1.2"/>
              </svg>
              コピー
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-ink/80 bg-paper-card">
        {code}
      </pre>
    </div>
  )
}

export default function ChatMessage({ role, content, isStreaming }: Props) {
  const isAI = role === 'assistant'

  return (
    <div className={`flex gap-3 animate-slide-up ${isAI ? '' : 'flex-row-reverse'}`}>
      {isAI && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-ink flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="5" r="2.5" stroke="#F8F7F2" strokeWidth="1.2"/>
            <path d="M2 12C2 9.8 4.2 8 7 8s5 1.8 5 4" stroke="#F8F7F2" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </div>
      )}
      <div
        className={`
          max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed
          ${isAI
            ? 'bg-white border border-ink/8 text-ink rounded-tl-sm shadow-sm'
            : 'bg-ink text-paper rounded-tr-sm'
          }
        `}
      >
        {renderContent(content)}
        {isStreaming && (
          <span className="inline-flex gap-0.5 ml-1 align-middle">
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className="inline-block w-1 h-1 rounded-full bg-current opacity-40"
                style={{ animation: `pulseDot 1.4s ${i * 0.2}s infinite` }}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  )
}
