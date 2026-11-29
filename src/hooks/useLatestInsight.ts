import { useQuery } from '@tanstack/react-query'
import { getLatestInsight } from '../api/insights'

// 가장 최근에 발행된 인사이트를 가져오는 훅. 홈의 추천 행동 카드가 쓴다.
// TODO(인사이트 화면을 만들 때): 새 인사이트가 발행되면 ['insights'] 를 무효화해 홈에도 바로 반영한다.
export function useLatestInsight() {
  return useQuery({ queryKey: ['insights', 'latest'], queryFn: getLatestInsight })
}
