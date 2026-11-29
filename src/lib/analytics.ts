import { GA_MEASUREMENT_ID, IS_DEV } from './env'

// Google Analytics(GA4) 연결. 측정 ID(VITE_GA_MEASUREMENT_ID)가 비어 있으면 아무것도 하지 않는다.
//
// 개인정보 규칙: 이메일·닉네임·할 일 제목·메모·회고 같은 내용은 절대 보내지 않는다.
//
// 구글 태그(gtag.js)는 우리가 시키지 않아도 첫 방문·스크롤 같은 기록을 스스로 보내고, 거기에는 실제 주소 전체가 담긴다.
// 주소를 바꿔 주는 설정(send_page_view: false, set page_location)은 반영되지 않는 것을 확인했다. (2026-11-30)
// 그래서:
//  - 구글 로그인에서 돌아온 주소(일회용 로그인 code 가 붙어 있다)에서는 태그를 아예 불러오지 않는다.
//    다음 화면으로 넘어가 주소가 깨끗해진 뒤에 불러온다. 그 전의 이벤트는 dataLayer 에 쌓였다가 함께 나간다.
//  - 앞으로 주소(?뒤)에 개인정보나 비밀값을 넣으면 안 된다. 지금 있는 것은 날짜(?date=)뿐이다.
//  - 우리가 직접 보내는 방문·이벤트에는 `?` 뒤를 뺀 경로만 담는다.
//
// GA 관리 화면에서 꺼 두어야 하는 것 (2026-11-30 끔)
//  - 향상된 측정의 "브라우저 방문 기록 이벤트를 기반으로 하는 페이지 변경" (켜면 방문이 두 번 세진다)
//  - Google 태그의 "사용자 제공 데이터 기능 허용" (화면의 이메일 등을 수집하는 기능)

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

// 앱이 시작할 때 한 번 부른다. (main.tsx) 여기서는 보낼 목록만 준비하고, 태그는 아직 불러오지 않는다.
export function initAnalytics() {
  if (!GA_MEASUREMENT_ID) return

  window.dataLayer = window.dataLayer ?? []
  gtag('js', new Date())
  gtag('config', GA_MEASUREMENT_ID) // 태그가 불러와지면 그 화면의 방문을 스스로 보낸다
}

let tagLoaded = false

function loadTag() {
  // 로그인 콜백은 usePageViews 가 이미 걸러 주지만, 실수로 불려도 code 가 나가지 않게 한 번 더 막는다.
  if (window.location.pathname.startsWith('/auth/')) return

  tagLoaded = true
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.append(script)
}

let currentPath: string | null = null

// 직접 보내는 방문·이벤트에 붙이는 값
function eventParams(path: string) {
  return {
    page_location: window.location.origin + path,
    // 개발 중에는 GA 의 DebugView 에서 확인할 수 있게 한다. 설정(config)에 넣으면 반영되지 않아 이벤트마다 붙인다.
    // 값이 false 여도 켜지므로 배포에서는 아예 뺀다.
    ...(IS_DEV ? { debug_mode: true } : {}),
  }
}

// 화면 방문. path 는 '/record' 같은 경로만 받는다.
export function trackPageView(path: string) {
  // 같은 화면을 연달아 두 번 세지 않는다. (개발 모드에서는 effect 가 두 번 실행된다)
  if (!GA_MEASUREMENT_ID || path === currentPath) return
  currentPath = path

  // 첫 화면: 태그를 불러오면 태그가 이 방문을 스스로 보낸다. 우리가 또 보내면 두 번 세진다.
  if (!tagLoaded) loadTag()
  else gtag('event', 'page_view', eventParams(path))
}

// 행동. 서버 저장에 성공했을 때만 부른다.
export function trackEvent(name: AnalyticsEvent) {
  if (!GA_MEASUREMENT_ID) return
  gtag('event', name, eventParams(currentPath ?? window.location.pathname))
}
