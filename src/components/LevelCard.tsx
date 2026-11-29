import type { ReactNode } from 'react'
import bigTreeImage from '../assets/level-big-tree.png'
import brewingImage from '../assets/level-brewing.png'
import coffeeImage from '../assets/level-coffee.png'
import dryingImage from '../assets/level-drying.png'
import fruitTreeImage from '../assets/level-fruit-tree.png'
import harvestImage from '../assets/level-harvest.png'
import soilImage from '../assets/level-soil.png'
import sproutImage from '../assets/level-sprout.png'
import youngTreeImage from '../assets/level-young-tree.png'
import { useMe } from '../hooks/useMe'

// 서버는 레벨 숫자(1~9)만 준다. 단계 이름과 그림은 시안(screens/1-home/level-stages.svg)대로 프론트가 붙인다.
// 그림 크기: 1·2단계는 레벨 카드 시안 값, 3~9단계는 시안에 없어 2단계와 같은 높이(66px)로 맞췄다.
const STAGES = [
  { name: '흙', image: soilImage, size: 'h-[59px] w-[104px]' },
  { name: '새싹', image: sproutImage, size: 'h-[66px] w-[74px]' },
  { name: '어린 나무', image: youngTreeImage, size: 'h-[66px]' },
  { name: '큰 나무', image: bigTreeImage, size: 'h-[66px]' },
  { name: '열매 맺기', image: fruitTreeImage, size: 'h-[66px]' },
  { name: '열매 수확', image: harvestImage, size: 'h-[66px]' },
  { name: '열매 말림', image: dryingImage, size: 'h-[66px]' },
  { name: '커피 내리기', image: brewingImage, size: 'h-[66px]' },
  { name: '커피 받기', image: coffeeImage, size: 'h-[66px]' },
]

// 홈 왼쪽 아래의 성장 단계 카드 (시안: docs/design/components/level-card.svg, 312×271).
// 레벨은 퇴근 완료한 날이 하루 늘 때마다 +1 되고 9 다음은 1로 돌아간다(서버가 계산).
export default function LevelCard() {
  const me = useMe()

  return (
    <LevelCardFrame>
      {me.data ? (
        <LevelContent level={me.data.level} />
      ) : me.isError ? (
        // 불러오기 실패 (시안에 없는 상태)
        <div className="relative flex flex-1 flex-col items-center justify-center gap-xs px-l pb-l text-center">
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

// 카드 틀(바탕 + 장식). 온보딩 안내의 예시 화면에서도 쓴다.
export function LevelCardFrame({ children }: { children: ReactNode }) {
  return (
    <section className="relative flex h-[271px] w-[312px] flex-col items-center overflow-hidden rounded-m bg-secondary-400 pt-[25px]">
      <CardDecoration />
      {children}
    </section>
  )
}

export function LevelContent({ level }: { level: number }) {
  // 서버 값은 1~9. 혹시 범위를 벗어나도 화면이 깨지지 않게 1단계 모양을 쓴다.
  const stage = STAGES[level - 1] ?? STAGES[0]

  return (
    <>
      {/* relative: 장식(absolute) 위에 내용이 올라오게 한다 */}
      <span className="relative grid h-[23px] place-items-center rounded-full bg-white px-[10px] text-body3 text-black-300">
        {level}단계
      </span>

      <img src={stage.image} alt="" className={`relative mt-l ${stage.size}`} />

      <p className="relative mt-[21px] text-h3 font-semibold text-black-500">{stage.name}</p>
      {/* 문구는 시안에 하나뿐이라 모든 단계에서 같다 */}
      <p className="relative text-body2 text-black-300">오늘의 경험을 하나씩 심어봐요!</p>

      {/* 진행 막대: 1~9단계 중 몇 단계까지 왔는지(level/9). 기획이 의미를 정하지 않아 프론트가 이렇게 정했다.
          (2026-11-30 결정) 시안: 바탕 196×8, 채움 높이 7 */}
      <div
        role="progressbar"
        aria-label="성장 단계"
        aria-valuemin={1}
        aria-valuemax={STAGES.length}
        aria-valuenow={level}
        className="relative mt-auto mb-[39px] flex h-2 w-[196px] items-center rounded-full bg-gray-100"
      >
        <div
          className="h-[7px] rounded-full bg-primary-500"
          style={{ width: `${(level / STAGES.length) * 100}%` }}
        />
      </div>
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
