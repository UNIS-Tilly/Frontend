// 백엔드 insight 패키지의 DTO와 모양을 맞춘다. (API_SPEC v0.5 9장, 2026-11-29 문서)

export type InsightStatus = 'NOT_PUBLISHED' | 'GENERATING' | 'PUBLISHED' | 'FAILED'

// 분석을 요청할 수 있는지. 요청 버튼은 eligible && requestable 일 때만 실제로 요청한다.
export type InsightEligibility = {
  eligible: boolean // 기록 조건 충족 (그 주 완료 3일 이상 + 분석할 내용)
  requestable: boolean // 지금이 요청할 수 있는 때인지 (금요일 기록 완료 후 ~ 일요일)
  completedDays: number
  requiredDays: number
}

// GET /api/insights/weekly?date= (date 는 그 주의 아무 날짜)
export type WeeklyInsight = {
  weekStart: string
  weekEnd: string
  weekLabel: string // 예: '10월 3주차'
  status: InsightStatus
  eligibility: InsightEligibility | null // 미발행·실패일 때만 있다
  // TODO(다음 단계 ② 리포트): 발행(PUBLISHED)일 때의 리포트 모양을 정의한다.
  report: unknown
}

// POST /api/insights/weekly → 202
export type RequestInsightResponse = {
  insightId: number
  weekStart: string
  weekEnd: string
  weekLabel: string
  status: 'GENERATING'
}

export type InsightSort = 'latest' | 'oldest'

export type InsightListItem = {
  insightId: number
  weekStart: string
  weekEnd: string
  weekLabel: string
  title: string
  subtitle: string
}

// GET /api/insights/weekly/list — 발행된 주만
export type InsightListPage = {
  items: InsightListItem[]
  page: number // 0부터
  size: number
  totalElements: number
  hasNext: boolean
}

// GET /api/insights/weekly/latest — 홈 "이번 주 추천 행동" 카드용. 가장 최근에 발행된 인사이트 하나.
export type LatestInsight = {
  // 발행된 인사이트가 하나도 없으면 'NOT_PUBLISHED' 이고 insightId·title·subtitle 은 null, actions 는 [] 이다.
  status: 'PUBLISHED' | 'NOT_PUBLISHED'
  insightId: number | null
  // 미발행일 때 아래 세 값이 무엇으로 오는지는 명세에 없어서 null 도 받을 수 있게 둔다. [확인 필요]
  weekStart: string | null
  weekEnd: string | null
  weekLabel: string | null
  title: string | null
  subtitle: string | null
  // 추천 행동 문구 (보완 하나당 하나, 최대 2개). 홈에 보여 주기만 하고 할 일로 반영하지 않는다.
  actions: { text: string }[]
}
