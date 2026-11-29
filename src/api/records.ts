import type { DailyReflection } from '../types/record'
import { apiFetch } from './client'

// 기록 API 모음 (API_SPEC v0.5 6장). 업무별 메모는 할 일 목록(api/tasks)의 memo 로 온다.

export function getReflection(date: string) {
  return apiFetch<DailyReflection>(`/api/records/${date}/reflection`)
}
