import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { getWeeklyInsight } from '../api/insights'
import type { InsightStatus } from '../types/insight'

// 분석 중일 때 결과를 다시 묻는 주기. 분석이 끝나도 알려 주는 방법이 없어 프론트가 계속 묻는다.
const GENERATING_POLL_MS = 5_000

// 한 주의 인사이트 상태. 분석 중(GENERATING)이면 끝날 때까지 주기적으로 다시 조회한다.
export function useWeeklyInsight(date: string) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['insights', 'week', date],
    queryFn: () => getWeeklyInsight(date),
    refetchInterval: (current) =>
      current.state.data?.status === 'GENERATING' ? GENERATING_POLL_MS : false,
  })

  // 분석이 끝난 순간(GENERATING → 다른 상태)에는 목록·홈 카드·기록 잠금 상태도 새로 받는다.
  const status = query.data?.status
  const previousStatus = useRef<InsightStatus | undefined>(undefined)
  useEffect(() => {
    if (previousStatus.current === 'GENERATING' && status !== 'GENERATING') {
      void queryClient.invalidateQueries({ queryKey: ['insights', 'list'] })
      void queryClient.invalidateQueries({ queryKey: ['insights', 'latest'] })
      void queryClient.invalidateQueries({ queryKey: ['records'] })
    }
    previousStatus.current = status
  }, [status, queryClient])

  return query
}
