import { useContext, useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { getTodayInSeoul } from '../lib/date'
import { SelectedDateContext } from '../providers/selectedDateContext'

type Options = {
  // 고른 날짜를 주소(?date=)에도 남길지. 기록·아카이브는 남기고, 홈은 남기지 않는다.
  writeUrl?: boolean
}

// 홈·기록·아카이브가 같이 쓰는 "보고 있는 날짜".
// 우선순위: 주소의 ?date=(알림·버튼으로 들어온 경우) → 다른 화면에서 고른 날짜 → 오늘
export function useSelectedDate({ writeUrl = true }: Options = {}) {
  const context = useContext(SelectedDateContext)
  if (!context) throw new Error('useSelectedDate 는 SelectedDateProvider 안에서만 쓸 수 있어요.')
  const { pickedDate, rememberDate } = context

  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('date')
  const urlDate = requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : null
  const selectedDate = urlDate ?? pickedDate ?? getTodayInSeoul()

  // 주소의 날짜를 공유 날짜에 옮겨 적는다. 주소가 실제로 바뀐 뒤에 실행되므로,
  // 기록 화면이 저장 때문에 이동을 막고 있는 동안에는 공유 날짜가 바뀌지 않는다.
  useEffect(() => {
    if (urlDate) rememberDate(urlDate)
  }, [urlDate, rememberDate])

  const selectDate = (date: string) => {
    if (writeUrl) {
      // replace: 날짜를 넘길 때마다 "뒤로 가기" 기록이 쌓이지 않게 한다.
      setSearchParams({ date }, { replace: true })
    } else {
      rememberDate(date)
      // 알림으로 들어와 주소에 날짜가 있었다면 지운다. 안 지우면 주소의 날짜가 계속 우선한다.
      if (urlDate) setSearchParams({}, { replace: true })
    }
  }

  return [selectedDate, selectDate] as const
}
