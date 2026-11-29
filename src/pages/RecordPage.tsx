import { useSearchParams } from 'react-router'
import Calendar from '../components/Calendar'
import RecordEditor from '../components/RecordEditor'
import { addDays, formatLongDate, getTodayInSeoul } from '../lib/date'

// 기록 화면: 왼쪽 캘린더 + 오른쪽 그날의 기록. 시안: docs/design/screens/2-record/2-1-record.svg
export default function RecordPage() {
  // 보고 있는 날짜는 주소(/record?date=2026-11-09)에 둔다. 날짜를 바꾸는 것도 "화면 이동"이 되어,
  // 저장 안 된 내용이 있으면 먼저 저장하고 넘어간다. 알림을 눌러 들어올 때도 이 주소를 쓴다.
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedDate = searchParams.get('date')
  const selectedDate =
    requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : getTodayInSeoul()
  // replace: 날짜를 넘길 때마다 "뒤로 가기" 기록이 쌓이지 않게 한다.
  const selectDate = (date: string) => setSearchParams({ date }, { replace: true })

  return (
    // 여백은 시안(1440px) 좌표 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80, 칸 사이 24
    <div className="flex items-start gap-l pt-xl pr-5xl pb-5xl pl-xl">
      <div className="shrink-0">
        {/* key: 화살표로 날짜를 넘겨 다른 달이 되면 캘린더도 그 달을 보여 주게 새로 만든다 */}
        <Calendar
          key={selectedDate.slice(0, 7)}
          selectedDate={selectedDate}
          onSelect={selectDate}
        />
      </div>

      <section className="flex min-w-0 flex-1 flex-col rounded-m bg-white px-xl pt-l pb-l">
        <div className="flex items-center justify-between pr-l pl-[20px]">
          <DayButton
            label="이전 날"
            path="M14.333 16.667L9.667 12L14.333 7.333"
            onClick={() => selectDate(addDays(selectedDate, -1))}
          />
          <h2 className="text-h3 font-semibold text-black">{formatLongDate(selectedDate)}</h2>
          <DayButton
            label="다음 날"
            path="M9.667 7.333L14.333 12L9.667 16.667"
            onClick={() => selectDate(addDays(selectedDate, 1))}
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
