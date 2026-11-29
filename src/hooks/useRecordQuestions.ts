import { useQuery } from '@tanstack/react-query'
import { getQuestions } from '../api/records'
import { getTodayInSeoul } from '../lib/date'

// 서버가 퇴근 10분 전에 오늘 질문을 자동으로 만든다. 알려 주는 방법이 없어 프론트가 주기적으로 묻는다.
const POLL_INTERVAL_MS = 30_000

// 선택한 날짜의 Tilly 확장 질문과 답변.
export function useRecordQuestions(date: string) {
  return useQuery({
    queryKey: ['records', date, 'questions'],
    queryFn: () => getQuestions(date),
    // 오늘이고 아직 질문이 없을 때만 폴링한다. 질문이 생기면 멈춘다.
    refetchInterval: (query) =>
      date === getTodayInSeoul() && query.state.data?.questions.length === 0
        ? POLL_INTERVAL_MS
        : false,
  })
}
