// 백엔드 record 패키지의 DTO와 모양을 맞춘다. (API_SPEC v0.5 6장, 2026-11-29 문서)

// GET /api/records/{date}/reflection — 하루 회고 (날마다 1건, 최대 2,000자). 없으면 reflection 이 null
export type DailyReflection = {
  date: string
  reflection: string | null
}
