import { useScene, type SceneStep } from '../hooks/useScene'
import type { Task } from '../types/task'
import Calendar from './Calendar'
import { LevelCardFrame, LevelContent } from './LevelCard'
import OnboardingStage, { type CursorState } from './OnboardingStage'
import OnboardingTaskModal, { type OpenList } from './OnboardingTaskModal'
import { RecommendedActionFrame } from './RecommendedActionCard'
import TaskItem from './TaskItem'

// 온보딩 1번 장면: 홈에서 할 일을 추가한다.
// 참고 영상: 기획이 준 화면 녹화(할 일 추가). 서버를 부르지 않고 아래 예시 데이터만 쓴다.

const DAY = '2026-11-09' // 예시 화면의 "오늘"

function exampleTask(
  id: number,
  title: string,
  dueDate: string | null,
  dueInDays: number | null,
  completed = false,
): Task {
  return { id, title, date: DAY, dueDate, completed, completedDate: null, memo: null, dueInDays }
}

const TODO_TASKS = [
  exampleTask(1, '서비스 키컬러 정의 및 컴포넌트 제작', '2026-11-13T16:00:00', 4),
  exampleTask(2, '주간 회의 자료 수합 및 자료 정리', '2026-11-11T11:00:00', 2),
  exampleTask(3, '기획 문서 전달 요청 및 기한 확인', null, null),
]
const NEW_TASK = exampleTask(6, '디자인 회의 참석', '2026-12-01T10:30:00', 22)
const DONE_TASKS = [
  exampleTask(4, '경쟁사 서비스 조사 및 비교 표 정리', '2026-11-09T11:00:00', 0, true),
  exampleTask(5, '기획·디자인팀 회의 (15:00)', null, null, true),
]

type State = {
  cursor: CursorState
  modalOpen: boolean
  title: string
  titleFocused: boolean
  calendarDate: string | null
  date: string | null
  amPm: boolean
  hour: boolean
  minute: boolean
  openList: OpenList
  scrolled: boolean
  added: boolean // 새 할 일이 목록에 들어간 상태
}

const INITIAL: State = {
  cursor: { x: 1060, y: 520, pressed: false },
  modalOpen: false,
  title: '',
  titleFocused: false,
  calendarDate: null,
  date: null,
  amPm: false,
  hour: false,
  minute: false,
  openList: null,
  scrolled: false,
  added: false,
}

// 커서를 옮긴다
const move = (at: number, x: number, y: number): SceneStep<State> => ({
  at,
  change: { cursor: { x, y, pressed: false } },
})
// 커서가 (x, y)에서 누르고, 그 순간 change 가 일어난다
const click = (at: number, x: number, y: number, change: Partial<State>): SceneStep<State>[] => [
  { at, change: { cursor: { x, y, pressed: true } } },
  { at: at + 150, change: { ...change, cursor: { x, y, pressed: false } } },
]
// 한 글자씩 입력한다
const type = (at: number, text: string): SceneStep<State>[] =>
  [...text].map((_, index) => ({
    at: at + index * 90,
    change: { title: text.slice(0, index + 1) },
  }))

// 시간표 (밀리초). 좌표는 1440×900 화면 기준
const STEPS: SceneStep<State>[] = [
  move(400, 752, 750),
  ...click(800, 752, 750, { modalOpen: true }),
  move(1200, 720, 377),
  ...click(1550, 720, 377, { titleFocused: true }),
  ...type(1850, NEW_TASK.title),
  move(2900, 720, 483),
  ...click(3250, 720, 483, { titleFocused: false, calendarDate: DAY }),
  move(3650, 766, 553),
  ...click(4000, 766, 553, { calendarDate: '2026-12-01' }),
  move(4350, 609, 639),
  ...click(4700, 609, 639, { calendarDate: null, date: '2026-12-01' }),
  move(5000, 556, 547),
  ...click(5300, 556, 547, { openList: 'amPm' }),
  move(5550, 556, 608),
  ...click(5850, 556, 608, { openList: null, amPm: true }),
  move(6100, 710, 547),
  ...click(6400, 710, 547, { openList: 'hour' }),
  { at: 6700, change: { scrolled: true } },
  move(6900, 710, 793),
  ...click(7250, 710, 793, { openList: null, hour: true, scrolled: false }),
  move(7500, 874, 547),
  ...click(7800, 874, 547, { openList: 'minute' }),
  { at: 8100, change: { scrolled: true } },
  move(8300, 874, 747),
  ...click(8650, 874, 747, { openList: null, minute: true, scrolled: false }),
  move(8950, 880, 616),
  ...click(9350, 880, 616, { modalOpen: false, added: true }),
  move(9900, 1120, 520),
]
const DURATION = 12000 // 마지막 모습을 잠시 보여 주고 처음부터 반복

export default function OnboardingHomeScene() {
  const scene = useScene(INITIAL, STEPS, DURATION)
  const tasks = [...TODO_TASKS, ...(scene.added ? [NEW_TASK] : []), ...DONE_TASKS]

  return (
    <OnboardingStage menu="홈" cursor={scene.cursor}>
      {/* 아래 배치는 HomePage 와 같다 */}
      <div className="flex items-start gap-[30px] pt-[21px] pr-[60px] pl-[49px]">
        <div className="flex shrink-0 flex-col gap-l">
          <Calendar selectedDate={DAY} onSelect={() => {}} />
          <RecommendedActionFrame>
            <p className="text-body3 break-keep text-black-500">
              조사 업무를 시작하기 전에 비교 기준을 먼저 정의해 보기
            </p>
          </RecommendedActionFrame>
          <LevelCardFrame>
            <LevelContent level={1} />
          </LevelCardFrame>
        </div>

        {/* 할 일 카드: TaskChecklist 와 같은 모양 */}
        <div className="flex min-h-[696px] flex-1 flex-col rounded-m bg-white px-xl pt-l pb-xl">
          <div className="flex items-center justify-between">
            <span className="text-h3 font-semibold">11월 9일 (월)</span>
            <div className="flex items-center gap-s text-body3 text-black-300">
              <span>
                {DONE_TASKS.length}/{tasks.length} 완료
              </span>
              <div className="h-[7px] w-[160px] overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-primary-500"
                  style={{ width: `${(DONE_TASKS.length / tasks.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="mt-xl flex h-10 items-center border-b-2 border-gray-400 text-body3 text-black-300">
            <span className="w-[310px] text-center">할 일</span>
            <span className="ml-[43px] w-[316px] text-center">마감 기한</span>
          </div>
          <ul className="mt-[11px]">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={() => {}}
                onEdit={() => {}}
                onMoveToTomorrow={() => {}}
                onDelete={() => {}}
              />
            ))}
          </ul>
          <span className="mt-auto flex h-[34px] w-fit items-center gap-[7px] rounded-full bg-primary-500 px-m text-button font-semibold text-white">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" className="size-4">
              <path d="M8 13.333V2.667M2.667 8H13.333" strokeWidth={2} strokeLinecap="round" />
            </svg>
            할 일 추가하기
          </span>
        </div>
      </div>

      {scene.modalOpen && <OnboardingTaskModal {...scene} />}
    </OnboardingStage>
  )
}
