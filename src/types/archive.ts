// 백엔드 archive 패키지의 DTO와 모양을 맞춘다. (API_SPEC v0.5 7.1, 2026-11-29 문서)

// GET /api/archive/calendar?year=&month= — 그 달의 모든 날짜와 기록 여부
export type ArchiveCalendarMonth = {
  year: number
  month: number // 1~12
  // hasRecord: 임시저장 버튼을 눌렀거나 기록 완료한 날. 자동저장만 한 날은 false 다.
  days: { date: string; hasRecord: boolean }[]
}
