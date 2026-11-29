import { useQuery } from '@tanstack/react-query'
import { getMe } from '../api/users'

// 내 정보(GET /api/users/me)를 가져오는 훅. 지금은 홈 레벨 카드가 level 을 읽는 데 쓴다.
// TODO(기록 화면을 만들 때): 기록 완료 뒤 ['me'] 를 무효화해 레벨이 바로 바뀌게 한다.
export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: getMe })
}
