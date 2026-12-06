import { useEffect } from 'react'
import { useMe } from '../hooks/useMe'
import { LEVEL_STAGES, toStageNumber } from '../lib/levelStages'

// 화면에 머무는 시간 (기획: 약 3초)
const DURATION_MS = 3000

type Props = {
  level: number // 기록 완료 응답의 새 레벨
  onClose: () => void
}

// 기록 완료 후 성장 단계가 오른 것을 보여 주는 전체 화면 연출.
// 기획이 준 화면: 화면 가운데에 단계 그림 · 제목 · "벌써 N번이나 기록했어요." 가 약 3초 보였다 사라진다.
// 2차 피드백(2026-12-06): 화면 전체가 바뀌니 어색하다는 의견으로, 기록 화면이 비치게 어둡게만 하고 그 위에 반짝이며 나타나게 했다.
// 시안에 없어 Claude가 정한 것: 서서히 나타나고 사라짐, 그림이 살짝 커지며 나타남, 빛 번짐과 별 위치·모양, 누르면 바로 닫힘.
// 연출이 없는 단계(1단계 흙)는 이 컴포넌트를 띄우지 않는다 — lib/levelStages 의 hasGrowthCelebration 으로 먼저 확인한다.
export default function GrowthCelebration({ level, onClose }: Props) {
  const me = useMe()
  const stage = LEVEL_STAGES[toStageNumber(level) - 1]

  useEffect(() => {
    const timer = setTimeout(onClose, DURATION_MS)
    return () => clearTimeout(timer)
  }, [onClose])

  if (!stage.celebration) return null

  // N번: 서버가 누적 완료 횟수를 주지 않아 레벨로 계산한다(레벨 1에서 시작해 완료할 때마다 +1).
  // 한 바퀴를 돌면 다시 작아진다. 백엔드에 누적 횟수 필드를 요청함(2026-12-03).
  const recordCount = level - 1

  return (
    <div
      role="status"
      onClick={onClose}
      // bg-black-500/85: 뒤의 기록 화면이 비치게 어둡게만 한다. 흰 글자가 읽히려면 꽤 어두워야 한다(50%는 흐릿하고 70%도 뒤 화면 글자가 겹쳐 보여서 85%로 올림, 2026-12-06 디자인 조언)
      // pb: 시안(2-3 record-complete, 1440×900)에서 내용이 화면 가운데보다 조금 위에 있어서 그만큼 올린다
      className="fixed inset-0 z-50 grid animate-growth-screen cursor-pointer place-items-center bg-black-500/85 pb-[39px] motion-reduce:animate-none"
    >
      <div className="flex flex-col items-center text-center">
        {/* relative: 빛 번짐과 별(absolute)을 그림 기준으로 놓는다 */}
        <div className="relative grid place-items-center">
          <div
            aria-hidden="true"
            className="absolute size-[300px] animate-growth-glow rounded-full bg-secondary-400 opacity-60 blur-3xl motion-reduce:animate-none"
          />
          {SPARKLES.map((sparkle) => (
            <Sparkle key={sparkle.x + ',' + sparkle.y} {...sparkle} />
          ))}
          <img
            src={stage.image}
            alt=""
            className={`relative w-auto animate-growth-pop motion-reduce:animate-none ${stage.celebration.imageHeight}`}
          />
        </div>
        <p className="mt-[28px] text-h1 font-bold text-white">
          {/* 레벨 카드와 같은 문구. 카드에서는 좁아서 두 줄로 나눈 문구(6단계)도 여기서는 한 줄로 보여 준다 */}
          {stage.description(me.data?.nickname ?? '').replace('\n', ' ')}
        </p>
        <p className="mt-xs text-h3 font-medium text-gray-300">
          벌써 {recordCount}번이나 기록했어요.
        </p>
      </div>
    </div>
  )
}

// 그림 주변에서 깜빡이는 별. x, y 는 그림 가운데에서 떨어진 거리(px), size 는 별 크기(px),
// delay 는 깜빡임을 시작하는 시간(초) — 제각각 다르게 해서 번갈아 반짝이게 한다.
const SPARKLES = [
  { x: -118, y: -68, size: 28, delay: 0.3 },
  { x: 112, y: -84, size: 20, delay: 0.7 },
  { x: -92, y: 52, size: 16, delay: 1.1 },
  { x: 126, y: 34, size: 24, delay: 0.5 },
  { x: 8, y: -112, size: 14, delay: 0.9 },
]

type SparkleProps = { x: number; y: number; size: number; delay: number }

// 꼭짓점 4개 별(옆이 오목하게 휘어 반짝이는 모양). 레벨 카드 배경의 반짝이(LevelCard)와 같은 계열이다.
function Sparkle({ x, y, size, delay }: SparkleProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      // 별 가운데가 (x, y) 에 오도록 절반만큼 되돌린다. 깜빡임 시작 시간(animationDelay)은 별마다 다르다
      style={{
        left: `calc(50% + ${x - size / 2}px)`,
        top: `calc(50% + ${y - size / 2}px)`,
        width: size,
        height: size,
        animationDelay: `${delay}s`,
      }}
      className="absolute animate-growth-twinkle fill-white motion-reduce:animate-none"
    >
      <path d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z" />
    </svg>
  )
}
