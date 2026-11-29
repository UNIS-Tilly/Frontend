import { useInfiniteQuery } from '@tanstack/react-query'
import { getInsightList } from '../api/insights'
import type { InsightSort } from '../types/insight'

// 발행된 인사이트 목록. useInfiniteQuery 는 "더 보기"처럼 페이지를 이어 붙여 주는 조회용 훅이다.
export function useInsightList(sort: InsightSort) {
  return useInfiniteQuery({
    queryKey: ['insights', 'list', sort],
    queryFn: ({ pageParam }) => getInsightList(sort, pageParam),
    initialPageParam: 0,
    // 다음 페이지가 있으면 그 번호를, 없으면 undefined (→ hasNextPage 가 false)
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
  })
}
