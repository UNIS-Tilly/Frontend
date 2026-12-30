import { Route, Routes } from 'react-router'
import { usePageViews } from './hooks/usePageViews'
import AppLayout from './layouts/AppLayout'
import RequireAuth from './layouts/RequireAuth'
import ArchivePage from './pages/ArchivePage'
import GoogleCallbackPage from './pages/GoogleCallbackPage'
import HomePage from './pages/HomePage'
import InsightPage from './pages/InsightPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RecordPage from './pages/RecordPage'
import SettingsEditPage from './pages/SettingsEditPage'
import SettingsPage from './pages/SettingsPage'
import SignupPage from './pages/SignupPage'
import { SelectedDateProvider } from './providers/SelectedDateProvider'

// 주소(URL)와 화면(page)을 연결하는 지도. (Spring 의 @RequestMapping 목록과 비슷한 역할)
export default function App() {
  usePageViews() // 방문 통계(GA)

  return (
    <Routes>
      {/* 로그인 없이 볼 수 있는 화면 */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/auth/callback/google" element={<GoogleCallbackPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* 로그인해야 볼 수 있는 화면: RequireAuth 가 검사하고, AppLayout 이 공통 틀(메뉴)을 씌운다 */}
      <Route element={<RequireAuth />}>
        {/* SelectedDateProvider: 홈·기록·아카이브가 같은 날짜를 보게 한다 */}
        <Route
          element={
            <SelectedDateProvider>
              <AppLayout />
            </SelectedDateProvider>
          }
        >
          <Route path="/" element={<HomePage />} />
          <Route path="/record" element={<RecordPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/insights" element={<InsightPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/edit" element={<SettingsEditPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
