import type { ReactNode } from 'react'
import { useLatestInsight } from '../hooks/useLatestInsight'

// 홈 왼쪽 칸, 캘린더 아래의 "이번 주 추천 행동" 카드 (시안 312×98).
// 가장 최근에 발행된 인사이트의 추천 행동을 보여 주기만 한다. 할 일로 추가하는 기능은 없다(백엔드 D-147).
export default function RecommendedActionCard() {
  return (
    <RecommendedActionFrame>
      <CardBody />
    </RecommendedActionFrame>
  )
}

// 카드 틀 + 제목. 온보딩 안내의 예시 화면에서도 쓴다.
export function RecommendedActionFrame({ children }: { children: ReactNode }) {
  return (
    <section className="w-[312px] rounded-m bg-white py-s pr-m pl-m">
      <h2 className="flex items-center gap-2xs text-body2 font-semibold text-primary-500">
        <LightBulbIcon />
        이번 주 추천 행동
      </h2>
      {/* 시안은 본문이 제목 줄보다 16px 더 안쪽에서 시작한다 */}
      <div className="mt-2xs pl-m">{children}</div>
    </section>
  )
}

// 제목 아래 내용: 추천 행동 / 불러오는 중 / 실패 / 발행본 없음. 시안에는 추천 행동이 있는 모습만 있다.
function CardBody() {
  const latest = useLatestInsight()

  if (latest.data) {
    // 시안에 1개만 보여서 첫 번째 것만 쓴다. (서버는 최대 2개를 준다. 2026-11-30 결정)
    const action = latest.data.actions[0]
    if (action) {
      // break-keep: 한글 단어 중간에서 줄이 끊기지 않게 한다
      return <p className="text-body3 break-keep text-black-500">{action.text}</p>
    }
    // 발행된 인사이트가 없는 상태(NOT_PUBLISHED, actions 빈 배열).
    // 시안이 없어 버튼 없이 안내 문구만 보여 준다. (2026-11-30 결정)
    return (
      <p className="text-body3 break-keep text-black-300">
        아직 분석된 내용이 없어요. 기록을 쌓고 인사이트 분석을 받아 보세요.
      </p>
    )
  }

  if (latest.isError) {
    return (
      <>
        <p className="text-body3 break-keep text-black-300">{latest.error.message}</p>
        <button
          type="button"
          onClick={() => void latest.refetch()}
          className="cursor-pointer text-body3 text-primary-600 underline"
        >
          다시 시도
        </button>
      </>
    )
  }

  return (
    <div
      className="h-[22px] w-full animate-pulse rounded-s bg-gray-200"
      aria-label="추천 행동을 불러오는 중"
    />
  )
}

// 전구 아이콘 (시안 akar-icons light-bulb, 18px, 선 1.5px). 시안 좌표 그대로라 viewBox 로 그 위치만 잘라 쓴다.
function LightBulbIcon() {
  return (
    <svg
      viewBox="304 482 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px] shrink-0"
      aria-hidden="true"
    >
      <path d="M311.5 498.5H314.5M310 493.25H316M307.75 488.75C307.75 487.358 308.303 486.022 309.288 485.038C310.272 484.053 311.608 483.5 313 483.5C314.392 483.5 315.728 484.053 316.712 485.038C317.697 486.022 318.25 487.358 318.25 488.75C318.251 489.595 318.046 490.428 317.654 491.177C317.262 491.926 316.695 492.569 316 493.05L315.594 494.975C315.54 495.33 315.361 495.653 315.088 495.887C314.816 496.121 314.47 496.25 314.111 496.25H311.889C311.53 496.25 311.184 496.121 310.912 495.887C310.64 495.653 310.46 495.33 310.407 494.975L310 493.059C309.305 492.576 308.737 491.931 308.345 491.181C307.954 490.431 307.749 489.596 307.75 488.75Z" />
    </svg>
  )
}
