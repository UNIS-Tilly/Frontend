import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useRecordQuestions } from '../hooks/useRecordQuestions'
import { useRecordSummary } from '../hooks/useRecordSummary'
import { useReflection } from '../hooks/useReflection'
import { useTasks } from '../hooks/useTasks'

// 아카이브에서 선택한 날짜의 기록을 읽기 전용으로 보여 준다.
// 시안: docs/design/screens/3-archive/3-1-archive-view.svg(기록 있음), 3-2-archive-no-record.svg(없음)
//
// 2026-11-30 결정:
//  - 완료하지 않았어도 메모·회고·답변이 있으면 보여 준다 (달력의 연두색 표시는 서버가 준 날짜만)
//  - "인사이트 보러가기"는 그 주가 분석 중이거나 발행된 경우(= 잠긴 주)에만 누를 수 있다
//  - 잠긴 주의 "수정하기"는 회색 + 안내 문구
export default function ArchiveDetail({ date }: { date: string }) {
  const navigate = useNavigate()
  const tasks = useTasks(date)
  const reflection = useReflection(date)
  const questions = useRecordQuestions(date)
  const summary = useRecordSummary(date)
  const queries = [tasks, reflection, questions, summary]

  if (!(tasks.data && reflection.data && questions.data && summary.data)) {
    const failed = queries.find((query) => query.isError)?.error
    if (failed) {
      return (
        <div className="grid place-content-center justify-items-center gap-m py-3xl text-center">
          <p className="text-body2 text-black-300">{failed.message}</p>
          <button
            type="button"
            onClick={() => queries.forEach((query) => void query.refetch())}
            className="cursor-pointer rounded-full bg-primary-500 px-l py-xs text-button font-semibold text-white"
          >
            다시 시도
          </button>
        </div>
      )
    }
    return (
      <div className="mt-l flex flex-col gap-m" aria-label="기록을 불러오는 중">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-m bg-gray-200" />
        ))}
      </div>
    )
  }

  const sortedTasks = [...tasks.data.incomplete, ...tasks.data.completed].sort(
    (a, b) => a.id - b.id,
  )
  const dayQuestions = questions.data.questions
  const reflectionText = reflection.data.reflection ?? ''
  const { locked, status } = summary.data

  const hasRecord =
    status !== 'NOT_STARTED' ||
    reflectionText !== '' ||
    sortedTasks.some((task) => task.memo) ||
    dayQuestions.some((question) => question.answer)

  const goToRecord = () => navigate(`/record?date=${date}`)
  const lockedNotice = (
    <p className="mt-xs text-center text-body3 text-black-300">
      인사이트가 분석된 주는 수정할 수 없어요.
    </p>
  )

  if (!hasRecord) {
    return (
      <>
        <p className="mt-[42px] text-center text-body1 text-black-300">
          해당 날짜에 작성된 기록이 없습니다.
        </p>
        <WideButton className="mt-2xl" disabled={locked} onClick={goToRecord}>
          기록하기
        </WideButton>
        {locked && lockedNotice}
      </>
    )
  }

  return (
    <>
      <SectionTitle
        title="업무별 짧은 메모"
        description="기억해 둘 업무에만 짧게 남겨도 좋아요. 성과뿐 아니라 고민·판단·시도를 적어도 괜찮아요."
        titleSize="text-body1"
        className="mt-l"
      />
      {sortedTasks.length === 0 ? (
        <p className="mt-l text-body2 text-black-300">이 날짜에는 할 일이 없어요.</p>
      ) : (
        <ul className="mt-l flex flex-col gap-m">
          {sortedTasks.map((task) => (
            <li key={task.id}>
              <p className="text-body1 text-black-500">{task.title}</p>
              <ReadOnlyBox className="mt-s min-h-12">{task.memo}</ReadOnlyBox>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle
        title="하루 회고"
        description="오늘 가장 몰입했거나 새로 배운 지점, 어려웠거나 오래 걸린 일, 다음에도 실천해 볼 항목 등 자유롭게 적어 주세요."
        titleSize="text-h3"
        className="mt-2xl"
      />
      <ReadOnlyBox className="mt-l min-h-[120px]">{reflectionText}</ReadOnlyBox>

      {dayQuestions.length > 0 && (
        <>
          <SectionTitle
            title="Tilly 확장 질문"
            description="질문에 답하며 오늘 하루를 돌아볼 수 있어요."
            titleSize="text-h3"
            className="mt-2xl"
          />
          <ul className="mt-l flex flex-col gap-m">
            {dayQuestions.map((question) => (
              <li key={question.id}>
                <p className="text-body2 text-black-500">{question.text}</p>
                <ReadOnlyBox className="mt-s min-h-[120px]">
                  {question.answer ??
                    (question.skipped && <span className="text-gray-500">건너뛴 질문이에요.</span>)}
                </ReadOnlyBox>
              </li>
            ))}
          </ul>
        </>
      )}

      <WideButton
        className="mt-xl"
        disabled={!locked}
        // TODO(인사이트 화면을 만들 때): ?date= 를 읽어 그 주의 리포트를 연다.
        onClick={() => navigate(`/insights?date=${date}`)}
      >
        인사이트 보러가기
      </WideButton>
      <WideButton className="mt-xs" variant="light" disabled={locked} onClick={goToRecord}>
        수정하기
      </WideButton>
      {locked && lockedNotice}
    </>
  )
}

// 영역 제목 + 회색 설명 한 줄
function SectionTitle({
  title,
  description,
  titleSize,
  className,
}: {
  title: string
  description: string
  titleSize: 'text-body1' | 'text-h3'
  className: string
}) {
  return (
    <div className={className}>
      <h2 className={`font-semibold text-black ${titleSize}`}>{title}</h2>
      <p className="mt-xs text-body3 text-black-300">{description}</p>
    </div>
  )
}

// 읽기 전용 글 상자. 시안의 입력창 모양이지만, 긴 글이 잘리지 않게 내용만큼 늘어난다.
function ReadOnlyBox({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div
      className={`rounded-m border border-gray-400 bg-white px-m py-[10px] text-body2 break-words whitespace-pre-wrap text-black-500 ${className}`}
    >
      {children}
    </div>
  )
}

// 카드 아래의 넓은 버튼 (시안 button-record-complete: 파랑 / 연한 파랑 / 비활성 회색)
function WideButton({
  children,
  onClick,
  disabled,
  className,
  variant = 'primary',
}: {
  children: string
  onClick: () => void
  disabled: boolean
  className: string
  variant?: 'primary' | 'light'
}) {
  const color =
    variant === 'primary' ? 'bg-primary-500 text-white' : 'bg-primary-200 text-primary-600'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`h-[42px] w-full cursor-pointer rounded-m text-button font-semibold disabled:cursor-default disabled:bg-gray-400 disabled:text-white ${color} ${className}`}
    >
      {children}
    </button>
  )
}
