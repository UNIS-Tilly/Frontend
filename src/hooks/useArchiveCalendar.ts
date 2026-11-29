import { useQuery } from '@tanstack/react-query'
import { getArchiveCalendar } from '../api/archive'

// 한 달의 "기록한 날짜". 기록 완료 뒤에는 ['archive'] 를 무효화해 새로 받는다.
export function useArchiveCalendar(year: number, month: number) {
  return useQuery({
    queryKey: ['archive', year, month],
    queryFn: () => getArchiveCalendar(year, month),
  })
}
