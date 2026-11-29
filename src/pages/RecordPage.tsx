import { useState } from 'react'
import { useLocation } from 'react-router'
import Calendar from '../components/Calendar'
import RecordEditor from '../components/RecordEditor'
import { addDays, formatLongDate, getTodayInSeoul } from '../lib/date'

export default function RecordPage() {
  // 알림("오늘 기록을 아직 남기지 않았어요")을 눌러 들어오면 그 날짜가 화면 이동 정보(location.state)로 온다.
  const location = useLocation()
  const requestedDate = (location.state as { date?: string } | null)?.date

  // 홈과 같은 방식: key 가 바뀌면 화면을 새로 만들어 요청한 날짜로 시작한다.
  return (
    <RecordContent
      key={requestedDate ? location.key : 'record'}
      initialDate={requestedDate ?? getTodayInSeoul()}
    />
  )
}

// 기록 화면: 왼쪽 캘린더 + 오른쪽 그날의 기록. 시안: docs/design/screens/2-record/2-1-record.svg
function RecordContent({ initialDate }: { initialDate: string }) {
  const [selectedDate, setSelectedDate] = useState(initialDate)

  return (
    // 여백은 시안(1440px) 좌표 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80, 칸 사이 24
    <div className="flex items-start gap-l pt-xl pr-5xl pb-5xl pl-xl">
      <div className="shrink-0">
        {/* key: 화살표로 날짜를 넘겨 다른 달이 되면 캘린더도 그 달을 보여 주게 새로 만든다 */}
        <Calendar
          key={selectedDate.slice(0, 7)}
          selectedDate={selectedDate}
          onSelect={setSelectedDate}
        />
      </div>

      <section className="flex min-w-0 flex-1 flex-col rounded-m bg-white px-xl pt-l pb-l">
        <div className="flex items-center justify-between pr-l pl-[20px]">
          <DayButton
            label="이전 날"
            path="M14.333 16.667L9.667 12L14.333 7.333"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
          />
          <h2 className="text-h3 font-semibold text-black">{formatLongDate(selectedDate)}</h2>
          <DayButton
            label="다음 날"
            path="M9.667 7.333L14.333 12L9.667 16.667"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
          />
        </div>

        {/* key: 날짜가 바뀌면 입력칸을 새로 만들어 다른 날의 입력이 섞이지 않게 한다 */}
        <RecordEditor key={selectedDate} date={selectedDate} />
      </section>
    </div>
  )
}

// 날짜 제목 양옆의 ‹ › 버튼 (하루씩 이동)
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
