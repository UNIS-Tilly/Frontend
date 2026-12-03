import type { RecordQuestion } from '../../types/record'
import Calendar from '../Calendar'
import Checkbox from '../Checkbox'
import DateHeader from '../DateHeader'
import QuestionCards from '../QuestionCards'
import OnboardingHighlight from './OnboardingHighlight'

// 온보딩 장면에서 보여 주는 "기록 화면" 그림. 배치와 모양은 RecordPage / RecordForm 과 같다.
// 서버를 부르지 않고, 무엇을 입력 중인지는 장면이 정해 준다.

const DAY = '2026-11-09'

const TASKS = [
  { id: 1, title: '경쟁사 서비스 조사 및 비교 표 정리', completed: true },
  { id: 2, title: '기획·디자인 팀 회의', completed: true },
  { id: 3, title: '기획 문서 전달 요청 및 기한 확인', completed: false },
  { id: 4, title: '주간 회의 자료 수합 및 자료 정리', completed: false },
  { id: 5, title: '서비스 키컬러 정의 및 컴포넌트 제작', completed: false },
]

// 예시 질문. id 를 음수로 둬서 진짜 질문과 겹치지 않게 한다.
const QUESTIONS: RecordQuestion[] = [
  '오늘 가장 몰입한 부분은 어디였나요?',
  '오늘 가장 어려웠거나 오래 걸린 일은 무엇이었나요?',
  '다음에도 실천해 보고 싶은 것은 무엇인가요?',
].map((text, index) => ({ id: -1 - index, order: index + 1, text, answer: null, skipped: false }))

// 각 영역이 맨 위에 오도록 카드 안의 내용을 올리는 높이 (1440×900 화면 기준)
const SCROLL = { top: 0, reflection: 684, question: 926 }

type Props = {
  memo: string // 첫 번째 업무의 메모
  memoFocused?: boolean
  highlightMemo?: boolean // 첫 번째 업무에 강조 테두리
  scroll?: keyof typeof SCROLL // 어디까지 내려갔는지
  reflection?: string
  reflectionFocused?: boolean
  highlightReflection?: boolean
  answer?: string // 첫 번째 확장 질문의 답
  answerFocused?: boolean
  highlightQuestion?: boolean
  questionStep?: 1 | 2 // 보고 있는 질문 번호
}

export default function OnboardingRecordScreen({
  memo,
  memoFocused = false,
  highlightMemo = false,
  scroll = 'top',
  reflection = '',
  reflectionFocused = false,
  highlightReflection = false,
  answer = '',
  answerFocused = false,
  highlightQuestion = false,
  questionStep = 1,
}: Props) {
  return (
    <div className="flex items-start gap-l pt-xl pr-5xl pl-xl">
      <div className="shrink-0">
        <Calendar selectedDate={DAY} onSelect={() => {}} />
      </div>

      {/* 참고 영상처럼 캘린더는 그대로 두고 오른쪽 카드 안의 내용만 올라간다 */}
      <div className="h-[766px] min-w-0 flex-1 overflow-hidden rounded-m bg-white px-xl">
        <div
          className="pt-l pb-l transition-transform duration-700 ease-in-out"
          style={{ transform: `translateY(-${SCROLL[scroll]}px)` }}
        >
          <DateHeader date={DAY} onChange={() => {}} />

          <div className="mt-l">
            <p className="text-body1 font-semibold text-black">업무별 짧은 메모</p>
            <p className="mt-xs text-body3 text-black-300">
              기억해 둘 업무에만 짧게 남겨도 좋아요. 성과뿐 아니라 고민·판단·시도를 적어도 괜찮아요.
            </p>
          </div>

          <ul className="mt-l mr-2xs flex flex-col gap-m">
            {TASKS.map((task, index) => (
              <li key={task.id} className="relative">
                {index === 0 && <OnboardingHighlight show={highlightMemo} />}
                <div className="flex items-center gap-s">
                  <Checkbox checked={task.completed} />
                  <span className="text-body1 text-black-500">{task.title}</span>
                </div>
                <TextBox
                  className="mt-s h-12 items-center"
                  value={index === 0 ? memo : ''}
                  focused={index === 0 && memoFocused}
                />
              </li>
            ))}
          </ul>

          <div className="mt-2xl">
            <p className="text-h3 font-semibold text-black">하루 회고</p>
            <p className="mt-xs text-body3 text-black-300">
              오늘 가장 몰입했거나 새로 배운 지점, 어려웠거나 오래 걸린 일, 다음에도 실천해 볼 항목
              등을 적어 주세요.
            </p>
          </div>
          <div className="relative mt-l mr-2xs">
            <OnboardingHighlight show={highlightReflection} />
            <TextBox
              className="h-[120px] items-start py-m"
              value={reflection}
              focused={reflectionFocused}
            />
          </div>

          <div className="mt-2xl">
            <p className="text-h3 font-semibold text-black">Today I Learned</p>
            <p className="mt-xs text-body3 text-black-300">
              질문에 답하며 오늘 업무를 돌아볼 수 있어요.
            </p>
          </div>
          {/* 실제 질문 카드를 그대로 쓴다. 누를 수 없는 그림이라 "입력 중" 테두리는 바깥에서 입힌다 */}
          <div
            className={`relative mt-l mr-2xs ${answerFocused ? '[&_textarea]:border-primary-500' : ''}`}
          >
            <OnboardingHighlight show={highlightQuestion} />
            {/* key: 질문 번호가 바뀌면 카드를 새로 만든다. 카드는 처음 열 때 답이 없는 첫 질문을 보여 준다 */}
            <QuestionCards
              key={questionStep}
              questions={QUESTIONS}
              answerOf={(question) => ({
                answer: question.order === 1 ? answer : '',
                skipped: false,
              })}
              onChange={() => {}}
              readOnly={false}
            />
          </div>

          <div className="mt-xl grid h-[42px] place-items-center rounded-m bg-primary-500 text-button font-semibold text-white">
            기록 완료하기
          </div>
        </div>
      </div>
    </div>
  )
}

// 입력칸 모양. 입력 중이면 파란 테두리와 깜빡이는 글자 커서를 보여 준다.
function TextBox({
  value,
  focused,
  className,
}: {
  value: string
  focused: boolean
  className: string
}) {
  return (
    <div
      className={`flex rounded-m border bg-white px-m text-body2 ${
        focused ? 'border-primary-500' : 'border-gray-400'
      } ${value || focused ? 'text-black-500' : 'text-gray-500'} ${className}`}
    >
      <span>
        {value}
        {focused && (
          <span className="ml-[1px] inline-block h-[18px] w-[2px] animate-pulse bg-black-500 align-middle" />
        )}
        {!value && !focused && '짧은 메모를 입력해 주세요.'}
      </span>
    </div>
  )
}
