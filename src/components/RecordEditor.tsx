import { useState } from 'react'
import { useReflection } from '../hooks/useReflection'
import { useTasks } from '../hooks/useTasks'
import { useToggleTask } from '../hooks/useToggleTask'
import type { Task } from '../types/task'
import Checkbox from './Checkbox'

const MEMO_MAX_LENGTH = 500 // 백엔드 규칙
const REFLECTION_MAX_LENGTH = 2000 // 백엔드 규칙

// 입력칸 공통 모양 (시안 inputbox: 테두리 Gray 400, 누르면 파란 테두리)
const INPUT_STYLE =
  'w-full rounded-m border border-gray-400 bg-white px-m text-body2 text-black-500 outline-none placeholder:text-gray-500 focus:border-primary-500'

// 기록 화면에서 한 날짜의 입력 부분: 업무별 짧은 메모 + 하루 회고.
// 시안: docs/design/screens/2-record/2-1-record.svg
//
// TODO(다음 단계 ② 저장): 지금은 입력한 내용을 서버에 저장하지 않는다. 날짜를 바꾸거나 새로고침하면 사라진다.
export default function RecordEditor({ date }: { date: string }) {
  const tasksQuery = useTasks(date)
  const reflectionQuery = useReflection(date)
  const toggleTask = useToggleTask(date)
  const [toggleError, setToggleError] = useState<string | null>(null)

  // 화면에서 고친 값만 따로 들고 있는다. 안 고친 칸은 서버 값을 그대로 보여 주고,
  // 서버 목록을 다시 불러와도(체크 등) 입력 중인 글자는 덮어써지지 않는다.
  const [memoEdits, setMemoEdits] = useState<Record<number, string>>({})
  const [reflectionEdit, setReflectionEdit] = useState<string | null>(null)

  if (tasksQuery.data && reflectionQuery.data) {
    // 2026-11-30 결정: 완료 여부와 상관없이 입력한 순서(id 오름차순) 그대로. 체크해도 줄이 움직이지 않는다.
    const tasks = [...tasksQuery.data.incomplete, ...tasksQuery.data.completed].sort(
      (a, b) => a.id - b.id,
    )
    const reflection = reflectionEdit ?? reflectionQuery.data.reflection ?? ''

    const handleToggle = (task: Task) => {
      setToggleError(null)
      toggleTask.mutate(
        { task, completed: !task.completed },
        { onError: (error) => setToggleError(error.message) },
      )
    }

    return (
      <>
        <SectionTitle
          title="업무별 짧은 메모"
          description="기억해 둘 업무에만 짧게 남겨도 좋아요. 성과뿐 아니라 고민·판단·시도를 적어도 괜찮아요."
          className="mt-l"
          titleSize="text-body1"
        />

        {toggleError && (
          <p role="alert" className="mt-xs text-body3 text-danger">
            {toggleError}
          </p>
        )}

        {tasks.length === 0 ? (
          // 할 일이 없는 날 (시안에 없는 상태)
          <p className="mt-l text-body2 text-black-300">
            이 날짜에는 할 일이 없어요. 홈에서 할 일을 추가해 보세요.
          </p>
        ) : (
          <ul className="mt-l mr-2xs flex flex-col gap-m">
            {tasks.map((task) => (
              <li key={task.id}>
                <div className="flex items-center gap-s">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`${task.title} 완료 여부`}
                    onClick={() => handleToggle(task)}
                    className="grid shrink-0 cursor-pointer"
                  >
                    <Checkbox checked={task.completed} />
                  </button>
                  <label htmlFor={`memo-${task.id}`} className="text-body1 text-black-500">
                    {task.title}
                  </label>
                </div>
                <input
                  id={`memo-${task.id}`}
                  value={memoEdits[task.id] ?? task.memo ?? ''}
                  onChange={(event) =>
                    setMemoEdits((current) => ({ ...current, [task.id]: event.target.value }))
                  }
                  maxLength={MEMO_MAX_LENGTH}
                  placeholder="짧은 메모를 입력해 주세요."
                  className={`mt-s h-12 ${INPUT_STYLE}`}
                />
              </li>
            ))}
          </ul>
        )}

        <SectionTitle
          title="하루 회고"
          description="오늘 가장 몰입했거나 새로 배운 지점, 어려웠거나 오래 걸린 일, 다음에도 실천해 볼 항목 등을 적어 주세요."
          className="mt-2xl"
          titleSize="text-h3"
        />
        <div className="mt-l mr-2xs">
          <textarea
            aria-label="하루 회고"
            value={reflection}
            onChange={(event) => setReflectionEdit(event.target.value)}
            maxLength={REFLECTION_MAX_LENGTH}
            placeholder="짧은 메모를 입력해 주세요."
            className={`block h-[120px] resize-none py-m ${INPUT_STYLE}`}
          />
        </div>
      </>
    )
  }

  const failed = tasksQuery.error ?? reflectionQuery.error
  if (failed) {
    return (
      <div className="grid flex-1 place-content-center justify-items-center gap-m py-3xl text-center">
        <p className="text-body2 text-black-300">{failed.message}</p>
        <button
          type="button"
          onClick={() => {
            void tasksQuery.refetch()
            void reflectionQuery.refetch()
          }}
          className="cursor-pointer rounded-full bg-primary-500 px-l py-xs text-button font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 불러오는 중 (시안에 없는 상태라 입력칸 자리만 회색 막대로 보여 준다)
  return (
    <div className="mt-l flex flex-col gap-m" aria-label="기록을 불러오는 중">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-m bg-gray-200" />
      ))}
    </div>
  )
}

// 영역 제목 + 회색 설명 한 줄
function SectionTitle({
  title,
  description,
  className,
  titleSize,
}: {
  title: string
  description: string
  className: string
  titleSize: 'text-body1' | 'text-h3'
}) {
  return (
    <div className={className}>
      <h2 className={`font-semibold text-black ${titleSize}`}>{title}</h2>
      <p className="mt-xs text-body3 text-black-300">{description}</p>
    </div>
  )
}
