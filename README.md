# TILLY Frontend

인턴 경험 기록 서비스 **TILLY**의 웹 프론트엔드입니다. (React + TypeScript + Vite)

## 시작하기

```bash
npm install
cp .env.example .env.local   # 값 채우기 (아래 참고)
npm run dev                  # http://localhost:5173
```

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 (포트 5173, `/api`는 백엔드로 프록시) |
| `npm run build` | 타입 검사 + 배포용 빌드 |
| `npm run lint` | 코드 검사 (oxlint) |
| `npx prettier --write src` | 코드 포맷 |

## 환경변수 (`.env.local`)

| 이름 | 설명 |
| --- | --- |
| `VITE_API_BASE_URL` | 비워두면 같은 주소의 `/api` 로 요청 (개발 중 권장) |
| `VITE_PROXY_TARGET` | 개발 서버가 `/api`를 넘길 백엔드 주소 (기본 `http://localhost:8080`) |
| `VITE_GOOGLE_CLIENT_ID` | 구글 OAuth 클라이언트 ID (백엔드와 동일) |
| `VITE_GOOGLE_REDIRECT_URI` | 구글 콘솔에 등록한 Redirect URI (개발: `http://localhost:5173/auth/callback/google`) |
| `VITE_USE_MOCK` | `true` 면 가짜 서버로 동작(아래 "가짜 서버로 화면만 확인"). 개발 서버에서만 켜진다 |

## 로컬에서 백엔드와 함께 실행

1. 백엔드를 `local` 프로파일로 실행 (`http://localhost:8080`) — [UNIS-Tilly/Backend](https://github.com/UNIS-Tilly/Backend)의 `.env.example`, `docker-compose.yml` 참고 (MySQL·Redis 필요)
2. 이 프로젝트에서 `npm run dev`
3. 로그인은 **구글 로그인**만 가능하다. `.env.local`에 `VITE_GOOGLE_CLIENT_ID`를 설정해야 버튼이 활성화된다

## 가짜 서버로 화면만 확인 (mock 모드)

백엔드·구글 로그인 없이, 배포하지 않고 화면만 확인하고 싶을 때 쓴다.

1. `.env.local`에 `VITE_USE_MOCK=true` 추가
2. `npm run dev` → 로그인 없이 바로 홈이 뜬다 (콘솔에 `[MOCK]` 안내가 보인다)
3. 데이터는 메모리에만 있어서 새로고침하면 처음 상태(할 일 6개, 알림 3개)로 돌아간다
4. 주소 뒤에 `?level=4` 를 붙여 열면 성장 레벨을 그 값에서 시작한다. 기록을 완료하면 한 단계 오르므로 기록 완료 연출을 단계별로 볼 수 있다 (예: `http://localhost:5173/record?level=4` → 기록 완료 → 5단계 연출)

- 코드: `src/mocks/` (요청별 응답은 `mockRoutes.ts`). 홈·기록·알림·아카이브 달력·설정은 동작하고, 인사이트는 "아직 발행된 인사이트 없음"만 돌려준다. 없는 요청은 404 와 콘솔 경고로 알려 주니, 필요하면 `mockRoutes.ts`에 한 줄씩 추가한다
- 배포 빌드(`npm run build`)에는 들어가지 않는다 (개발 서버에서만 켜진다)

## 폴더 구조와 개발 계획

- 구조/규칙: [`CLAUDE.md`](./CLAUDE.md)
- 기술 선택 이유, 백엔드 연동 정리, 로드맵: [`docs/FRONTEND_PLAN.md`](./docs/FRONTEND_PLAN.md)
