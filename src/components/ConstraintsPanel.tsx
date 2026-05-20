'use client'

const HARD = [
  '営業時間 10:00〜18:00、月〜日（祝日も営業）',
  '希望休は必ず休み、勤務希望日（✔）は必ず出勤',
  '有給（ゆ）はフォーム指定日のみ（AI自動追加禁止）',
  '静香さん（看護助手）：希望休以外はすべて勤務',
  '平日・土日祝：CS2名以上、受付2名以上、美容アシスタント1名以上、看護師1名以上',
  'フルスタッフ：平日3名以上、土日祝4名以上',
  '受付チーム（CS＋受付＋美容アシスタント）合計5名以上',
  '看護師チーム：最低5名以上',
  'パート以外の月間休日数 ＝ その月の火曜・水曜の合計数',
  'パート以外は月間最低19日勤務',
]

const SOFT = [
  '連続勤務は最大4日まで',
  '単発勤務（／◯／）を避け連休に配慮',
  '有給・希望休以外での無用な連休は極力回避',
]

export default function ConstraintsPanel() {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <span className="w-2 h-2 rounded-full bg-accent-warm" />
          <h3 className="text-xs font-semibold text-ink/50 uppercase tracking-widest">絶対遵守ルール</h3>
        </div>
        <ul className="space-y-1.5">
          {HARD.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-ink/75">
              <span className="flex-shrink-0 mt-0.5 text-accent-warm">→</span>
              {r}
            </li>
          ))}
        </ul>
      </div>
      <div className="h-px bg-ink/8" />
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <span className="w-2 h-2 rounded-full bg-accent-amber" />
          <h3 className="text-xs font-semibold text-ink/50 uppercase tracking-widest">努力目標</h3>
        </div>
        <ul className="space-y-1.5">
          {SOFT.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-ink/60">
              <span className="flex-shrink-0 mt-0.5 text-accent-amber">→</span>
              {r}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
