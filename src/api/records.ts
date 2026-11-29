import type {
  CompleteRecordResponse,
  DailyQuestions,
  DailyReflection,
  RecordContent,
  RecordSummary,
  SaveDraftRequest,
  SaveDraftResponse,
} from '../types/record'
import { apiFetch } from './client'

// 기록 API 모음 (API_SPEC v0.5 6장). 업무별 메모는 할 일 목록(api/tasks)의 memo 로 온다.

export function getRecordSummary(date: string) {
  return apiFetch<RecordSummary>(`/api/records/${date}/summary`)
}

export function getReflection(date: string) {
  return apiFetch<DailyReflection>(`/api/records/${date}/reflection`)
}

export function getQuestions(date: string) {
  return apiFetch<DailyQuestions>(`/api/records/${date}/questions`)
}

// 기록 완료(퇴근): 입력 전체를 저장하고 그날을 COMPLETED 로 바꾼다. 처음 완료하는 날이면 레벨이 오른다.
export function completeRecord(date: string, content: RecordContent) {
  return apiFetch<CompleteRecordResponse>(`/api/records/${date}/complete`, {
    method: 'POST',
    body: content,
  })
}

// 임시저장(자동저장). 발행된 주면 409 RECORD_LOCKED
// keepalive: 탭을 닫는 순간에 보내는 마지막 저장에만 true
export function saveDraft(date: string, request: SaveDraftRequest, keepalive = false) {
  return apiFetch<SaveDraftResponse>(`/api/records/${date}/draft`, {
    method: 'PUT',
    body: request,
    keepalive,
  })
}
