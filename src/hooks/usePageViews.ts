import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { trackPageView } from '../lib/analytics'
import { useAuth } from './useAuth'

// 로그인하지 않아도 보이는 화면
const PUBLIC_PATHS = ['/login', '/signup']

// 화면이 바뀔 때마다 GA 에 방문을 보낸다. (App 에서 한 번만 쓴다)
export function usePageViews() {
  const { pathname, search } = useLocation()
  const { status } = useAuth()

  // 인사이트는 홈과 리포트의 경로가 같아서(?date= 로 구분), 리포트는 따로 센다.
  const isReport = pathname === '/insights' && new URLSearchParams(search).has('date')
  const path = isReport ? '/insights/report' : pathname

  // 세지 않는 경우: 로그인 확인 중, 로그인 없이 안쪽 화면에 온 경우(바로 /login 으로 이동),
  // 구글 로그인 콜백(화면이 아니라 처리 단계이고, 주소의 로그인 code 가 나가면 안 되므로 태그도 불러오지 않는다)
  const visible =
    !pathname.startsWith('/auth/') &&
    (status === 'authenticated' ||
      (status === 'unauthenticated' && PUBLIC_PATHS.includes(pathname)))

  useEffect(() => {
    if (visible) trackPageView(path)
  }, [visible, path])
}
