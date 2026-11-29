import { GA_MEASUREMENT_ID, IS_DEV } from './env'

// Google Analytics(GA4) 연결. 측정 ID(VITE_GA_MEASUREMENT_ID)가 비어 있으면 아무것도 하지 않는다.
//
// 개인정보 규칙: 이메일·닉네임·할 일 제목·메모·회고 같은 내용은 절대 보내지 않는다.
//  - 주소는 `?` 뒤를 뺀 경로만 보낸다. (구글 로그인에서 돌아온 주소에는 일회용 로그인 code 가 붙어 있다)
//  - 이벤트는 아래 목록의 이름만 보낸다.
// GA 관리 화면에서 향상된 측정의 "브라우저 방문 기록 이벤트를 기반으로 하는 페이지 변경"은 꺼 두어야 한다.
// 켜면 GA 가 주소 전체를 스스로 보내고, 방문 수도 두 번 세진다. (2026-11-30 끔)

export type AnalyticsEvent =
  | 'sign_up' // 가입 완료
  | 'login' // 구글 로그인 성공
  | 'task_add' // 할 일 추가
  | 'task_complete' // 할 일 완료 체크
  | 'record_complete' // 기록 완료하기
  | 'question_request' // Tilly 질문 받기
  | 'insight_request' // 인사이트 분석 요청

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

// 구글이 정한 호출 방식: 받은 값(arguments)을 dataLayer 에 그대로 쌓으면, 불러온 구글 스크립트가 가져간다.
// 배열이 아니라 arguments 객체를 넣어야 동작한다.
function gtag(..._args: unknown[]) {
  window.dataLayer?.push(arguments)
}

// 주소에서 `?`, `#` 뒤를 뺀다.
function removeQuery(url: string): string {
  return url.split(/[?#]/)[0]
}

// 앱이 시작할 때 한 번 부른다. (main.tsx)
export function initAnalytics() {
  if (!GA_MEASUREMENT_ID) return

  window.dataLayer = window.dataLayer ?? []
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.append(script)

  gtag('js', new Date())
  // GA 가 스스로 보내는 기록에도 전체 주소가 담기지 않게, 시작하기 전에 잘라낸 주소를 정해 둔다.
  gtag('set', {
    page_location: window.location.origin + window.location.pathname,
    page_referrer: removeQuery(document.referrer),
  })
  gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false, // 방문은 trackPageView 로 직접 보낸다
    // 개발 중에는 GA 의 DebugView 에서 바로 확인할 수 있게 한다. (값이 false 여도 켜지므로 배포에서는 아예 뺀다)
    ...(IS_DEV ? { debug_mode: true } : {}),
  })
}

let lastPagePath: string | null = null

// 화면 방문. path 는 '/record' 같은 경로만 받는다.
export function trackPageView(path: string) {
  // 같은 화면을 연달아 두 번 세지 않는다. (개발 모드에서는 effect 가 두 번 실행된다)
  if (!GA_MEASUREMENT_ID || path === lastPagePath) return
  lastPagePath = path

  const pageLocation = window.location.origin + path
  gtag('set', { page_location: pageLocation })
  gtag('event', 'page_view', { page_location: pageLocation })
}

// 행동. 서버 저장에 성공했을 때만 부른다.
export function trackEvent(name: AnalyticsEvent) {
  if (!GA_MEASUREMENT_ID) return
  gtag('event', name)
}
