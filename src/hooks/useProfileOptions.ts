import { useQuery } from '@tanstack/react-query'
import { getProfileOptions, getServerProfileOptions } from '../api/meta'

// 프로필 선택지(성별·직군·역량). 거의 바뀌지 않는 값이라 한 번 받으면 앱을 쓰는 동안 다시 요청하지 않는다.
// 가입 화면용: 로그인 전이라 지금은 mock 이다. (api/meta.ts)
export function useProfileOptions() {
  return useQuery({
    queryKey: ['profile-options'],
    queryFn: getProfileOptions,
    staleTime: Infinity,
  })
}

// 로그인한 화면용: 서버에서 받는다.
export function useServerProfileOptions() {
  return useQuery({
    queryKey: ['profile-options', 'server'],
    queryFn: getServerProfileOptions,
    staleTime: Infinity,
  })
}
