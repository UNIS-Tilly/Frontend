import { useQuery } from '@tanstack/react-query'
import { getRecordSummary } from '../api/records'

// 선택한 날짜의 기록 상태(작성 전/임시저장/완료)와 잠금 여부
export function useRecordSummary(date: string) {
  return useQuery({
    queryKey: ['records', date, 'summary'],
    queryFn: () => getRecordSummary(date),
  })
}
