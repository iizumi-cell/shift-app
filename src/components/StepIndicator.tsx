'use client'

interface Step {
  id: number
  label: string
  desc: string
}

const STEPS: Step[] = [
  { id: 1, label: 'データ入力', desc: 'CSV / 貼り付け' },
  { id: 2, label: '年月指定', desc: '対象月を選択' },
  { id: 3, label: '条件確認', desc: '制約を確認' },
  { id: 4, label: 'AI生成', desc: 'シフト自動作成' },
]

interface Props {
  currentStep: number
}

export default function StepIndicator({ currentStep }: Props) {
  return (
    <div className="flex items-start gap-0">
      {STEPS.map((step, i) => {
        const done = currentStep > step.id
        const active = currentStep === step.id
        return (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                  ${done ? 'bg-accent text-white' : active ? 'bg-ink text-paper ring-4 ring-ink/10' : 'bg-paper-warm text-ink/40 border border-ink/10'}
                `}
              >
                {done ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : step.id}
              </div>
              <div className="text-center">
                <p className={`text-xs font-medium leading-none mb-0.5 ${active ? 'text-ink' : done ? 'text-accent' : 'text-ink/40'}`}>
                  {step.label}
                </p>
                <p className="text-[10px] text-ink/30 hidden sm:block">{step.desc}</p>
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-2 mb-5 transition-colors duration-300 ${done ? 'bg-accent/40' : 'bg-ink/10'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
