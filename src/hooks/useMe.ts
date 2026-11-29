import { useQuery } from '@tanstack/react-query'
import { getMe } from '../api/users'

// 내 정보(GET /api/users/me)를 가져오는 훅. 홈 레벨 카드(level)와 기록 완료 버튼(workEndTime)이 쓴다.
// 기록 완료 뒤에는 ['me'] 를 무효화해 레벨이 바로 바뀐다.
export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: getMe })
}
