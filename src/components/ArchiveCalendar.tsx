import { useState } from 'react'
import { useArchiveCalendar } from '../hooks/useArchiveCalendar'
import { parseDateString } from '../lib/date'
import Calendar from './Calendar'

type Props = {
  selectedDate: string
  onSelect: (date: string) => void
}

// 아카이브의 달력: 홈과 같은 달력에 "기록한 날짜" 표시와 범례를 더한 것.
// 시안: docs/design/screens/3-archive/3-1-archive-view.svg 왼쪽 (312×371)
export default function ArchiveCalendar({ selectedDate, onSelect }: Props) {
  // 지금 보고 있는 달. 화살표로 달을 넘기면 그 달의 기록한 날짜를 새로 받는다.
  const [view, setView] = useState<{ year: number; month: number }>(() =>
    parseDateString(selectedDate),
  )
  const month = useArchiveCalendar(view.year, view.month)
  const recordedDates = new Set(
    month.data?.days.filter((day) => day.hasRecord).map((day) => day.date),
  )

  return (
    <Calendar
      selectedDate={selectedDate}
      onSelect={onSelect}
      markedDates={recordedDates}
      onViewChange={setView}
      footer={
        <div className="mt-m pb-xs">
          <ul className="flex justify-center gap-l text-caption font-normal text-black-500">
            <Legend colorClass="bg-secondary-400" label="기록한 날짜" />
            <Legend colorClass="bg-primary-500" label="선택한 날짜" />
          </ul>
          {/* 불러오기 실패 (시안에 없는 상태) */}
          {month.isError && (
            <p role="alert" className="mt-xs text-center text-caption text-black-300">
              기록한 날짜를 불러오지 못했어요.
              <button
                type="button"
                onClick={() => void month.refetch()}
                className="ml-2xs cursor-pointer text-primary-600 underline"
              >
                다시 시도
              </button>
            </p>
          )}
        </div>
      }
    />
  )
}

function Legend({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <li className="flex items-center gap-xs">
      <span aria-hidden="true" className={`size-[11px] rounded-full ${colorClass}`} />
      {label}
    </li>
  )
}
