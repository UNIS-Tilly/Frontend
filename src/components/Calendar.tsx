import { useState, type ReactNode } from 'react'
import { getTodayInSeoul, parseDateString, toDateString } from '../lib/date'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

type Props = {
  // 선택된 날짜 'YYYY-MM-DD'. 선택 상태는 부모가 들고 있고, 여기서는 보여주기만 한다.
  // null 이면 선택된 날짜 없이 이번 달을 보여 준다. (할 일 추가 모달에서 마감 날짜를 아직 안 골랐을 때)
  selectedDate: string | null
  onSelect: (dateString: string) => void
  // 'card' = 홈 왼쪽 캘린더 카드, 'popup' = 할 일 추가 모달의 날짜 선택 달력(시안 date-picker.svg: 테두리 + 그림자)
  variant?: 'card' | 'popup'
  // 아래 셋은 아카이브용: 연두색으로 표시할 날짜, 보고 있는 달이 바뀔 때 알림, 달력 아래에 붙일 내용(범례)
  markedDates?: Set<string>
  onViewChange?: (view: { year: number; month: number }) => void
  footer?: ReactNode
}

// 월 캘린더. 시안(P-01)대로 일요일부터 시작하고, 화살표로 한 달씩 이동한다.
export default function Calendar({
  selectedDate,
  onSelect,
  variant = 'card',
  markedDates,
  onViewChange,
  footer,
}: Props) {
  const selected = parseDateString(selectedDate ?? getTodayInSeoul())

  // "지금 보고 있는 달"은 선택한 날짜와 별개다. 달을 넘겨 봐도 선택한 날짜는 그대로 유지된다.
  const [view, setView] = useState({ year: selected.year, month: selected.month })

  const changeView = (next: { year: number; month: number }) => {
    setView(next)
    onViewChange?.(next)
  }

  const moveMonth = (amount: number) => {
    // new Date(2026, 12, 1) 처럼 범위를 넘긴 달은 JS 가 알아서 다음 해 1월로 바꿔 준다.
    const moved = new Date(view.year, view.month - 1 + amount, 1)
    changeView({ year: moved.getFullYear(), month: moved.getMonth() + 1 })
  }

  // 날짜 칸을 눌렀을 때. 다른 달 날짜(연한 글씨, 예: 12월 달력의 11월 30일)면 그 달로 넘어가면서 선택한다.
  // (2026-12-04 디자인 피드백. 예전에는 다른 달 날짜를 누를 수 없었다)
  const selectDate = (dateString: string, inCurrentMonth: boolean) => {
    if (!inCurrentMonth) {
      const { year, month } = parseDateString(dateString)
      changeView({ year, month })
    }
    onSelect(dateString)
  }

  // 달력 칸 만들기: 1일이 무슨 요일인지에 맞춰 앞뒤를 이전·다음 달 날짜로 채운다. (5줄 또는 6줄)
  const firstWeekday = new Date(view.year, view.month - 1, 1).getDay() // 0=일요일
  const daysInMonth = new Date(view.year, view.month, 0).getDate()
  const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7)

  const cells = Array.from({ length: weekCount * 7 }, (_, index) => {
    // 1일에서 (firstWeekday - index)일 만큼 거슬러 올라가면 그 칸의 실제 날짜가 된다.
    const date = new Date(view.year, view.month - 1, 1 - firstWeekday + index)
    return {
      dateString: toDateString(date.getFullYear(), date.getMonth() + 1, date.getDate()),
      day: date.getDate(),
      inCurrentMonth: date.getMonth() + 1 === view.month,
    }
  })

  // 이번 달 칸이면서 표시 대상인지 (다른 달의 흐린 칸에는 표시하지 않는다)
  const isMarked = (index: number) =>
    cells[index].inCurrentMonth && (markedDates?.has(cells[index].dateString) ?? false)

  // 연두색 표시의 모양. 같은 주에서 이어지는 날짜는 하나의 띠로 잇는다. (시안 components/calendar-day.svg)
  const markShape = (index: number) => {
    const joinsLeft = index % 7 > 0 && isMarked(index - 1)
    const joinsRight = index % 7 < 6 && isMarked(index + 1)
    if (joinsLeft && joinsRight) return 'w-full'
    if (joinsRight) return 'w-full rounded-l-full'
    if (joinsLeft) return 'w-full rounded-r-full'
    return 'w-6 rounded-full'
  }

  return (
    <section
      className={`rounded-m bg-white px-m py-l ${
        variant === 'popup' ? 'w-[314px] border border-gray-300 shadow-date-picker' : 'w-[312px]'
      }`}
    >
      <div className="flex items-center justify-between px-s">
        <button
          type="button"
          onClick={() => moveMonth(-1)}
          aria-label="이전 달"
          className="grid size-6 cursor-pointer place-items-center text-black-300"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
            <path
              d="M14.333 16.667L9.667 12L14.333 7.333"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <h2 className="text-body1 font-semibold">
          {view.year}년 {view.month}월
        </h2>

        <button
          type="button"
          onClick={() => moveMonth(1)}
          aria-label="다음 달"
          className="grid size-6 cursor-pointer place-items-center text-black-300"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
            <path
              d="M9.667 7.333L14.333 12L9.667 16.667"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="mt-l grid grid-cols-7 text-center text-caption font-normal text-black-300">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>

      <div className="mt-xs grid grid-cols-7">
        {cells.map(({ dateString, day, inCurrentMonth }, index) => {
          const isSelected = dateString === selectedDate
          return (
            <button
              key={dateString}
              type="button"
              onClick={() => selectDate(dateString, inCurrentMonth)}
              aria-label={`${Number(dateString.slice(5, 7))}월 ${day}일${
                isMarked(index) ? ', 기록한 날' : ''
              }`}
              aria-current={isSelected ? 'date' : undefined}
              className="relative grid h-10 cursor-pointer place-items-center"
            >
              {isMarked(index) && (
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 left-1/2 h-6 -translate-x-1/2 -translate-y-1/2 bg-secondary-400 ${markShape(index)}`}
                />
              )}
              <span
                // relative: 연두색 표시(absolute) 위에 숫자가 올라오게 한다
                className={`relative grid size-6 place-items-center rounded-full text-body3 ${
                  isSelected
                    ? 'bg-primary-500 text-white'
                    : inCurrentMonth
                      ? 'text-black-500'
                      : 'text-gray-400'
                }`}
              >
                {day}
              </span>
            </button>
          )
        })}
      </div>
      {footer}
    </section>
  )
}
