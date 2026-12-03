import { useScene, type SceneStep } from '../../hooks/useScene'
import type { Task } from '../../types/task'
import Calendar from '../Calendar'
import { LevelCardFrame, LevelContent } from '../LevelCard'
import { RecordIcon } from '../MenuIcons'
import { RecommendedActionFrame } from '../RecommendedActionCard'
import TaskItem from '../TaskItem'
import OnboardingStage from './OnboardingStage'
import OnboardingTaskModal, { type OpenList } from './OnboardingTaskModal'
import { click, moveCursor, typeText, type CursorState } from './sceneSteps'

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

// 시간표 (밀리초). 좌표는 1440×900 화면 기준
const STEPS: SceneStep<State>[] = [
  moveCursor(500, 752, 750),
  ...click<State>(1150, 752, 750, { modalOpen: true }),
  moveCursor(1650, 720, 377),
  ...click<State>(2300, 720, 377, { titleFocused: true }),
  ...typeText<State>(2650, NEW_TASK.title, (title) => ({ title })),
  moveCursor(3750, 720, 483),
  ...click<State>(4400, 720, 483, { titleFocused: false, calendarDate: DAY }),
  moveCursor(4900, 766, 553),
  ...click<State>(5550, 766, 553, { calendarDate: '2026-12-01' }),
  moveCursor(6050, 609, 639),
  ...click<State>(6700, 609, 639, { calendarDate: null, date: '2026-12-01' }),
  moveCursor(7200, 556, 547),
  ...click<State>(7850, 556, 547, { openList: 'amPm' }),
  moveCursor(8300, 556, 608),
  ...click<State>(8950, 556, 608, { openList: null, amPm: true }),
  moveCursor(9400, 710, 547),
  ...click<State>(10050, 710, 547, { openList: 'hour' }),
  { at: 10500, change: { scrolled: true } },
  moveCursor(10850, 710, 793),
  ...click<State>(11500, 710, 793, { openList: null, hour: true, scrolled: false }),
  moveCursor(12000, 874, 547),
  ...click<State>(12650, 874, 547, { openList: 'minute' }),
  { at: 13100, change: { scrolled: true } },
  moveCursor(13450, 874, 747),
  ...click<State>(14100, 874, 747, { openList: null, minute: true, scrolled: false }),
  moveCursor(14600, 880, 616),
  ...click<State>(15250, 880, 616, { modalOpen: false, added: true }),
  moveCursor(16000, 1120, 520),
]
const DURATION = 18500 // 마지막 모습을 잠시 보여 주고 처음부터 반복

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
            <span className="mr-[60px] ml-auto w-[200px] text-center">마감 기한</span>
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
          <div className="mt-auto flex gap-s">
            <span className="flex h-[34px] items-center gap-[7px] rounded-full bg-primary-500 px-m text-button font-semibold text-white">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" className="size-4">
                <path d="M8 13.333V2.667M2.667 8H13.333" strokeWidth={2} strokeLinecap="round" />
              </svg>
              할 일 추가하기
            </span>
            <span className="flex h-[34px] items-center gap-[7px] rounded-full bg-primary-100 px-m text-button font-semibold text-primary-600">
              <RecordIcon className="size-4" />
              경험 기록하기
            </span>
          </div>
        </div>
      </div>

      {scene.modalOpen && <OnboardingTaskModal {...scene} />}
    </OnboardingStage>
  )
}
