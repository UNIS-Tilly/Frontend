import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ApiError } from './api/client.ts'
import App from './App.tsx'
import './index.css'
import { initAnalytics } from './lib/analytics.ts'
import { AuthProvider } from './providers/AuthProvider.tsx'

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
