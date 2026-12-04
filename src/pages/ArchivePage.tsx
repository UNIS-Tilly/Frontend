import ArchiveCalendar from '../components/ArchiveCalendar'
import ArchiveDetail from '../components/ArchiveDetail'
import DateHeader from '../components/DateHeader'
import { useSelectedDate } from '../hooks/useSelectedDate'

// 아카이브 화면: 왼쪽 달력(기록한 날짜 표시) + 오른쪽 선택한 날짜의 기록(읽기 전용).
// 시안: docs/design/screens/3-archive/. 처음 선택은 오늘이다.
export default function ArchivePage() {
  const [selectedDate, selectDate] = useSelectedDate()

  return (
    // 여백은 시안(1440px, 2026-12-03 시작 위치 통일) 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80, 칸 사이 24
    // 창이 1180px 보다 좁으면(max-compact:) 오른쪽 여백도 왼쪽과 같은 32로 줄인다.
    // flex-wrap: 창이 좁아 기록 칸이 480px 보다 좁아지면 기록 칸을 캘린더 아래 줄로 내린다(창 약 968px 미만, 2026-12-04).
    //   기준을 창 폭이 아니라 칸의 최소 폭(min-w)으로 정해서, 자리가 모자랄 때만 바뀐다.
    <div className="flex flex-wrap items-start gap-l pt-xl pr-5xl pb-5xl pl-xl max-compact:pr-xl">
      <div className="shrink-0">
        {/* key: 화살표로 날짜를 넘겨 다른 달이 되면 달력도 그 달을 보여 주게 새로 만든다 */}
        <ArchiveCalendar
          key={selectedDate.slice(0, 7)}
          selectedDate={selectedDate}
          onSelect={selectDate}
        />
      </div>

      <section className="flex min-w-[480px] flex-1 flex-col rounded-m bg-white px-xl pt-l pb-l">
        <DateHeader date={selectedDate} onChange={selectDate} />
        <ArchiveDetail key={selectedDate} date={selectedDate} />
      </section>
    </div>
  )
}
