import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { getTodayInSeoul } from '../lib/date'
import { SelectedDateContext } from './selectedDateContext'

// 홈·기록·아카이브의 달력이 같이 보는 날짜를 들고 있는 컴포넌트. (2026-12-30 결정)
// 메모리에만 두므로 새로고침·재접속하면 오늘부터 시작한다. 로그아웃해도 사라진다(App.tsx 에서 로그인 화면들만 감싼다).
export function SelectedDateProvider({ children }: { children: ReactNode }) {
  const [pickedDate, setPickedDate] = useState<string | null>(null)

  // 오늘을 고르면 "고른 적 없음"으로 둔다. 그래야 자정이 지나도 어제에 머물지 않고 새 오늘을 따라간다.
  const rememberDate = useCallback((date: string) => {
    setPickedDate(date === getTodayInSeoul() ? null : date)
  }, [])

  const value = useMemo(() => ({ pickedDate, rememberDate }), [pickedDate, rememberDate])

  return <SelectedDateContext.Provider value={value}>{children}</SelectedDateContext.Provider>
}
