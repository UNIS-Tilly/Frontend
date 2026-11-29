import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { useRequestInsight } from '../hooks/useRequestInsight'
import { useWeeklyInsight } from '../hooks/useWeeklyInsight'
import { getTodayInSeoul } from '../lib/date'
import InsightNoticeModal from './InsightNoticeModal'

const DEFAULT_DESCRIPTION =
  '한 주 동안 남겨주신 기록을 바탕으로 경험의 강점, 개선점, 추천 행동을 제안해 드려요!'

// 지금 요청할 수 없는 이유별 팝업 문구
const NOTICES = {
  // 요청할 수 있는 때(금요일 기록 완료 후 ~ 일요일)가 아직 아님. 시안 4-1-1 문구 그대로
  tooEarly: {
    title: '이번주 기록을 분석 중이에요.',
    description: '이번 주 인사이트 리포트는 금요일에 도착해요.',
  },
  // 요청할 때는 됐지만 기록이 부족함. 시안 4-1-2 에서 제목만 "이번 주"로 바꿈 (2026-11-30 결정)
  notEnough: {
    title: '이번 주 리포트를 만들 수 없어요.',
    description: '주 3회 이상 기록해야 리포트가 발행돼요.',
  },
}

// 인사이트 홈 위쪽의 연두색 배너: 이번 주 분석 요청 / 분석 중 / 실패 / 발행 완료.
// 시안: docs/design/screens/4-insight/4-1-insight-home.svg (1084×136, 요청 전 모습만 있음)
export default function InsightBanner() {
  const navigate = useNavigate()
  const today = getTodayInSeoul()
  const week = useWeeklyInsight(today)
  const request = useRequestInsight()
  const [notice, setNotice] = useState<keyof typeof NOTICES | null>(null)

  const status = week.data?.status
  const generating = status === 'GENERATING' || request.isPending

  // 요청 실패 중 팝업으로 안내하는 것 외의 오류 문구
  const errorCode = request.error instanceof ApiError ? request.error.errorCode : null
  const popupErrors = ['INSIGHT_NOT_REQUESTABLE', 'INSUFFICIENT_RECORDS']
  const requestErrorMessage =
    request.error && !popupErrors.includes(errorCode ?? '') ? request.error.message : null

  function handleRequest() {
    const eligibility = week.data?.eligibility
    if (eligibility && !eligibility.requestable) return setNotice('tooEarly')
    if (eligibility && !eligibility.eligible) return setNotice('notEnough')

    request.mutate(today, {
      // 화면의 상태가 낡아서 서버가 거절한 경우에도 같은 팝업으로 알려 준다.
      onError: (error) => {
        if (!(error instanceof ApiError)) return
        if (error.errorCode === 'INSIGHT_NOT_REQUESTABLE') setNotice('tooEarly')
        if (error.errorCode === 'INSUFFICIENT_RECORDS') setNotice('notEnough')
      },
    })
  }

  let description = DEFAULT_DESCRIPTION
  if (generating) description = '기록을 분석하고 있어요. 잠시만 기다려 주세요.'
  else if (status === 'FAILED') description = '분석에 실패했어요. 다시 요청해 주세요.'
  if (requestErrorMessage) description = requestErrorMessage
  if (week.isError) description = week.error.message

  // 버튼: 상황마다 글자와 동작이 다르다.
  let button = { label: '분석 요청하기', onClick: handleRequest, disabled: !week.data }
  if (generating) button = { label: '분석 중…', onClick: handleRequest, disabled: true }
  else if (status === 'PUBLISHED') {
    const weekStart = week.data!.weekStart
    button = {
      label: '리포트 보기',
      onClick: () => navigate(`/insights?date=${weekStart}`),
      disabled: false,
    }
  } else if (week.isError) {
    button = { label: '다시 시도', onClick: () => void week.refetch(), disabled: false }
  }

  return (
    <section className="flex min-h-[136px] items-center justify-between gap-l rounded-m bg-secondary-400 px-xl py-m">
      <div>
        <span className="inline-block rounded-full bg-white px-xs text-body3 text-black-300">
          Weekly insight
        </span>
        <h2 className="mt-m text-h3 font-semibold text-black-500">
          이번 주의 기록을 인사이트로 만들어 볼까요?
        </h2>
        <p role="status" className="mt-xs text-body2 text-black-300">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={button.onClick}
        disabled={button.disabled}
        className="h-[42px] w-[161px] shrink-0 cursor-pointer rounded-full bg-primary-500 text-button font-semibold text-white disabled:cursor-default disabled:bg-gray-400"
      >
        {button.label}
      </button>

      {notice && <InsightNoticeModal {...NOTICES[notice]} onClose={() => setNotice(null)} />}
    </section>
  )
}
