// 환경변수를 한곳에서 읽는다. 다른 파일에서는 import.meta.env 를 직접 쓰지 않고 여기서 가져다 쓴다.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
export const GOOGLE_REDIRECT_URI =
  import.meta.env.VITE_GOOGLE_REDIRECT_URI ?? `${window.location.origin}/auth/callback/google`
// Google Analytics 측정 ID (G-로 시작). 비어 있으면 통계를 보내지 않는다.
export const GA_MEASUREMENT_ID: string = import.meta.env.VITE_GA_MEASUREMENT_ID ?? ''
// 개발 서버(npm run dev)로 실행 중인지
export const IS_DEV: boolean = import.meta.env.DEV
// MOCK: 개발 서버에서 VITE_USE_MOCK=true 일 때만 켜지는 가짜 서버 스위치 (src/mocks).
// import.meta.env.DEV 와 같이 검사해서, 배포 빌드에서는 항상 false 가 되고 가짜 서버 코드가 번들에 들어가지 않는다.
export const USE_MOCK: boolean = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true'
