import { useQuery } from '@tanstack/react-query'
import { getReflection } from '../api/records'

// 선택한 날짜의 하루 회고를 가져오는 훅.
export function useReflection(date: string) {
  return useQuery({
    queryKey: ['records', date, 'reflection'],
    queryFn: () => getReflection(date),
  })
}
