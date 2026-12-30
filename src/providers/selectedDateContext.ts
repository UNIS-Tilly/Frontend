import { createContext } from 'react'

export type SelectedDateContextValue = {
  // 사용자가 고른 날짜 'YYYY-MM-DD'. null 이면 고른 적이 없는 것 = 오늘
  pickedDate: string | null
  rememberDate: (date: string) => void
}

export const SelectedDateContext = createContext<SelectedDateContextValue | null>(null)
