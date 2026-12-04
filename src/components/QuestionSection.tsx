import { ApiError } from '../api/client'
import type { AnswerState, RecordQuestion } from '../types/record'
import QuestionCardFrame from './QuestionCardFrame'
import QuestionCards from './QuestionCards'

type Props = {
  questions: RecordQuestion[]
  answerOf: (question: RecordQuestion) => AnswerState
  onChange: (questionId: number, answer: AnswerState) => void
  locked: boolean
  // "질문 받기" 요청의 상태
  generating: boolean
  generateError: Error | null
  generatedNothing: boolean // 방금 요청했는데 질문이 0개였다
  onGenerate: () => void
}

// 기록 화면의 "Tilly 확장 질문" 영역: 제목 + (질문 카드 / 질문 받기 / 만드는 중 / 실패)
export default function QuestionSection({ questions, locked, ...rest }: Props) {
  return (
    <div className="mt-2xl">
      <h2 className="text-h3 font-semibold text-black">Today I Learned</h2>
      <p className="mt-xs text-body3 text-black-300">질문에 답하며 오늘 업무를 돌아볼 수 있어요.</p>

      <div className="mt-l mr-2xs">
        {questions.length > 0 ? (
          <QuestionCards
            questions={questions}
            answerOf={rest.answerOf}
            onChange={rest.onChange}
            readOnly={locked}
          />
        ) : (
          <NoQuestions locked={locked} {...rest} />
        )}
      </div>
    </div>
  )
}

// 아직 질문이 없을 때. 시안에 없는 상태라 문구는 임시다.
function NoQuestions({
  locked,
  generating,
  generateError,
  generatedNothing,
  onGenerate,
}: Pick<Props, 'locked' | 'generating' | 'generateError' | 'generatedNothing' | 'onGenerate'>) {
  if (generating) {
    // AI 응답은 오래 걸릴 수 있어(최대 15초) 만드는 중임을 보여 준다.
    return (
      <QuestionCardFrame>
        <div className="flex flex-col items-center gap-m py-l" role="status">
          <div className="h-5 w-3/4 animate-pulse rounded-s bg-white" />
          <div className="h-5 w-1/2 animate-pulse rounded-s bg-white" />
          <p className="text-body3 text-black-300">질문을 만드는 중이에요…</p>
        </div>
      </QuestionCardFrame>
    )
  }

  const errorCode = generateError instanceof ApiError ? generateError.errorCode : null
  // 완료한 할 일도 회고도 없으면 서버 문구 대신 무엇을 하면 되는지 알려 준다.
  const notEnoughRecord = errorCode === 'RECORD_EMPTY'

  let message = '아직 받은 질문이 없어요.'
  if (generatedNothing) message = '지금은 더 물어볼 질문이 없어요.'
  if (notEnoughRecord) {
    message = '할 일을 완료 체크하거나 하루 회고를 작성하면 질문을 받을 수 있어요.'
  } else if (generateError) {
    message = generateError.message
  }

  return (
    <QuestionCardFrame>
      <div className="flex flex-col items-center gap-m py-l text-center">
        <p role={generateError ? 'alert' : undefined} className="text-body2 text-black-500">
          {message}
        </p>
        {!locked && (
          <button
            type="button"
            onClick={onGenerate}
            className="h-[42px] cursor-pointer rounded-m bg-primary-500 px-l text-button font-semibold text-white"
          >
            {generateError && !notEnoughRecord ? '다시 시도' : '질문 받기'}
          </button>
        )}
      </div>
    </QuestionCardFrame>
  )
}
