import { useId } from 'react'
import coffeeImage from '../../assets/onboarding-growth-coffee.png'
import soilImage from '../../assets/onboarding-growth-soil.png'
import sproutImage from '../../assets/onboarding-growth-sprout.png'
import treeImage from '../../assets/onboarding-growth-tree.png'

// 온보딩 마지막(6번) 장면: 흙 → 새싹 → 나무 → 커피로 자라는 성장 그림.
// 시안: 디자이너가 준 "Task row.svg"(599×345, 2026-12-03).
// 예전에는 이 그림을 PNG 한 장으로 넣어서 화면에서 키우면 흐려졌다.
// 그래서 배경·점선·원·글자는 코드(SVG)로 다시 그리고, 그림 4개만 고해상도 PNG로 넣는다.
// SVG 는 viewBox 기준으로 늘었다 줄었다 하므로 아래 좌표·글자 크기는 모두 시안의 px 값 그대로다.

// 단계 원 4개. x 는 원의 가운데, image 는 원 위에 올리는 그림의 자리(시안 값)
const STAGES = [
  { label: '흙', x: 106, image: { href: soilImage, x: 73, y: 129, width: 66, height: 38 } },
  { label: '새싹', x: 235, image: { href: sproutImage, x: 188, y: 96, width: 93, height: 82 } },
  { label: '나무', x: 364, image: { href: treeImage, x: 331, y: 109, width: 68, height: 77 } },
  { label: '커피', x: 493, image: { href: coffeeImage, x: 456, y: 104, width: 73, height: 78 } },
]
const CIRCLE_Y = 148
const CIRCLE_RADIUS = 44

export default function OnboardingGrowthScene() {
  // 그림자 필터의 id. 페이지 안에서 겹치지 않게 React 가 만들어 준다
  const shadowId = useId()

  return (
    <svg
      viewBox="0 0 599 345"
      role="img"
      aria-label="흙에서 새싹, 나무, 커피로 자라는 성장 단계. 기록이 쌓일수록 자라요"
      className="w-full"
    >
      <defs>
        {/* 원 아래 그림자 (시안: 아래로 6, 흐림 7, 검정 10%) */}
        <filter id={shadowId} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#000" floodOpacity="0.1" />
        </filter>
      </defs>

      <rect width="599" height="345" rx="10" className="fill-secondary-300" />

      {/* 원과 원을 잇는 점선: 길이 2짜리 선을 13.8 간격으로 찍고, 끝을 둥글게 해서 점처럼 보이게 한다 */}
      <line
        x1={STAGES[0].x}
        y1={CIRCLE_Y}
        x2={STAGES[STAGES.length - 1].x}
        y2={CIRCLE_Y}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1.975 11.8465"
        strokeDashoffset="0.9875"
        opacity="0.6"
        className="stroke-black-300"
      />

      {STAGES.map((stage, index) => {
        const isLast = index === STAGES.length - 1
        return (
          <g key={stage.label}>
            {/* 마지막(커피)만 파란 원: 지금 도달할 목표를 강조 */}
            <circle
              cx={stage.x}
              cy={CIRCLE_Y}
              r={CIRCLE_RADIUS}
              filter={`url(#${shadowId})`}
              className={isLast ? 'fill-primary-500' : 'fill-white'}
            />
            <image {...stage.image} preserveAspectRatio="none" />
            {/* 글자는 가운데 정렬. y 는 글자 바닥선 위치(시안 값) */}
            <text
              x={stage.x}
              y="216.32"
              textAnchor="middle"
              fontSize="15"
              fontWeight="600"
              className="fill-black-500"
            >
              {stage.label}
            </text>
          </g>
        )
      })}

      <text
        x="299.5"
        y="267.43"
        textAnchor="middle"
        fontSize="14"
        fontWeight="500"
        className="fill-black-300"
      >
        기록이 쌓일수록 자라요
      </text>
    </svg>
  )
}
