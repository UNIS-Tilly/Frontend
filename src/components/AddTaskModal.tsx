import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useCloseOnOutside } from '../hooks/useCloseOnOutside'
import { useCreateTask } from '../hooks/useCreateTask'
import { useDragPosition } from '../hooks/useDragPosition'
import { useUpdateTask } from '../hooks/useUpdateTask'
import { formatFullDate, getDatePart } from '../lib/date'
import {
  AM_PM_OPTIONS,
  HOUR_OPTIONS,
  MINUTE_OPTIONS,
  parseTimeString,
  toTimeString,
} from '../lib/time'
import type { Task } from '../types/task'
import AutoGrowTextarea from './AutoGrowTextarea'
import Calendar from './Calendar'
import Dropdown from './Dropdown'

type Props = {
  // 할 일을 넣을 날짜(배정일). 홈에서 보고 있는 날짜가 그대로 들어간다. (2026-11-24 결정)
  assignedDate: string
  // 넘기면 "수정"이다. 그 할 일의 내용을 칸에 채워서 열고, 저장하면 그 할 일을 고친다.
  task?: Task
  onClose: () => void
}

const TITLE_MAX_LENGTH = 50 // 백엔드 규칙: 앞뒤 공백 제거 후 1~50자 (2026-12-07 20자 → 50자로 변경)

