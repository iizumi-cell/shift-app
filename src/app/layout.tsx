import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'シフト自動作成 — AI Shift Planner',
  description: 'AIが制約条件を守りながらシフト表を自動作成します',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
