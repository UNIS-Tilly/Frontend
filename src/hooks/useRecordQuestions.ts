import { useQuery } from '@tanstack/react-query'
import { getQuestions } from '../api/records'

// 선택한 날짜의 Tilly 확장 질문과 답변.
// 지금(② 저장 단계)은 화면에 보여 주지 않지만, 저장이 전체 교체라서 기존 답변을 그대로 돌려보내야 지워지지 않는다.
export function useRecordQuestions(date: string) {
  return useQuery({
    queryKey: ['records', date, 'questions'],
    queryFn: () => getQuestions(date),
  })
}
