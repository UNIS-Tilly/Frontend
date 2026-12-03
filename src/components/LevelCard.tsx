import type { ReactNode } from 'react'
import { useMe } from '../hooks/useMe'
import { LEVEL_STAGES, toStageNumber } from '../lib/levelStages'

// 홈 왼쪽 아래의 성장 단계 카드 (시안: docs/design/components/level-card.svg, 312×271).
// 레벨은 퇴근 완료한 날이 하루 늘 때마다 +1 되고 마지막 다음은 1로 돌아간다(서버가 계산).
export default function LevelCard() {
  const me = useMe()

  return (
    <LevelCardFrame>
      {me.data ? (
        <LevelContent level={me.data.level} nickname={me.data.nickname} />
      ) : me.isError ? (
        // 불러오기 실패 (시안에 없는 상태)
        <div className="relative flex flex-col items-center gap-xs px-l text-center">
          <p className="text-body3 text-black-300">{me.error.message}</p>
          <button
            type="button"
            onClick={() => void me.refetch()}
            className="cursor-pointer text-body3 text-primary-600 underline"
          >
            다시 시도
          </button>
        </div>
      ) : (
        // 불러오는 중 (시안에 없는 상태라 내용 자리만 흰 막대로 보여 준다)
        <div className="relative flex flex-col items-center gap-l" aria-label="레벨을 불러오는 중">
          <div className="h-[23px] w-[52px] animate-pulse rounded-full bg-white" />
          <div className="h-[66px] w-[104px] animate-pulse rounded-m bg-white" />
          <div className="h-5 w-[196px] animate-pulse rounded-s bg-white" />
        </div>
      )}
    </LevelCardFrame>
  )
}

// 카드 틀(바탕 + 장식). 내용은 위아래 가운데에 둔다(시안). 온보딩 안내의 예시 화면에서도 쓴다.
export function LevelCardFrame({ children }: { children: ReactNode }) {
  return (
    <section className="relative flex h-[271px] w-[312px] flex-col items-center justify-center overflow-hidden rounded-m bg-secondary-400">
      <CardDecoration />
      {children}
    </section>
  )
}

// 단계 배지 · 그림 · 이름 · 문구. 2026-12-03 시안에서 진행 막대가 빠졌다(사용자 확정).
export function LevelContent({ level, nickname = '' }: { level: number; nickname?: string }) {
  const stageNumber = toStageNumber(level)
  const stage = LEVEL_STAGES[stageNumber - 1]

  return (
    <>
      {/* relative: 장식(absolute) 위에 내용이 올라오게 한다 */}
      <span className="relative grid h-[23px] place-items-center rounded-full bg-white px-[10px] text-body3 text-black-300">
        {stageNumber}단계
      </span>

      <img src={stage.image} alt="" className={`relative mt-l ${stage.cardImageSize}`} />

      <p className="relative mt-[21px] text-h3 font-semibold text-black-500">{stage.name}</p>
      <p className="relative text-center text-body2 whitespace-pre-line text-black-300">
        {stage.description(nickname)}
      </p>
    </>
  )
}

// 카드 배경 장식(번진 빛 · 잎 4개 · 반짝이 3개). 시안 좌표를 그대로 옮겼다.
// 색은 className 의 디자인 토큰(fill-…)으로 칠한다.
function CardDecoration() {
  return (
    <svg
      viewBox="0 0 312 271"
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <defs>
        <filter id="level-card-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      <ellipse
        cx="156"
        cy="93"
        rx="100"
        ry="65"
        opacity="0.7"
        filter="url(#level-card-glow)"
        className="fill-secondary-500"
      />

      {/* 시안 원본 좌표가 (20, 20)만큼 밀려 있어서 되돌린다 */}
      <g transform="translate(-20 -20)">
        <g className="fill-secondary-500">
          <path d="M54.0833 86.6883C57.5347 79.2868 65.2868 76.4653 72.6883 79.9167C69.2369 87.3182 61.4849 90.1397 54.0833 86.6883Z" />
          <path d="M288.309 113.011C284.629 107.754 285.754 101.371 291.011 97.6907C294.691 102.947 293.566 109.33 288.309 113.011Z" />
          <path d="M57.6604 138.428C53.1919 134.678 52.6783 128.808 56.4279 124.34C60.8965 128.089 61.41 133.959 57.6604 138.428Z" />
          <path d="M256.287 57.1925C260.786 51.8302 267.83 51.2139 273.193 55.7135C268.693 61.0758 261.649 61.692 256.287 57.1925Z" />
        </g>
        <g className="fill-white">
          <path d="M86 50L87.4 54.6L92 56L87.4 57.4L86 62L84.6 57.4L80 56L84.6 54.6L86 50Z" />
          <path d="M260.5 138L261.55 141.45L265 142.5L261.55 143.55L260.5 147L259.45 143.55L256 142.5L259.45 141.45L260.5 138Z" />
          <path d="M45.5 104L46.3167 106.683L49 107.5L46.3167 108.317L45.5 111L44.6833 108.317L42 107.5L44.6833 106.683L45.5 104Z" />
        </g>
      </g>
    </svg>
  )
}
