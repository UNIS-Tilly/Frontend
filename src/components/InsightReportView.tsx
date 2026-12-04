import { Link } from 'react-router'
import { useWeeklyInsight } from '../hooks/useWeeklyInsight'
import { addDays, formatWeekRange, getTodayInSeoul } from '../lib/date'
import type { InsightStatus, WeeklyInsight } from '../types/insight'
import DailyAchievementChart from './DailyAchievementChart'
import InsightFindings from './InsightFindings'
import WeeklyFlowChart from './WeeklyFlowChart'

// 발행된 리포트가 없을 때 상태별 문구 (시안에 없는 상태라 임시)
const EMPTY_MESSAGES: Record<Exclude<InsightStatus, 'PUBLISHED'>, string> = {
  NOT_PUBLISHED: '이 주에는 발행된 리포트가 없어요.',
  GENERATING: '기록을 분석하고 있어요. 잠시만 기다려 주세요.',
  FAILED: '분석에 실패했어요. 인사이트 목록 화면에서 다시 요청해 주세요.',
}

type Props = {
  date: string // 보려는 주에 속한 아무 날짜
  onChangeDate: (date: string) => void
}

// 주간 리포트 화면. 시안: docs/design/screens/4-insight/4-2-insight-report.svg
export default function InsightReportView({ date, onChangeDate }: Props) {
  const week = useWeeklyInsight(date)
  const data = week.data
  // 다음 주가 아직 오지 않았으면 › 를 막는다.
  const hasNextWeek = data !== undefined && data.weekEnd < getTodayInSeoul()

  return (
    // 여백은 시안(1440px, 2026-12-03 시작 위치 통일) 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80
    // 창이 1180px 보다 좁으면(max-compact:) 오른쪽 여백도 왼쪽과 같은 32로 줄인다.
    <div className="flex flex-col pt-xl pr-5xl max-compact:pr-xl pb-5xl pl-xl">
      <div className="mx-auto flex w-[454px] items-center justify-between">
        <WeekButton
          label="이전 주"
          path="M14.667 17.333L9.333 12L14.667 6.667"
          onClick={() => onChangeDate(addDays(date, -7))}
        />
        <h2 className="text-h2 font-semibold text-black-500">
          {data && `${formatWeekRange(data.weekStart, data.weekEnd)} (${data.weekLabel})`}
        </h2>
        <WeekButton
          label="다음 주"
          path="M9.333 6.667L14.667 12L9.333 17.333"
          onClick={() => onChangeDate(addDays(date, 7))}
          disabled={!hasNextWeek}
        />
      </div>

      {data ? (
        <ReportBody week={data} />
      ) : week.isError ? (
        <div className="flex flex-col items-center gap-m py-5xl text-center">
          <p className="text-body2 text-black-300">{week.error.message}</p>
          <button
            type="button"
            onClick={() => void week.refetch()}
            className="cursor-pointer rounded-full bg-primary-500 px-l py-xs text-button font-semibold text-white"
          >
            다시 시도
          </button>
        </div>
      ) : (
        <div className="mt-2xl flex flex-col gap-l" aria-label="리포트를 불러오는 중">
          <div className="h-[356px] animate-pulse rounded-m bg-gray-200" />
          <div className="h-[306px] animate-pulse rounded-m bg-gray-200" />
        </div>
      )}
    </div>
  )
}

function ReportBody({ week }: { week: WeeklyInsight }) {
  const { report, status } = week

  if (status !== 'PUBLISHED' || !report) {
    return (
      <div className="flex flex-col items-center gap-m py-5xl text-center">
        <p role="status" className="text-body1 text-black-300">
          {/* 발행인데 내용이 없는 경우는 없어야 하지만, 오면 "없음"으로 안내한다 */}
          {EMPTY_MESSAGES[status === 'PUBLISHED' ? 'NOT_PUBLISHED' : status]}
        </p>
        <Link to="/insights" className="text-body2 text-primary-600 underline">
          인사이트 목록으로
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="mt-[34px] text-center">
        <p className="text-h3 font-semibold text-black-500">{report.title}</p>
        <p className="mt-[6px] text-body2 text-black-300">{report.subtitle}</p>
      </div>

      {/* 창이 1180px 보다 좁으면 그래프 두 개를 위아래로 쌓는다(나란히 두면 주별 그래프 글자가 겹친다) */}
      <div className="mt-[38px] grid grid-cols-2 gap-m max-compact:grid-cols-1">
        <DailyAchievementChart achievement={report.weeklyAchievement} />
        <WeeklyFlowChart weeks={report.weeklyFlow} weekStart={week.weekStart} />
      </div>

      <div className="mt-l flex flex-col gap-l">
        <InsightFindings report={report} />
      </div>
    </>
  )
}

// ‹ › 한 주씩 이동 버튼
function WeekButton({
  label,
  path,
  onClick,
  disabled = false,
}: {
  label: string
  path: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-6 cursor-pointer place-items-center text-black-300 disabled:cursor-default disabled:text-gray-400"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
