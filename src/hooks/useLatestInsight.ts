import { useQuery } from '@tanstack/react-query'
import { getLatestInsight } from '../api/insights'

// 가장 최근에 발행된 인사이트를 가져오는 훅. 홈의 추천 행동 카드가 쓴다.
// 인사이트 화면에서 분석이 끝나면 이 조회도 무효화돼 홈에 바로 반영된다. (useWeeklyInsight)
export function useLatestInsight() {
  return useQuery({ queryKey: ['insights', 'latest'], queryFn: getLatestInsight })
}
