import type { ReactNode } from 'react'
import { formatFullDate } from '../../lib/date'
import { AM_PM_OPTIONS, HOUR_OPTIONS, MINUTE_OPTIONS } from '../../lib/time'
import Calendar from '../Calendar'
import type { DropdownOption } from '../Dropdown'

export type OpenList = 'amPm' | 'hour' | 'minute' | null

type Props = {
  title: string
  titleFocused: boolean
  calendarDate: string | null // 값이 있으면 그 날짜의 달력이 열려 있다
  date: string | null
  amPm: boolean // true 면 "오전"을 고른 상태
  hour: boolean // "10시"
  minute: boolean // "30분"
  openList: OpenList
  scrolled: boolean // 열린 목록을 아래로 내린 상태
}

const ROW_HEIGHT = 46 // 목록 한 줄(42) + 간격(4)

// 온보딩 1번 장면의 "할 일 추가" 팝업 그림. 모양은 AddTaskModal 과 같지만, 값은 장면이 정해 준다.
// (진짜 팝업은 자기 상태를 스스로 갖고 서버에 저장해서, 애니메이션으로 조종할 수 없다)
export default function OnboardingTaskModal(props: Props) {
  const { title, titleFocused, calendarDate, date, openList, scrolled } = props

  return (
    // 영상처럼 뒤 화면을 어둡게 덮는다. 좌표는 1440×900 화면 기준 (카드 520×438, 가운데)
    <div className="absolute inset-0 z-40 bg-guide-dim/30">
      <div className="absolute top-[231px] left-[460px] h-[438px] w-[520px] rounded-l bg-white p-xl shadow-modal">
        <div className="flex h-8 items-center">
          <span className="text-[22px] leading-[1.4] font-semibold">할 일 추가</span>
        </div>

        <p className="mt-l text-body2">할 일</p>
        <Field focused={titleFocused} placeholder="할 일을 입력해 주세요." value={title} />

        <p className="mt-l text-body2">마감 기한 (선택)</p>
        <div className="relative">
          <Field
            focused={calendarDate !== null}
            placeholder="날짜 선택"
            value={date ? formatFullDate(date) : ''}
          />
          {calendarDate && (
            <div className="absolute top-full left-0 z-30 mt-xs">
              {/* key: 달이 바뀌면 달력을 새로 만들어 그 달을 보여 준다 */}
              <Calendar
                key={calendarDate.slice(0, 7)}
                variant="popup"
                selectedDate={calendarDate}
                onSelect={() => {}}
              />
            </div>
          )}
        </div>

        <div className="mt-m flex gap-m">
          <Select
            width="w-[128px]"
            placeholder="오전/오후"
            value={props.amPm ? '오전' : ''}
            open={openList === 'amPm'}
          >
            <Options options={AM_PM_OPTIONS} height={104} offset={0} />
          </Select>
          <Select
            width="w-[148px]"
            placeholder="시간"
            value={props.hour ? '10시' : ''}
            open={openList === 'hour'}
          >
            <Options options={HOUR_OPTIONS} height={242} offset={scrolled ? 5 : 0} />
          </Select>
          <Select
            width="w-[148px]"
            placeholder="분"
            value={props.minute ? '30분' : ''}
            open={openList === 'minute'}
          >
            <Options options={MINUTE_OPTIONS} height={242} offset={scrolled ? 3 : 0} />
          </Select>
        </div>

        <div className="mt-l flex justify-end gap-s">
          <span className="grid h-[42px] w-[134px] place-items-center rounded-m border border-gray-400 text-button font-semibold text-black-500">
            취소
          </span>
          <span
            className={`grid h-[42px] w-[135px] place-items-center rounded-m text-button font-semibold text-white ${
              title ? 'bg-primary-500' : 'bg-gray-400'
            }`}
          >
            추가하기
          </span>
        </div>
      </div>
    </div>
  )
}

// 한 줄 입력칸 모양
function Field({
  focused,
  placeholder,
  value,
}: {
  focused: boolean
  placeholder: string
  value: string
}) {
  return (
    <div
      className={`mt-xs flex h-12 items-center rounded-m border px-m text-body2 ${
        focused ? 'border-primary-500' : 'border-gray-400'
      } ${value ? 'text-black-500' : 'text-gray-500'}`}
    >
      {value || placeholder}
    </div>
  )
}

// 드롭다운 칸 모양. 열려 있으면 children(목록)을 아래에 보여 준다.
function Select({
  width,
  placeholder,
  value,
  open,
  children,
}: {
  width: string
  placeholder: string
  value: string
  open: boolean
  children: ReactNode
}) {
  return (
    <div className={`relative ${width}`}>
      <div
        className={`flex h-12 items-center justify-between rounded-m border bg-white px-m text-body2 ${
          open ? 'border-primary-500' : 'border-gray-400'
        } ${value ? 'text-black-500' : 'text-gray-500'}`}
      >
        {value || placeholder}
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          className="size-4 text-black-300"
        >
          <path d="M13.333 5.333L8 10.667L2.667 5.333" strokeLinecap="round" />
        </svg>
      </div>
      {open && children}
    </div>
  )
}

// 펼쳐진 목록. offset 줄만큼 위로 밀어 스크롤한 것처럼 보여 준다.
function Options({
  options,
  height,
  offset,
}: {
  options: DropdownOption[]
  height: number
  offset: number
}) {
  return (
    <div
      className="absolute top-full left-0 z-20 mt-xs w-full overflow-hidden rounded-m border border-gray-400 bg-white p-xs"
      style={{ height }}
    >
      <div
        className="flex flex-col gap-2xs transition-transform duration-300"
        style={{ transform: `translateY(-${offset * ROW_HEIGHT}px)` }}
      >
        {options.map((option) => (
          <span
            key={option.value}
            className="flex h-[42px] shrink-0 items-center rounded-s px-m text-body2 text-black-500"
          >
            {option.label}
          </span>
        ))}
      </div>
    </div>
  )
}
