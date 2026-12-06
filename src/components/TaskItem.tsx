import { diffInDays, formatDueDateTime, getDatePart, getTodayInSeoul } from '../lib/date'
import type { Task } from '../types/task'
import Checkbox from './Checkbox'
import TaskMenu from './TaskMenu'

type Props = {
  task: Task
  // 체크박스를 누르면 바뀔 완료 값(현재의 반대)을 부모에게 알린다. 서버 요청은 부모(TaskChecklist)가 한다.
  onToggle: (task: Task, completed: boolean) => void
  // ⋮ 메뉴의 "수정" / "내일 하기" / "삭제". 수정 모달 열기와 서버 요청은 부모가 한다.
  onEdit: (task: Task) => void
  onMoveToTomorrow: (task: Task) => void
  onDelete: (task: Task) => void
}

// 마감 칩("D-4", "D-DAY", "D+2") 에 쓸 글자와 강조 여부를 정한다. 마감이 없으면 null.
function getDueChip(task: Task) {
  if (!task.dueDate) return null

  // 남은 일수는 서버가 "오늘" 기준으로 계산해 준다(dueInDays).
  // 다만 서버는 완료한 할 일에는 이 값을 주지 않는다. 시안(컴포넌트 시트 todo-item)은 완료 항목에도
  // D-DAY 칩을 보여주므로(시안 우선 원칙), 그때는 마감 날짜와 오늘로 프론트가 직접 계산한다.
  const daysLeft = task.dueInDays ?? diffInDays(getTodayInSeoul(), getDatePart(task.dueDate))

  // 시안에 D+n 모양이 없어서, 가장 눈에 띄는 D-DAY 와 같은 모양(파란 채움)으로 표시한다.
  if (daysLeft <= 0) {
    return { label: daysLeft === 0 ? 'D-DAY' : `D+${-daysLeft}`, strong: true }
  }
  return { label: `D-${daysLeft}`, strong: false }
}

// 체크리스트의 한 줄: 체크박스 · 업무 이름 · 마감 기한(일시 + D-n 칩)
export default function TaskItem({ task, onToggle, onEdit, onMoveToTomorrow, onDelete }: Props) {
  const chip = getDueChip(task)

  return (
    <li className="flex items-center py-[14px]">
      {/* 체크박스: button 이라 마우스 클릭과 키보드(Space/Enter) 모두 동작한다 */}
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`${task.title} 완료 여부`}
        onClick={() => onToggle(task, !task.completed)}
        className="grid shrink-0 cursor-pointer"
      >
        <Checkbox checked={task.completed} />
      </button>

      {/* 제목이 길면 "…"으로 자르지 않고 줄바꿈해서 전부 보여 준다(2026-12-07 사용자 결정). break-words: 띄어쓰기 없는 긴 글자도 칸 끝에서 꺾는다 */}
      <span
        className={`ml-s min-w-0 flex-1 text-body2 break-words ${
          task.completed ? 'text-black-300 line-through' : 'text-black-500'
        }`}
      >
        {task.title}
      </span>

      {/* 마감 기한: 시안대로 "11/13 (금) 16:00" + 칩. 마감이 없으면 "-" */}
      <div className="flex w-[200px] shrink-0 items-center justify-center gap-[17px] text-body3 text-black-300">
        {task.dueDate ? <span>{formatDueDateTime(task.dueDate)}</span> : <span>-</span>}
        {chip && (
          <span
            className={`grid h-[25px] w-[67px] place-items-center rounded-full ${
              chip.strong ? 'bg-primary-500 text-white' : 'bg-primary-100 text-primary-600'
            }`}
          >
            {chip.label}
          </span>
        )}
      </div>

      <TaskMenu
        taskTitle={task.title}
        onEdit={() => onEdit(task)}
        onMoveToTomorrow={() => onMoveToTomorrow(task)}
        onDelete={() => onDelete(task)}
      />
    </li>
  )
}
