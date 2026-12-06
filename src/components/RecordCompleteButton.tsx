import { useMe } from '../hooks/useMe'
import { useSeoulTime } from '../hooks/useSeoulTime'
import { getTodayInSeoul } from '../lib/date'
import { subtractMinutes } from '../lib/time'

// 퇴근 시간 몇 분 전부터 오늘 기록을 완료할 수 있는지
const OPEN_BEFORE_MINUTES = 30

type Props = {
  date: string
  completed: boolean // 이미 완료한 날
  locked: boolean
  pending: boolean // 완료 요청을 보내는 중
  errorMessage: string | null
  onComplete: () => void
}

// "기록 완료하기" 버튼. 시안: docs/design/components/button-record-complete.svg
//  - 완료한 날: 연한 파랑 "기록 완료됨" (누를 수 없음)
//  - 아직 완료할 수 없음: 회색 + 아래에 이유
// 완료 가능 시점(2026-11-30 결정, 서버는 제한이 없고 프론트에서만 막는다):
//  지난 날짜는 언제든 / 오늘은 퇴근 30분 전부터(퇴근 시간이 없으면 언제든) / 미래 날짜는 불가
export default function RecordCompleteButton({
  date,
  completed,
  locked,
  pending,
  errorMessage,
  onComplete,
}: Props) {
  const me = useMe()
  const now = useSeoulTime()
  const today = getTodayInSeoul()

  const workEndTime = me.data?.workEndTime
  const openTime = workEndTime ? subtractMinutes(workEndTime, OPEN_BEFORE_MINUTES) : null

  // 완료할 수 없는 이유 (없으면 null)
  let blockedReason: string | null = null
  if (date > today) blockedReason = '아직 오지 않은 날짜는 완료할 수 없어요.'
  else if (date === today && openTime && now < openTime) {
    blockedReason = `${openTime}부터 기록을 완료할 수 있어요.`
  }
  // 오늘인데 퇴근 시간을 아직 불러오는 중이면 잠시 막는다. (불러오기에 실패하면 막지 않는다)
  const waitingForWorkEndTime = date === today && me.isPending

  const disabled = completed || locked || pending || waitingForWorkEndTime || blockedReason !== null

  return (
    <div className="mt-xl">
      <button
        type="button"
        onClick={onComplete}
        disabled={disabled}
        className={`h-[42px] w-full rounded-m text-button font-semibold ${
          completed
            ? 'bg-primary-100 text-primary-600' // 2차 피드백(2026-12-06): 연한 파랑 배경을 Primary 200 → Primary 100 으로
            : 'cursor-pointer bg-primary-500 text-white active:bg-primary-600 disabled:cursor-default disabled:bg-gray-400'
        }`}
      >
        {completed ? '기록 완료됨' : pending ? '완료하는 중…' : '기록 완료하기'}
      </button>

      {!completed && !locked && blockedReason && (
        <p className="mt-xs text-center text-body3 text-black-300">{blockedReason}</p>
      )}
      {errorMessage && (
        <p role="alert" className="mt-xs text-center text-body3 text-red-500">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
