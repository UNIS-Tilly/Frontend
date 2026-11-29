import { useState } from 'react'
import type { AnswerState, RecordQuestion } from '../types/record'
import QuestionCardFrame from './QuestionCardFrame'

const ANSWER_MAX_LENGTH = 1000 // 백엔드 규칙

type Props = {
  questions: RecordQuestion[] // 1~3개
  answerOf: (question: RecordQuestion) => AnswerState // 화면에서 고친 값이 있으면 그 값
  onChange: (questionId: number, answer: AnswerState) => void
  readOnly: boolean // 잠긴 날: 읽기만 가능
}

// 질문을 한 개씩 보여 주는 카드. 시안: docs/design/screens/2-record/2-1-record.svg 아래쪽 (668×313)
// 2026-11-30 결정(시안에 없는 동작):
//  - 마지막 질문의 버튼은 "완료" → 누르면 끝 화면("다시 보기")
//  - 위쪽 점을 누르면 그 질문으로 이동
//  - 답을 쓰기 전에는 "다음"/"완료"가 회색
export default function QuestionCards({ questions, answerOf, onChange, readOnly }: Props) {
  // 처음 열 때: 답하지도 건너뛰지도 않은 첫 질문부터. 모두 처리했으면 끝 화면.
  const firstOpen = questions.findIndex((question) => {
    const { answer, skipped } = answerOf(question)
    return !answer && !skipped
  })
  const [index, setIndex] = useState(readOnly ? 0 : Math.max(firstOpen, 0))
  const [finished, setFinished] = useState(!readOnly && firstOpen === -1)

  if (finished) {
    return (
      <QuestionCardFrame>
        <div className="flex min-h-[265px] flex-col items-center justify-center gap-m">
          <p className="text-body1 text-black-500">오늘 질문을 모두 확인했어요.</p>
          <button
            type="button"
            onClick={() => {
              setIndex(0)
              setFinished(false)
            }}
            className="h-[42px] cursor-pointer rounded-m border border-gray-400 bg-white px-l text-button font-semibold text-black-500"
          >
            다시 보기
          </button>
        </div>
      </QuestionCardFrame>
    )
  }

  // 질문 수가 줄어드는 일은 없지만, 혹시 어긋나도 화면이 깨지지 않게 마지막 질문으로 맞춘다.
  const current = Math.min(index, questions.length - 1)
  const question = questions[current]
  const { answer, skipped } = answerOf(question)
  const isLast = current === questions.length - 1

  const goNext = () => {
    if (isLast) setFinished(true)
    else setIndex(current + 1)
  }

  const handleSkip = () => {
    // 써 둔 답이 있으면 지우지 않는다. 비어 있을 때만 "건너뜀"으로 표시한다.
    if (!answer) onChange(question.id, { answer: '', skipped: true })
    goNext()
  }

  return (
    <QuestionCardFrame>
      <div className="flex h-[22px] items-center justify-between">
        <div className="flex gap-xs">
          {questions.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              aria-label={`${itemIndex + 1}번 질문`}
              aria-current={itemIndex === current ? 'step' : undefined}
              className={`h-2 cursor-pointer rounded-full ${
                itemIndex === current ? 'w-l bg-primary-500' : 'w-2 bg-gray-300'
              }`}
            />
          ))}
        </div>
        <span className="text-body3 text-black-300">
          {current + 1} / {questions.length}
        </span>
      </div>

      <label htmlFor={`answer-${question.id}`} className="mt-m block text-body1 text-black-500">
        {question.text}
      </label>
      <textarea
        // key: 질문이 바뀌면 입력칸을 새로 만든다 (스크롤 위치 등이 이어지지 않게)
        key={question.id}
        id={`answer-${question.id}`}
        value={answer}
        onChange={(event) => onChange(question.id, { answer: event.target.value, skipped: false })}
        readOnly={readOnly}
        maxLength={ANSWER_MAX_LENGTH}
        placeholder={skipped ? '건너뛴 질문이에요.' : '짧은 메모를 입력해 주세요.'}
        className="mt-s block h-[120px] w-full resize-none rounded-m border border-gray-400 bg-white px-m py-m text-body2 text-black-500 outline-none placeholder:text-gray-500 focus:border-primary-500 read-only:bg-gray-100 read-only:focus:border-gray-400"
      />

      <div className="mt-m flex h-[50px] items-center justify-between">
        {readOnly ? (
          <span />
        ) : (
          <button
            type="button"
            onClick={handleSkip}
            className="cursor-pointer px-m text-body2 text-black-300"
          >
            건너뛰기
          </button>
        )}
        {/* 잠긴 날의 마지막 질문에는 넘어갈 곳이 없어 버튼을 두지 않는다 */}
        {!(readOnly && isLast) && (
          <button
            type="button"
            onClick={goNext}
            disabled={!readOnly && !answer.trim()}
            className="h-[42px] w-[92px] cursor-pointer rounded-m bg-primary-500 text-button font-semibold text-white disabled:cursor-default disabled:bg-gray-400"
          >
            {isLast ? '완료' : '다음'}
          </button>
        )}
      </div>
    </QuestionCardFrame>
  )
}
