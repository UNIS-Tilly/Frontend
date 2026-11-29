import type { ArchiveCalendarMonth } from '../types/archive'
import { apiFetch } from './client'

// 아카이브 API. 선택한 날짜의 상세 내용은 할 일·기록 API(api/tasks, api/records)를 그대로 쓴다.

export function getArchiveCalendar(year: number, month: number) {
  return apiFetch<ArchiveCalendarMonth>(`/api/archive/calendar?year=${year}&month=${month}`)
}
