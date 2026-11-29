import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestInsight } from '../api/insights'
import { trackEvent } from '../lib/analytics'

// 분석 요청. 성공하든 실패하든 그 주의 상태를 다시 받는다. (성공하면 GENERATING → 폴링 시작)
export function useRequestInsight() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: requestInsight,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['insights'] }),
    // 분석이 시작되면 그 주의 기록이 잠기므로 기록 상태도 새로 받는다.
    onSuccess: () => {
      trackEvent('insight_request')
      return queryClient.invalidateQueries({ queryKey: ['records'] })
    },
  })
}
