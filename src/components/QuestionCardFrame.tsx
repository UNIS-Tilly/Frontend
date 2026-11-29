import type { ReactNode } from 'react'

// Tilly 확장 질문의 연두색 카드 틀 (시안: 안쪽 여백 24, 라운드 16)
export default function QuestionCardFrame({ children }: { children: ReactNode }) {
  return <div className="rounded-m bg-question-card p-l">{children}</div>
}