// 할 일 추가 모달. ⋮ 메뉴의 "수정"도 같은 모달을 쓰고, 제목·버튼 문구만 "할 일 수정"·"수정하기"로 바뀐다. (2026-11-30 결정)
// 시안: docs/design/screens/1-home/1-3 ~ 1-6 (카드 520×438)
// 위치: 화면 가운데가 기본이지만, 분 선택 목록(아래로 336px)까지 화면에 들어가도록 필요하면 위로 올린다.
// 제목 줄을 잡고 끌어서 옮길 수 있다. (2026-12-04 디자인 피드백)
export default function AddTaskModal({ assignedDate, task, onClose }: Props) {
  // useState 의 처음 값은 모달이 열릴 때 한 번만 쓰인다. 수정이면 기존 값, 추가면 빈 칸에서 시작한다.
  const initialTime = task?.dueDate ? parseTimeString(task.dueDate.slice(11, 16)) : null
  const [title, setTitle] = useState(task?.title ?? '')
  const [dueDay, setDueDay] = useState<string | null>(
    task?.dueDate ? getDatePart(task.dueDate) : null,
  ) // 마감 날짜 'YYYY-MM-DD'
  const [amPm, setAmPm] = useState<string | null>(initialTime?.amPm ?? null)
  const [hour, setHour] = useState<string | null>(initialTime?.hour ?? null)
  const [minute, setMinute] = useState<string | null>(initialTime?.minute ?? null)

  // 화면은 5분 단위만 고를 수 있지만, 서버에는 다른 분(예: 33분)이 저장돼 있을 수 있어 그 값은 목록에 더해 보여 준다.
  const minuteOptions =
    !initialTime || MINUTE_OPTIONS.some((option) => option.value === initialTime.minute)
      ? MINUTE_OPTIONS
      : [...MINUTE_OPTIONS, { value: initialTime.minute, label: `${initialTime.minute}분` }].sort(
          (a, b) => Number(a.value) - Number(b.value),
        )

  const formRef = useRef<HTMLFormElement>(null)
  const drag = useDragPosition(formRef)

  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const saving = task ? updateTask : createTask // 지금 쓰는 요청의 진행 중·실패 상태

  // 마감 기한은 선택이다. 다만 서버는 시간까지 있어야 받으므로(날짜만 보내면 400),
  // 날짜·오전/오후·시·분 네 칸을 "모두 비우거나, 모두 채워야" 추가할 수 있다.
  const deadlineFields = [dueDay, amPm, hour, minute]
  const deadlineEmpty = deadlineFields.every((field) => field === null)
  const deadlineComplete = deadlineFields.every((field) => field !== null)

  // 디자이너 전언: 할 일을 입력하기 전에는 버튼이 회색으로 막혀 있어야 한다.
  const canSubmit =
    title.trim().length > 0 && (deadlineEmpty || deadlineComplete) && !saving.isPending

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // 폼 기본 동작(페이지 새로고침)을 막는다
    if (!canSubmit) return

    const dueDate =
      dueDay && amPm && hour && minute ? `${dueDay}T${toTimeString(amPm, hour, minute)}` : undefined

    if (task) {
      // 수정: 배정일은 바꾸지 않는다. dueDate 가 undefined 면 요청에서 빠져 서버 값이 유지된다.
      updateTask.mutate(
        { taskId: task.id, request: { title: title.trim(), dueDate } },
        { onSuccess: onClose },
      )
    } else {
      createTask.mutate(
        { title: title.trim(), date: assignedDate, dueDate },
        { onSuccess: onClose },
      )
    }
  }

  // 제목은 한 줄짜리 값이라 Enter 는 줄바꿈 대신 "추가하기"로 쓴다. (칸에서 줄이 바뀌어 보이는 건 길어서 자동으로 꺾인 것뿐)
  // isComposing: 한글을 조합하는 중의 Enter(글자 확정)는 제출로 보지 않는다.
  function handleTitleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      formRef.current?.requestSubmit()
    }
  }

  return (
    // 화면 전체를 덮는 층: 모달이 떠 있는 동안 뒤쪽 화면을 누르지 못하게 하고,
    // 뒤 화면을 어둡게(Black 500 50%) 한다. 디자이너 예시 시안(2026-12-03): 모달은 어둡게, 팝오버는 안 어둡게
    <div className="fixed inset-0 z-50 bg-black-500/50">
      <form
        ref={formRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-task-title"
        onSubmit={handleSubmit}
        style={{
          // 위 끝 = 화면 가운데 자리(모달 높이 438)와 "화면 높이 - 724"(분 목록 끝 684 + 아래 여백 40) 중 더 위쪽.
          // 단, 화면 위에서 24px 보다 더 올라가지는 않는다.
          top: 'clamp(24px, calc(100vh - 724px), calc((100vh - 438px) / 2))',
          // 가로 가운데 정렬(-50%) + 끌어서 옮긴 만큼
          transform: `translate(calc(-50% + ${drag.offset.x}px), ${drag.offset.y}px)`,
        }}
        className="absolute left-1/2 w-[520px] rounded-l bg-white p-xl shadow-modal"
      >
        {/* 제목 줄: 잡고 끌면 모달이 움직인다(손잡이). touch-none: 터치로 끌 때 화면이 같이 스크롤되지 않게 */}
        <div
          {...drag.handleProps}
          className="flex h-8 cursor-move touch-none items-center justify-between select-none"
        >
          {/* 시안 값: 22px SemiBold (디자인 시스템 글자 크기에 22px 는 없다) */}
          <h2 id="add-task-title" className="text-[22px] leading-[1.4] font-semibold">
            {task ? '할 일 수정' : '할 일 추가'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="mr-2xs grid size-6 cursor-pointer place-items-center text-black-300"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
              <path d="M6 6L18 18M18 6L6 18" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <label className="mt-l block text-body2" htmlFor="task-title">
          할 일
        </label>
        {/* 제목이 길면 가로로 밀리지 않고 아래로 줄바꿈되어 전부 보인다(2026-12-07 사용자 요청).
            한 줄일 때 높이는 예전 입력칸과 같은 48px(min-h-12). 붙여넣은 글의 줄바꿈은 띄어쓰기로 바꾼다. */}
        <AutoGrowTextarea
          id="task-title"
          value={title}
          onChange={(event) => setTitle(event.target.value.replace(/\r?\n/g, ' '))}
          onKeyDown={handleTitleKeyDown}
          maxLength={TITLE_MAX_LENGTH}
          placeholder="할 일을 입력해 주세요."
          autoFocus
          className="mt-xs block min-h-12 w-full resize-none overflow-hidden rounded-m border border-gray-400 px-m py-[10px] text-body2 text-black-500 outline-none placeholder:text-gray-500 focus:border-primary-500"
        />

        <p className="mt-l text-body2">마감 기한 (선택)</p>
        <DueDayField value={dueDay} onChange={setDueDay} />

        <div className="mt-m flex gap-m">
          <Dropdown
            placeholder="오전/오후"
            options={AM_PM_OPTIONS}
            value={amPm}
            onChange={setAmPm}
            className="w-[128px]"
          />
          <Dropdown
            placeholder="시간"
            options={HOUR_OPTIONS}
            value={hour}
            onChange={setHour}
            scrollable
            className="w-[148px]"
          />
          <Dropdown
            placeholder="분"
            options={minuteOptions}
            value={minute}
            onChange={setMinute}
            scrollable
            className="w-[148px]"
          />
        </div>

        {/* 저장 실패 시 서버 문구 (예: 그날 할 일 20개 초과, 잠긴 주). 시안에 없는 상태라 입력창 오류 글자 모양(12px 빨강)을 쓴다 */}
        {saving.isError && (
          <p role="alert" className="mt-m text-caption text-red-500">
            {saving.error.message}
          </p>
        )}

        <div className="mt-l flex justify-end gap-s">
          <button
            type="button"
            onClick={onClose}
            className="h-[42px] w-[134px] cursor-pointer rounded-m border border-gray-400 text-button font-semibold text-black-500"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="h-[42px] w-[135px] cursor-pointer rounded-m bg-primary-500 text-button font-semibold text-white disabled:cursor-default disabled:bg-gray-400"
          >
            {task ? '수정하기' : '추가하기'}
          </button>
        </div>
      </form>
    </div>
  )
}

// "날짜 선택" 칸. 누르면 아래에 날짜 선택 달력이 열리고, 날짜를 고르면 닫힌다.
function DueDayField({
  value,
  onChange,
}: {
  value: string | null
  onChange: (dateString: string) => void
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  useCloseOnOutside(containerRef, open, () => setOpen(false))

  return (
    <div ref={containerRef} className="relative mt-xs">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-12 w-full cursor-pointer items-center rounded-m border px-m text-body2 ${
          open ? 'border-primary-500' : 'border-gray-400'
        } ${value ? 'text-black-500' : 'text-gray-500'}`}
      >
        {value ? formatFullDate(value) : '날짜 선택'}
      </button>

      {/* 달력이 뜨는 위치는 시안에 없어서 칸 바로 아래(8px)에 왼쪽을 맞춰 띄운다 */}
      {open && (
        <div className="absolute top-full left-0 z-30 mt-xs">
          <Calendar
            variant="popup"
            selectedDate={value}
            onSelect={(dateString) => {
              onChange(dateString)
              setOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}
