import { useSearchParams } from 'react-router'
import { getTodayInSeoul } from '../lib/date'

// 보고 있는 날짜를 주소(?date=2026-11-09)에 두는 훅. 기록·아카이브 화면에서 같이 쓴다.
// 주소에 날짜가 없거나 모양이 이상하면 오늘이다.
export function useSelectedDate() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('date')
  const selectedDate =
    requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : getTodayInSeoul()
  // replace: 날짜를 넘길 때마다 "뒤로 가기" 기록이 쌓이지 않게 한다.
  const selectDate = (date: string) => setSearchParams({ date }, { replace: true })

  return [selectedDate, selectDate] as const
}
