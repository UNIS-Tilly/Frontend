import Calendar from '../Calendar'
import Checkbox from '../Checkbox'
import DateHeader from '../DateHeader'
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

type Props = {
  memo: string // 첫 번째 업무의 메모
  memoFocused: boolean
  highlightMemo: boolean // 첫 번째 업무에 강조 테두리
}

export default function OnboardingRecordScreen({ memo, memoFocused, highlightMemo }: Props) {
  return (
    <div className="flex items-start gap-l pt-xl pr-5xl pl-xl">
      <div className="shrink-0">
        <Calendar selectedDate={DAY} onSelect={() => {}} />
      </div>

      <div className="min-w-0 flex-1 rounded-m bg-white px-xl pt-l pb-l">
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
        <TextBox className="mt-l mr-2xs h-[120px] items-start py-m" value="" focused={false} />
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
