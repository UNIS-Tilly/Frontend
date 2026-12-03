import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import { completeRecord, generateQuestions, saveDraft } from '../api/records'
import { trackEvent } from '../lib/analytics'
import { hasGrowthCelebration } from '../lib/levelStages'
import { useAutoSave } from '../hooks/useAutoSave'
import { useSaveBeforeLeave } from '../hooks/useSaveBeforeLeave'
import { useToggleTask } from '../hooks/useToggleTask'
import type {
  AnswerState,
  DailyQuestions,
  DailyReflection,
  RecordContent,
  RecordQuestion,
  RecordSummary,
} from '../types/record'
import type { DailyTasks, Task } from '../types/task'
import Checkbox from './Checkbox'
import GrowthCelebration from './GrowthCelebration'
import LeaveRecordModal from './LeaveRecordModal'
import QuestionSection from './QuestionSection'
import RecordCompleteButton from './RecordCompleteButton'
import Toast from './Toast'

const MEMO_MAX_LENGTH = 500 // 백엔드 규칙
const REFLECTION_MAX_LENGTH = 2000 // 백엔드 규칙

// 입력칸 공통 모양 (시안 inputbox: 테두리 Gray 400, 누르면 파란 테두리)
const INPUT_STYLE =
  'w-full rounded-m border border-gray-400 bg-white px-m text-body2 text-black-500 outline-none placeholder:text-gray-500 focus:border-primary-500 read-only:bg-gray-100 read-only:focus:border-gray-400'

type Props = {
  date: string
  tasks: DailyTasks
  reflection: DailyReflection
  questions: RecordQuestion[]
  summary: RecordSummary // 기록 상태(완료 여부)와 잠금 상태
}

