import type {
  InsightListPage,
  InsightSort,
  LatestInsight,
  RequestInsightResponse,
  WeeklyInsight,
} from '../types/insight'
import { apiFetch } from './client'

// 인사이트 API 모음 (API_SPEC v0.5 9장)

// 홈 "이번 주 추천 행동" 카드: 가장 최근에 발행된 인사이트. 발행본이 없어도 200 이고 status 가 NOT_PUBLISHED 다.
export function getLatestInsight() {
  return apiFetch<LatestInsight>('/api/insights/weekly/latest')
}

// 그 날짜가 속한 주의 인사이트 상태(와 리포트)
export function getWeeklyInsight(date: string) {
  return apiFetch<WeeklyInsight>(`/api/insights/weekly?date=${date}`)
}

// 분석 요청. 서버는 바로 GENERATING 을 돌려주고 뒤에서 분석한다.
// 오류: 422 INSIGHT_NOT_REQUESTABLE / INSUFFICIENT_RECORDS, 409 INSIGHT_ALREADY_PUBLISHED
export function requestInsight(date: string) {
  return apiFetch<RequestInsightResponse>('/api/insights/weekly', {
    method: 'POST',
    body: { date },
  })
}

export function getInsightList(sort: InsightSort, page: number) {
  return apiFetch<InsightListPage>(`/api/insights/weekly/list?sort=${sort}&page=${page}&size=20`)
}
