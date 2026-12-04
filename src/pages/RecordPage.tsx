import Calendar from '../components/Calendar'
import DateHeader from '../components/DateHeader'
import RecordEditor from '../components/RecordEditor'
import { useSelectedDate } from '../hooks/useSelectedDate'

// 기록 화면: 왼쪽 캘린더 + 오른쪽 그날의 기록. 시안: docs/design/screens/2-record/2-1-record.svg
export default function RecordPage() {
  // 보고 있는 날짜는 주소(/record?date=2026-11-09)에 둔다. 날짜를 바꾸는 것도 "화면 이동"이 되어,
  // 저장 안 된 내용이 있으면 먼저 저장하고 넘어간다. 알림을 눌러 들어올 때도 이 주소를 쓴다.
  const [selectedDate, selectDate] = useSelectedDate()

  return (
    // 여백은 시안(1440px, 2026-12-03 시작 위치 통일) 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80, 칸 사이 24
    // 창이 1180px 보다 좁으면(max-compact:) 오른쪽 여백도 왼쪽과 같은 32로 줄인다.
    // flex-wrap: 창이 좁아 기록 칸이 480px 보다 좁아지면 기록 칸을 캘린더 아래 줄로 내린다(창 약 968px 미만, 2026-12-04).
    //   기준을 창 폭이 아니라 칸의 최소 폭(min-w)으로 정해서, 자리가 모자랄 때만 바뀐다.
    <div className="flex flex-wrap items-start gap-l pt-xl pr-5xl pb-5xl pl-xl max-compact:pr-xl">
      <div className="shrink-0">
        {/* key: 화살표로 날짜를 넘겨 다른 달이 되면 캘린더도 그 달을 보여 주게 새로 만든다 */}
        <Calendar
          key={selectedDate.slice(0, 7)}
          selectedDate={selectedDate}
          onSelect={selectDate}
        />
      </div>

      <section className="flex min-w-[480px] flex-1 flex-col rounded-m bg-white px-xl pt-l pb-l">
        <DateHeader date={selectedDate} onChange={selectDate} />

        {/* key: 날짜가 바뀌면 입력칸을 새로 만들어 다른 날의 입력이 섞이지 않게 한다 */}
        <RecordEditor key={selectedDate} date={selectedDate} />
      </section>
    </div>
  )
}