// 한 날짜의 기록 입력: 업무별 짧은 메모 + 하루 회고 + Tilly 확장 질문 + 기록 완료. 입력한 내용은 자동으로 저장된다.
// 시안: docs/design/screens/2-record/2-1-record.svg
export default function RecordForm({ date, tasks, reflection, questions, summary }: Props) {
  const queryClient = useQueryClient()
  const toggleTask = useToggleTask(date)
  const [toggleError, setToggleError] = useState<string | null>(null)
  // 화면을 열어 둔 사이에 잠긴 경우: 저장 요청이 409 RECORD_LOCKED 를 받으면 알게 된다.
  const [rejectedByLock, setRejectedByLock] = useState(false)
  const locked = summary.locked || rejectedByLock
  const [showToast, setShowToast] = useState(false)
  const closeToast = useCallback(() => setShowToast(false), [])
  // 기록 완료 후 성장 연출에 보여 줄 새 레벨. null 이면 연출이 닫혀 있다.
  const [celebrationLevel, setCelebrationLevel] = useState<number | null>(null)
  const closeCelebration = useCallback(() => setCelebrationLevel(null), [])

  // 화면에서 고친 값만 따로 들고 있는다. 안 고친 칸은 서버 값을 그대로 보여 주고,
  // 서버 목록을 다시 불러와도(체크 등) 입력 중인 글자는 덮어써지지 않는다.
  const [memoEdits, setMemoEdits] = useState<Record<number, string>>({})
  const [reflectionEdit, setReflectionEdit] = useState<string | null>(null)
  const [answerEdits, setAnswerEdits] = useState<Record<number, AnswerState>>({})

  // 2026-11-30 결정: 완료 여부와 상관없이 입력한 순서(id 오름차순) 그대로. 체크해도 줄이 움직이지 않는다.
  const sortedTasks = [...tasks.incomplete, ...tasks.completed].sort((a, b) => a.id - b.id)
  const memoOf = (task: Task) => memoEdits[task.id] ?? task.memo ?? ''
  const reflectionText = reflectionEdit ?? reflection.reflection ?? ''
  const answerOf = (question: RecordQuestion): AnswerState =>
    answerEdits[question.id] ?? { answer: question.answer ?? '', skipped: question.skipped }

  // 저장할 내용 전체 (저장은 "전체 교체"라 고치지 않은 것도 함께 보낸다)
  const content: RecordContent = {
    taskMemos: sortedTasks.map((task) => ({ taskId: task.id, memo: memoOf(task) })),
    reflection: reflectionText,
    answers: questions.map((question) => {
      const { answer, skipped } = answerOf(question)
      return { questionId: question.id, answer: answer || null, skipped }
    }),
  }
  // 줄을 서서 나중에 실행되는 요청(질문 받기·기록 완료)이 "보내는 순간의" 입력을 읽도록 ref 에도 둔다.
  const contentRef = useRef(content)
  useEffect(() => {
    contentRef.current = content
  })

  // 자동저장 한 번. 실패하면 오류를 던져 useAutoSave 가 "저장 실패"로 표시하게 한다.
  async function save() {
    // 이미 잠긴 것을 알면(완료 요청이 거절된 경우 등) 대기 중이던 자동저장도 보내지 않는다.
    if (summary.locked || rejectedByLock) return
    try {
      await saveDraft(date, { manual: false, ...content })
    } catch (error) {
      if (error instanceof ApiError && error.errorCode === 'RECORD_LOCKED') {
        // 잠긴 날은 더 보내도 계속 거절되므로 여기서 멈춘다. (백엔드 안내)
        setRejectedByLock(true)
        void queryClient.invalidateQueries({ queryKey: ['records', date, 'summary'] })
        return
      }
      throw error
    }
    rememberSaved(content)
  }

  // 저장한 값을 캐시에도 넣는다. 안 그러면 다른 날짜에 다녀왔을 때 예전 값이 보이고,
  // 그 상태로 다시 저장하면 최신 내용을 덮어쓸 수 있다.
  function rememberSaved(saved: RecordContent) {
    const memos = new Map(saved.taskMemos.map((item) => [item.taskId, item.memo || null]))
    const withMemo = (list: Task[]) =>
      list.map((task) => (memos.has(task.id) ? { ...task, memo: memos.get(task.id)! } : task))

    queryClient.setQueryData<DailyTasks>(['tasks', date], (old) =>
      old
        ? { ...old, completed: withMemo(old.completed), incomplete: withMemo(old.incomplete) }
        : old,
    )
    queryClient.setQueryData<DailyReflection>(['records', date, 'reflection'], {
      date,
      reflection: saved.reflection || null,
    })
    queryClient.setQueryData<DailyQuestions>(['records', date, 'questions'], (old) =>
      old
        ? {
            ...old,
            questions: old.questions.map((question) => {
              const sent = saved.answers.find((item) => item.questionId === question.id)
              return sent ? { ...question, answer: sent.answer, skipped: sent.skipped } : question
            }),
          }
        : old,
    )
    // 서버 값으로 한 번 더 맞춘다 (상태·메모 개수 포함)
    void queryClient.invalidateQueries({ queryKey: ['tasks', date] })
    void queryClient.invalidateQueries({ queryKey: ['records', date] })
  }

  const autoSave = useAutoSave(save)

  // 서버가 잠금으로 거절하면 읽기 전용으로 바꾼다.
  const handleLockError = (error: Error) => {
    if (error instanceof ApiError && error.errorCode === 'RECORD_LOCKED') setRejectedByLock(true)
  }

  // 질문 받기: 서버가 입력을 먼저 저장하고 AI 질문을 만든다. 저장이 겹치지 않게 자동저장과 같은 줄에 세운다.
  const generate = useMutation({
    mutationFn: () =>
      autoSave.saveWith(async () => {
        const sent = contentRef.current
        const result = await generateQuestions(date, sent)
        return { sent, questions: result.questions }
      }),
    onSuccess: ({ sent, questions: received }) => {
      trackEvent('question_request')
      rememberSaved(sent)
      queryClient.setQueryData<DailyQuestions>(['records', date, 'questions'], {
        date,
        questions: received,
      })
    },
    onError: handleLockError,
  })

  // 기록 완료(퇴근). 자동저장과 겹치지 않게 같은 줄에 세워 보낸다.
  const complete = useMutation({
    mutationFn: () =>
      autoSave.saveWith(async () => {
        const sent = contentRef.current
        const result = await completeRecord(date, sent)
        return { sent, result }
      }),
    onSuccess: ({ sent, result }) => {
      trackEvent('record_complete')
      // 버튼이 바로 "기록 완료됨"으로 바뀌게 상태를 먼저 고치고, 나머지는 저장 때처럼 맞춘다.
      queryClient.setQueryData<RecordSummary>(['records', date, 'summary'], (old) =>
        old ? { ...old, status: result.status, completedAt: result.completedAt } : old,
      )
      rememberSaved(sent)
      void queryClient.invalidateQueries({ queryKey: ['me'] }) // 홈 레벨 카드
      void queryClient.invalidateQueries({ queryKey: ['archive'] }) // 아카이브 달력의 기록한 날짜
      // 성장 단계가 오르면 성장 연출(2026-12-03 기획 요청)을, 연출이 없는 단계(한 바퀴 돌아 1단계)면 기존 알림 문구를 보여 준다.
      if (hasGrowthCelebration(result.level)) setCelebrationLevel(result.level)
      else setShowToast(true)
    },
    onError: handleLockError,
  })
  // 완료 요청을 보내는 동안에는 입력을 막는다. (보낸 뒤에 친 글자가 빠지지 않게)
  const readOnly = locked || complete.isPending

  const leaveGuard = useSaveBeforeLeave({
    hasUnsaved: autoSave.hasUnsaved,
    flush: autoSave.flush,
    failed: autoSave.status === 'failed',
    saveOnUnload: () => void saveDraft(date, { manual: false, ...content }, true).catch(() => {}),
  })

  const handleToggle = (task: Task) => {
    setToggleError(null)
    toggleTask.mutate(
      { task, completed: !task.completed },
      { onError: (error) => setToggleError(error.message) },
    )
  }

  return (
    <>
      {locked && (
        // 잠긴 날 (시안에 없는 상태)
        <p
          role="status"
          className="mt-l rounded-m bg-primary-100 px-m py-s text-body3 text-black-500"
        >
          이 주의 인사이트가 분석 중이거나 발행되어 기록을 수정할 수 없어요.
          {rejectedByLock && ' 방금 입력한 내용은 저장되지 않았어요.'}
        </p>
      )}

      <div className="mt-l flex items-start justify-between gap-m">
        <SectionTitle
          title="업무별 짧은 메모"
          description="기억해 둘 업무에만 짧게 남겨도 좋아요. 성과뿐 아니라 고민·판단·시도를 적어도 괜찮아요."
          titleSize="text-body1"
        />
        {!locked && <SaveStatus status={autoSave.status} onRetry={() => void autoSave.flush()} />}
      </div>

      {toggleError && (
        <p role="alert" className="mt-xs text-body3 text-danger">
          {toggleError}
        </p>
      )}

      {sortedTasks.length === 0 ? (
        // 할 일이 없는 날 (시안에 없는 상태)
        <p className="mt-l text-body2 text-black-300">
          이 날짜에는 할 일이 없어요. 홈에서 할 일을 추가해 보세요.
        </p>
      ) : (
        <ul className="mt-l mr-2xs flex flex-col gap-m">
          {sortedTasks.map((task) => (
            <li key={task.id}>
              <div className="flex items-center gap-s">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.completed}
                  aria-label={`${task.title} 완료 여부`}
                  disabled={readOnly}
                  onClick={() => handleToggle(task)}
                  className="grid shrink-0 cursor-pointer disabled:cursor-default"
                >
                  <Checkbox checked={task.completed} />
                </button>
                <label htmlFor={`memo-${task.id}`} className="text-body1 text-black-500">
                  {task.title}
                </label>
              </div>
              <input
                id={`memo-${task.id}`}
                value={memoOf(task)}
                onChange={(event) => {
                  setMemoEdits((current) => ({ ...current, [task.id]: event.target.value }))
                  autoSave.markChanged()
                }}
                readOnly={readOnly}
                maxLength={MEMO_MAX_LENGTH}
                placeholder="짧은 메모를 입력해 주세요."
                className={`mt-s h-12 ${INPUT_STYLE}`}
              />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2xl">
        <SectionTitle
          title="하루 회고"
          description="오늘 가장 몰입했거나 새로 배운 지점, 어려웠거나 오래 걸린 일, 다음에도 실천해 볼 항목 등을 적어 주세요."
          titleSize="text-h3"
        />
      </div>
      <div className="mt-l mr-2xs">
        <textarea
          aria-label="하루 회고"
          value={reflectionText}
          onChange={(event) => {
            setReflectionEdit(event.target.value)
            autoSave.markChanged()
          }}
          readOnly={readOnly}
          maxLength={REFLECTION_MAX_LENGTH}
          placeholder="짧은 메모를 입력해 주세요."
          className={`block h-[120px] resize-none py-m ${INPUT_STYLE}`}
        />
      </div>

      <QuestionSection
        questions={questions}
        answerOf={answerOf}
        onChange={(questionId, answer) => {
          setAnswerEdits((current) => ({ ...current, [questionId]: answer }))
          autoSave.markChanged()
        }}
        locked={locked}
        generating={generate.isPending}
        generateError={locked ? null : generate.error}
        generatedNothing={generate.isSuccess && generate.data.questions.length === 0}
        onGenerate={() => generate.mutate()}
      />

      <RecordCompleteButton
        date={date}
        completed={summary.status === 'COMPLETED'}
        locked={locked}
        pending={complete.isPending}
        // 잠금 오류는 위쪽 안내 문구가 대신한다
        errorMessage={complete.isError && !locked ? complete.error.message : null}
        onComplete={() => complete.mutate()}
      />

      {showToast && <Toast message="기록을 완료했어요." onClose={closeToast} />}
      {celebrationLevel !== null && (
        <GrowthCelebration level={celebrationLevel} onClose={closeCelebration} />
      )}

      {leaveGuard.askToLeave && (
        <LeaveRecordModal onStay={leaveGuard.stay} onLeave={leaveGuard.leave} />
      )}
    </>
  )
}

// 자동저장 상태 글자 (시안에 없어 첫 번째 영역 제목 오른쪽에 작게 둔다)
function SaveStatus({
  status,
  onRetry,
}: {
  status: 'idle' | 'saving' | 'saved' | 'failed'
  onRetry: () => void
}) {
  return (
    <p role="status" className="shrink-0 pr-2xs text-body3 text-black-300">
      {status === 'saving' && '저장 중…'}
      {status === 'saved' && '저장됨'}
      {status === 'failed' && (
        <>
          <span className="text-red-500">저장 실패</span>
          <button
            type="button"
            onClick={onRetry}
            className="ml-xs cursor-pointer text-primary-600 underline"
          >
            다시 시도
          </button>
        </>
      )}
    </p>
  )
}

// 영역 제목 + 회색 설명 한 줄
function SectionTitle({
  title,
  description,
  titleSize,
}: {
  title: string
  description: string
  titleSize: 'text-body1' | 'text-h3'
}) {
  return (
    <div>
      <h2 className={`font-semibold text-black ${titleSize}`}>{title}</h2>
      <p className="mt-xs text-body3 text-black-300">{description}</p>
    </div>
  )
}
