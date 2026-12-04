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
// 기획이 준 화면: 바탕색 화면 가운데에 단계 그림 · 제목 · "벌써 N번이나 기록했어요." 가 약 3초 보였다 사라진다.
// 시안에 없어 Claude가 정한 것: 서서히 나타나고 사라짐, 그림이 살짝 커지며 나타남, 누르면 바로 닫힘.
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
      // pb: 시안(2-3 record-complete, 1440×900)에서 내용이 화면 가운데보다 조금 위에 있어서 그만큼 올린다
      className="fixed inset-0 z-50 grid animate-growth-screen cursor-pointer place-items-center bg-page pb-[39px] motion-reduce:animate-none"
    >
      <div className="flex flex-col items-center text-center">
        <img
          src={stage.image}
          alt=""
          className={`w-auto animate-growth-pop motion-reduce:animate-none ${stage.celebration.imageHeight}`}
        />
        <p className="mt-[28px] text-h1 font-bold text-black-500">
          {/* 레벨 카드와 같은 문구. 카드에서는 좁아서 두 줄로 나눈 문구(6단계)도 여기서는 한 줄로 보여 준다 */}
          {stage.description(me.data?.nickname ?? '').replace('\n', ' ')}
        </p>
        <p className="mt-xs text-h3 font-medium text-black-300">
          벌써 {recordCount}번이나 기록했어요.
        </p>
      </div>
    </div>
  )
}
