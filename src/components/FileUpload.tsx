'use client'

import { useCallback, useState } from 'react'

interface Props {
  onData: (text: string, filename: string) => void
}

export default function FileUpload({ onData }: Props) {
  const [dragging, setDragging] = useState(false)

  const processFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      onData(e.target?.result as string, file.name)
    }
    reader.readAsText(file, 'utf-8')
  }, [onData])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => document.getElementById('file-input')?.click()}
      className={`
        relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200
        ${dragging ? 'border-accent bg-accent/5 scale-[1.01]' : 'border-ink/15 hover:border-ink/30 hover:bg-paper-warm/50'}
      `}
    >
      <input
        id="file-input"
        type="file"
        accept=".csv,.tsv,.txt"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) processFile(file)
        }}
      />
      <div className={`mb-3 transition-transform duration-200 ${dragging ? 'scale-110' : ''}`}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto text-ink/25">
          <rect x="8" y="6" width="24" height="28" rx="3" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M14 14H26M14 19H26M14 24H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="30" cy="30" r="8" fill="#F8F7F2" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M30 26V34M26 30H34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
      <p className="text-sm font-medium text-ink/70 mb-1">CSVファイルをドロップ、またはクリックして選択</p>
      <p className="text-xs text-ink/35">Google スプレッドシートから「ファイル → ダウンロード → CSV(.csv)」</p>
    </div>
  )
}
