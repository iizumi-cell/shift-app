'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import StepIndicator from '@/components/StepIndicator'
import FileUpload from '@/components/FileUpload'
import ChatMessage from '@/components/ChatMessage'
import ConstraintsPanel from '@/components/ConstraintsPanel'
import { buildInitialMessage } from '@/lib/prompt'

type Message = { role: 'user' | 'assistant'; content: string }

type Step = 1 | 2 | 3 | 4

export default function Home() {
  const [step, setStep] = useState<Step>(1)
  const [csvData, setCsvData] = useState('')
  const [csvFilename, setCsvFilename] = useState('')
  const [csvPaste, setCsvPaste] = useState('')
  const [yearMonth, setYearMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [messages, setMessages] = useState<Message[]>([])
  const [streaming, setStreaming] = useState(false)
  const [userInput, setUserInput] = useState('')
  const chatEndRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const effectiveCSV = csvData || csvPaste

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleFileData = useCallback((text: string, filename: string) => {
    setCsvData(text)
    setCsvFilename(filename)
  }, [])

  const clearFile = () => {
    setCsvData('')
    setCsvFilename('')
    const input = document.getElementById('file-input') as HTMLInputElement
    if (input) input.value = ''
  }

  const streamMessage = async (msgs: Message[]) => {
    setStreaming(true)
    const ctrl = new AbortController()
    abortRef.current = ctrl

    const placeholder: Message = { role: 'assistant', content: '' }
    setMessages(prev => [...prev, placeholder])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: msgs }),
        signal: ctrl.signal,
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      if (!res.body) throw new Error('No response body')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        setMessages(prev => {
          const copy = [...prev]
          copy[copy.length - 1] = { role: 'assistant', content: full }
          return copy
        })
      }
    } catch (e: unknown) {
      if ((e as Error).name !== 'AbortError') {
        setMessages(prev => {
          const copy = [...prev]
          copy[copy.length - 1] = {
            role: 'assistant',
            content: `エラーが発生しました: ${(e as Error).message}\n\nAPIキーが設定されているか確認してください。`,
          }
          return copy
        })
      }
    } finally {
      setStreaming(false)
      abortRef.current = null
    }
  }

  const startGeneration = async () => {
    if (!effectiveCSV.trim()) return
    const [y, m] = yearMonth.split('-')
    const initMsg = buildInitialMessage(effectiveCSV, y, m)
    const msgs: Message[] = [{ role: 'user', content: initMsg }]
    setMessages(msgs)
    setStep(4)
    await streamMessage(msgs)
  }

  const sendMessage = async () => {
    const text = userInput.trim()
    if (!text || streaming) return
    setUserInput('')
    const newMsgs: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(newMsgs)
    await streamMessage(newMsgs)
  }

  const quickSend = (text: string) => {
    setUserInput(text)
    setTimeout(() => {
      const newMsgs: Message[] = [...messages, { role: 'user', content: text }]
      setMessages(newMsgs)
      setUserInput('')
      streamMessage(newMsgs)
    }, 0)
  }

  const [y, m] = yearMonth.split('-')
  const displayMonth = yearMonth ? `${y}年${parseInt(m)}月` : '—'

  return (
    <div className="min-h-screen bg-paper">
      {/* Header */}
      <header className="border-b border-ink/8 bg-paper/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-ink flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="3" width="12" height="10" rx="1.5" stroke="#F8F7F2" strokeWidth="1.2"/>
                <path d="M5 1V4M11 1V4M2 6H14" stroke="#F8F7F2" strokeWidth="1.2" strokeLinecap="round"/>
                <circle cx="5.5" cy="9.5" r="1" fill="#F8F7F2"/>
                <circle cx="8" cy="9.5" r="1" fill="#F8F7F2"/>
                <circle cx="10.5" cy="9.5" r="1" fill="#F8F7F2"/>
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-ink leading-none font-display italic">Shift Planner</h1>
              <p className="text-[10px] text-ink/40 mt-0.5">AI自動シフト作成</p>
            </div>
          </div>
          {step === 4 && (
            <button
              onClick={() => { setStep(1); setMessages([]); setCsvData(''); setCsvPaste(''); setCsvFilename('') }}
              className="text-xs text-ink/40 hover:text-ink transition-colors flex items-center gap-1.5"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M10 6C10 8.2 8.2 10 6 10C3.8 10 2 8.2 2 6C2 3.8 3.8 2 6 2C7.5 2 8.8 2.8 9.5 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                <path d="M8 1V4H11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              最初から
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Step indicator */}
        <div className="mb-8">
          <StepIndicator currentStep={step} />
        </div>

        {/* Step 1: Data Input */}
        {step === 1 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="text-2xl font-display italic font-light text-ink mb-1">希望休データを入力</h2>
              <p className="text-sm text-ink/50">Google スプレッドシートからCSVをエクスポートしてアップロードしてください</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 space-y-4">
                <FileUpload onData={handleFileData} />

                {csvFilename && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-accent-green/8 rounded-lg border border-accent-green/20">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-accent-green flex-shrink-0">
                      <path d="M2 7L5 10L12 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-xs text-accent-green font-medium flex-1 truncate">{csvFilename}</span>
                    <button onClick={clearFile} className="text-accent-green/50 hover:text-accent-green transition-colors">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 2L10 10M10 2L2 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                )}

                <div className="relative">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center gap-3">
                    <div className="flex-1 h-px bg-ink/10" />
                    <span className="text-xs text-ink/30 font-medium">または直接貼り付け</span>
                    <div className="flex-1 h-px bg-ink/10" />
                  </div>
                  <div className="h-6" />
                </div>

                <div>
                  <textarea
                    value={csvPaste}
                    onChange={e => setCsvPaste(e.target.value)}
                    placeholder={"名前,雇用形態,役職,希望休,有給,勤務希望\n山田花子,正社員,CS,1/3|1/10,,1/15\n田中一郎,パート,受付,1/5,,"}
                    rows={6}
                    className="w-full px-4 py-3 bg-white border border-ink/10 rounded-xl text-sm font-mono text-ink/70 placeholder:text-ink/20 resize-none focus:outline-none focus:border-ink/30 focus:ring-2 focus:ring-ink/5 transition-all"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="bg-paper-warm rounded-2xl p-4 border border-ink/8">
                  <h3 className="text-xs font-semibold text-ink/40 uppercase tracking-widest mb-3">CSVの列構成（例）</h3>
                  <div className="space-y-2 text-xs text-ink/60 font-mono">
                    {['名前', '雇用形態（正社員/パート）', '役職（CS/受付/美容アシスタント/看護師/看護助手）', 'フル勤務（〇/空白）', '希望休（1/3|1/10 など）', '有給（1/5 など）', '勤務希望（1/15 など）'].map((col, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="flex-shrink-0 text-ink/30">{String.fromCharCode(65 + i)}</span>
                        <span>{col}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-ink/10">
                    <p className="text-[10px] text-ink/35 leading-relaxed">
                      列の順番やフォーマットはAIが自動で解釈します。フォームの回答シートをそのままCSVエクスポートしてください。
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setStep(2)}
                disabled={!effectiveCSV.trim()}
                className="flex items-center gap-2 px-6 py-3 bg-ink text-paper rounded-xl text-sm font-medium hover:bg-ink/85 active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                次へ：年月を指定
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7H11M7 3L11 7L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Month Selection */}
        {step === 2 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="text-2xl font-display italic font-light text-ink mb-1">対象の年月を指定</h2>
              <p className="text-sm text-ink/50">シフト表を作成する月を選択してください</p>
            </div>

            <div className="bg-white border border-ink/8 rounded-2xl p-6 max-w-sm">
              <label className="block text-xs font-semibold text-ink/40 uppercase tracking-widest mb-3">年月</label>
              <input
                type="month"
                value={yearMonth}
                onChange={e => setYearMonth(e.target.value)}
                className="w-full px-4 py-3 bg-paper border border-ink/10 rounded-xl text-base font-medium text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all"
              />
              {yearMonth && (
                <p className="mt-3 text-sm text-ink/50 flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M7 4.5V7L8.5 8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                  {displayMonth} のシフト表を作成します
                </p>
              )}
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 px-5 py-2.5 border border-ink/15 rounded-xl text-sm text-ink/60 hover:bg-paper-warm transition-all">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M11 7H3M7 11L3 7L7 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                戻る
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!yearMonth}
                className="flex items-center gap-2 px-6 py-3 bg-ink text-paper rounded-xl text-sm font-medium hover:bg-ink/85 active:scale-[0.98] transition-all disabled:opacity-30"
              >
                次へ：制約条件を確認
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7H11M7 3L11 7L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Constraints Confirmation */}
        {step === 3 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="text-2xl font-display italic font-light text-ink mb-1">制約条件の確認</h2>
              <p className="text-sm text-ink/50">以下の条件でシフト作成を行います。内容を確認してください。</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-white border border-ink/8 rounded-2xl p-5">
                <ConstraintsPanel />
              </div>
              <div className="space-y-3">
                <div className="bg-paper-warm rounded-2xl p-4 border border-ink/8">
                  <h3 className="text-xs font-semibold text-ink/40 uppercase tracking-widest mb-3">作成内容</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/50">対象月</span>
                      <span className="font-medium text-ink">{displayMonth}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/50">データ</span>
                      <span className="font-medium text-ink text-right text-xs">{csvFilename || 'テキスト入力'}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/50">行数</span>
                      <span className="font-medium text-ink">{effectiveCSV.split('\n').filter(l => l.trim()).length} 行</span>
                    </div>
                  </div>
                </div>
                <div className="bg-accent/5 rounded-xl p-4 border border-accent/15">
                  <p className="text-xs text-accent leading-relaxed">
                    条件競合で作成できない場合は、問題の特定と改善案をレポートとして出力します。
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(2)} className="flex items-center gap-2 px-5 py-2.5 border border-ink/15 rounded-xl text-sm text-ink/60 hover:bg-paper-warm transition-all">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M11 7H3M7 11L3 7L7 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                戻る
              </button>
              <button
                onClick={startGeneration}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent/85 active:scale-[0.98] transition-all shadow-md shadow-accent/20"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1L9 5.5H13.5L10 8.5L11.5 13L7 10L2.5 13L4 8.5L0.5 5.5H5L7 1Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" opacity="0.3"/>
                </svg>
                AIシフト生成を開始
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Chat */}
        {step === 4 && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 flex flex-col" style={{ minHeight: 'calc(100vh - 200px)' }}>
                {/* Chat history */}
                <div className="flex-1 space-y-4 overflow-y-auto pb-4 pr-1" style={{ maxHeight: 'calc(100vh - 340px)' }}>
                  {messages.map((msg, i) => (
                    <ChatMessage
                      key={i}
                      role={msg.role}
                      content={msg.content}
                      isStreaming={streaming && i === messages.length - 1 && msg.role === 'assistant'}
                    />
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Quick actions */}
                {!streaming && messages.length > 0 && (
                  <div className="flex flex-wrap gap-2 py-3 border-t border-ink/8">
                    {[
                      'シフト表をTSV形式で出力してください',
                      '問題のある日付と改善案を教えてください',
                      '連続勤務が4日を超えている箇所を確認してください',
                      '各スタッフの勤務日数を集計してください',
                    ].map(q => (
                      <button
                        key={q}
                        onClick={() => quickSend(q)}
                        className="text-xs px-3 py-1.5 bg-paper-warm border border-ink/10 rounded-full text-ink/60 hover:text-ink hover:border-ink/25 transition-all"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {/* Input */}
                <div className="flex gap-2 pt-3 border-t border-ink/8">
                  <input
                    type="text"
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="追加の指示や質問を入力... (Enterで送信)"
                    disabled={streaming}
                    className="flex-1 px-4 py-3 bg-white border border-ink/10 rounded-xl text-sm text-ink placeholder:text-ink/25 focus:outline-none focus:border-ink/30 focus:ring-2 focus:ring-ink/5 transition-all disabled:opacity-50"
                  />
                  {streaming ? (
                    <button
                      onClick={() => abortRef.current?.abort()}
                      className="px-4 py-3 bg-accent-warm/10 border border-accent-warm/20 rounded-xl text-accent-warm text-sm hover:bg-accent-warm/20 transition-all"
                    >
                      停止
                    </button>
                  ) : (
                    <button
                      onClick={sendMessage}
                      disabled={!userInput.trim()}
                      className="px-4 py-3 bg-ink text-paper rounded-xl text-sm hover:bg-ink/85 active:scale-[0.98] transition-all disabled:opacity-30"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L14 2L8 14L7 9L2 8Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="currentColor" opacity="0.7"/>
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Side panel */}
              <div className="space-y-4">
                <div className="bg-white border border-ink/8 rounded-2xl p-4">
                  <h3 className="text-xs font-semibold text-ink/40 uppercase tracking-widest mb-3">作成情報</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-ink/50">対象月</span>
                      <span className="font-medium">{displayMonth}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink/50">AIモデル</span>
                      <span className="font-medium text-xs">Claude Opus</span>
                    </div>
                  </div>
                </div>
                <div className="bg-paper-warm rounded-2xl p-4 border border-ink/8">
                  <h3 className="text-xs font-semibold text-ink/40 uppercase tracking-widest mb-2">TSV出力後</h3>
                  <p className="text-xs text-ink/50 leading-relaxed">
                    コードブロック右上の「コピー」ボタンでコピーし、Google スプレッドシートまたは Excel に貼り付けてください。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
