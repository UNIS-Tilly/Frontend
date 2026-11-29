// 백엔드 record 패키지의 DTO와 모양을 맞춘다. (API_SPEC v0.5 6장, 2026-11-29 문서)

// NOT_STARTED → (임시저장 버튼) DRAFT → (기록 완료) COMPLETED. 자동저장은 상태를 바꾸지 않는다.
export type RecordStatus = 'NOT_STARTED' | 'DRAFT' | 'COMPLETED'

// GET /api/records/{date}/summary
export type RecordSummary = {
  date: string
  status: RecordStatus
  locked: boolean // 그 주의 인사이트가 분석 중이거나 발행돼 수정할 수 없음
  memoCount: number
  reflectionWritten: boolean
  completedAt: string | null
}

// GET /api/records/{date}/reflection — 하루 회고 (날마다 1건, 최대 2,000자). 없으면 reflection 이 null
export type DailyReflection = {
  date: string
  reflection: string | null
}

// Tilly 확장 질문 하나 (답변 최대 1,000자)
export type RecordQuestion = {
  id: number
  order: number // 1~3
  text: string
  answer: string | null
  skipped: boolean
}

// 화면에서 다루는 질문 하나의 답 상태 (입력칸에 넣기 쉽게 answer 는 null 대신 빈 문자열)
export type AnswerState = {
  answer: string
  skipped: boolean
}

// GET /api/records/{date}/questions — 질문이 없으면 빈 배열
export type DailyQuestions = {
  date: string
  questions: RecordQuestion[]
}

// POST /api/records/{date}/questions ("질문 받기", 요청 본문은 RecordContent).
// AI 가 더 물을 것이 없다고 판단하면 빈 배열이 온다. 이미 질문이 있으면 기존 질문을 그대로 준다.
export type GenerateQuestionsResponse = {
  questions: RecordQuestion[]
}

// 그날의 입력 전체. 저장은 "전체 교체"라서 항상 통째로 보낸다.
//  - taskMemos 에 없는 그날 할 일의 메모는 지워지고, reflection 이 비면 회고가 지워진다
//  - answers 에 없는 질문은 답 없음으로 초기화된다
export type RecordContent = {
  taskMemos: { taskId: number; memo: string }[]
  reflection: string
  answers: { questionId: number; answer: string | null; skipped: boolean }[]
}

// PUT /api/records/{date}/draft. manual: false = 자동저장, true = 임시저장 버튼(지금 화면에는 없음)
export type SaveDraftRequest = RecordContent & { manual: boolean }

export type SaveDraftResponse = {
  date: string
  status: RecordStatus
  savedAt: string
}

// POST /api/records/{date}/complete (요청 본문은 RecordContent). 이미 완료한 날도 다시 호출할 수 있다.
export type CompleteRecordResponse = {
  date: string
  status: 'COMPLETED'
  completedAt: string // 처음 완료한 시각
  level: number // 갱신된 성장 레벨 (1~9)
}
