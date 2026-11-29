import { addDays, formatLongDate } from '../lib/date'

type Props = {
  date: string
  onChange: (date: string) => void
}

// 오른쪽 카드 위의 날짜 제목과 ‹ › 버튼(하루씩 이동). 기록·아카이브 화면에서 같이 쓴다.
export default function DateHeader({ date, onChange }: Props) {
  return (
    <div className="flex items-center justify-between pr-l pl-[20px]">
      <DayButton
        label="이전 날"
        path="M14.333 16.667L9.667 12L14.333 7.333"
        onClick={() => onChange(addDays(date, -1))}
      />
      <h2 className="text-h3 font-semibold text-black">{formatLongDate(date)}</h2>
      <DayButton
        label="다음 날"
        path="M9.667 7.333L14.333 12L9.667 16.667"
        onClick={() => onChange(addDays(date, 1))}
      />
    </div>
  )
}

function DayButton({ label, path, onClick }: { label: string; path: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-6 cursor-pointer place-items-center text-black-300"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
