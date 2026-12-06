// MOCK: 개발용 가짜 서버를 켠다. 브라우저의 fetch 를 바꿔치기해서 /api 요청을 실제 서버 대신 여기서 처리한다.
// apiFetch(src/api/client.ts)는 그대로 fetch 를 부르므로 화면·훅 코드는 바뀐 것을 알지 못한다.
// 켜는 법: .env.local 에 VITE_USE_MOCK=true 를 넣고 npm run dev. (배포 빌드에는 들어가지 않는다 — src/lib/env.ts)
import { createMockDb } from './mockData'
import { handleMockRequest } from './mockRoutes'

// 실제 서버처럼 응답이 살짝 늦게 오게 해서, 로딩 화면이 잠깐이라도 보이게 한다
const RESPONSE_DELAY_MS = 150

// 주소에 ?level=4 를 붙여 열면 성장 레벨을 그 값에서 시작한다. (기록 완료 연출을 단계별로 보려고)
// 기록을 완료하면 한 단계 오른다. 예) ?level=4 → 기록 완료 → 5단계 연출. 값이 없으면 1.
function readStartLevel(): number {
  const level = Number(new URLSearchParams(window.location.search).get('level'))
  return Number.isInteger(level) && level >= 1 && level <= 9 ? level : 1
}

export function installMockServer() {
  const db = createMockDb(readStartLevel())
  const realFetch = window.fetch.bind(window)

  window.fetch = async (input, init) => {
    const url = new URL(
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url,
      window.location.origin,
    )
    // /api 가 아닌 요청(예: 이미지, 개발 서버 파일)은 그대로 보낸다
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init)

    const method = (init?.method ?? 'GET').toUpperCase()
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined

    await new Promise((resolve) => setTimeout(resolve, RESPONSE_DELAY_MS))

    const result = handleMockRequest(db, method, url, body)
    if (!result) {
      // 기록 원문이 로그에 남지 않게 요청 본문은 찍지 않는다
      console.warn(`[MOCK] 가짜 서버에 없는 요청이에요: ${method} ${url.pathname}`)
      return new Response(
        JSON.stringify({
          success: false,
          errorCode: 'MOCK_NOT_IMPLEMENTED',
          message: `mock 서버에 없는 요청이에요: ${method} ${url.pathname}`,
          data: null,
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      )
    }
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  console.info(
    '[MOCK] 가짜 서버로 동작 중이에요. 실제 백엔드에는 요청하지 않고, 새로고침하면 데이터가 처음으로 돌아가요.',
  )
}
