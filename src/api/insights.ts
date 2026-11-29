import type { LatestInsight } from '../types/insight'
import { apiFetch } from './client'

// 인사이트 API 모음 (API_SPEC v0.5 9장)

// 홈 "이번 주 추천 행동" 카드: 가장 최근에 발행된 인사이트. 발행본이 없어도 200 이고 status 가 NOT_PUBLISHED 다.
export function getLatestInsight() {
  return apiFetch<LatestInsight>('/api/insights/weekly/latest')
}
