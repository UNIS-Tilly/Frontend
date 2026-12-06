import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ApiError } from './api/client.ts'
import App from './App.tsx'
import './index.css'
import { initAnalytics } from './lib/analytics.ts'
import { USE_MOCK } from './lib/env.ts'
import { AuthProvider } from './providers/AuthProvider.tsx'

// MOCK: 개발용 가짜 서버(.env.local 에 VITE_USE_MOCK=true). 앱이 처음 서버를 부르기 전에 켜야 해서 맨 앞에 둔다.
// 동적 import 라서 꺼져 있으면 가짜 서버 코드는 읽지도 않는다.
// import.meta.env.DEV 를 여기서 한 번 더 검사하는 이유(환경변수는 env.ts 에서만 읽는다는 규칙의 유일한 예외):
// 배포 빌드에서 이 if 가 통째로 지워져야 가짜 서버 파일이 dist 에 아예 만들어지지 않는다. (env.ts 의 값만 쓰면 파일이 남는다)
if (import.meta.env.DEV && USE_MOCK) {
  const { installMockServer } = await import('./mocks/installMockServer.ts')
  installMockServer()
}

initAnalytics() // 방문 통계(GA). 측정 ID 가 없으면 아무것도 하지 않는다.

// 서버에서 가져온 데이터(할 일, 기록, 인사이트 등)를 캐시하고 로딩/에러 상태를 관리해 주는 도구
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // 4xx(요청이 잘못됨)는 다시 시도해도 같은 결과라 재시도하지 않는다. 네트워크/서버 오류만 1번 재시도.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status >= 400 && error.status < 500) &&
        failureCount < 1,
    },
  },
})

// 주소 ↔ 화면 연결표는 App.tsx 가 맡는다. 여기서는 모든 주소('*')를 App 에 넘기기만 한다.
// createBrowserRouter 를 쓰는 이유: "화면 이동을 잠시 막기"(useBlocker, 기록 저장 실패 팝업)가 이 방식에서만 된다.
const router = createBrowserRouter([
  {
    path: '*',
    element: (
      <AuthProvider>
        <App />
      </AuthProvider>
    ),
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
