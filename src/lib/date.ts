// 날짜는 앱 전체에서 'YYYY-MM-DD' 문자열로 다룬다. (백엔드와 같은 규칙, 타임존 Asia/Seoul)
// Date 객체를 문자열로 바꿀 때 toISOString() 을 쓰면 UTC 기준이라 날짜가 하루 어긋날 수 있어서,
// 연·월·일 숫자로 직접 문자열을 만든다.

export type DateParts = { year: number; month: number; day: number } // month 는 1~12

export function toDateString(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${mm}-${dd}`
}

export function parseDateString(dateString: string): DateParts {
  const [year, month, day] = dateString.split('-').map(Number)
  return { year, month, day }
}

const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function getWeekdayName(dateString: string): string {
  const { year, month, day } = parseDateString(dateString)
  return WEEKDAY_NAMES[new Date(year, month - 1, day).getDay()]
}

// '2026-11-09' → '11월 9일 (월)'  (홈 체크리스트 제목)
export function formatLongDate(dateString: string): string {
  const { month, day } = parseDateString(dateString)
  return `${month}월 ${day}일 (${getWeekdayName(dateString)})`
}

// '2026-12-01' → '2026년 12월 1일'  (할 일 추가 모달의 마감 날짜 칸)
export function formatFullDate(dateString: string): string {
  const { year, month, day } = parseDateString(dateString)
  return `${year}년 ${month}월 ${day}일`
}

// '2026-11-13' → '11/13 (금)'  (마감 기한 표시)
export function formatShortDate(dateString: string): string {
  const { month, day } = parseDateString(dateString)
  return `${month}/${day} (${getWeekdayName(dateString)})`
}

// ('2026-11-02', '2026-11-08') → '2026. 11. 2 - 11. 8'  (인사이트 목록의 기간. 해가 바뀌면 끝에도 연도를 붙인다)
export function formatPeriod(start: string, end: string): string {
  const a = parseDateString(start)
  const b = parseDateString(end)
  const endYear = a.year === b.year ? '' : `${b.year}. `
  return `${a.year}. ${a.month}. ${a.day} - ${endYear}${b.month}. ${b.day}`
}

// ('2026-10-19', '2026-10-25') → '2026.10.19 – 10.25'  (주간 리포트 제목. 해가 바뀌면 끝에도 연도를 붙인다)
export function formatWeekRange(start: string, end: string): string {
  const a = parseDateString(start)
  const b = parseDateString(end)
  const endYear = a.year === b.year ? '' : `${b.year}.`
  return `${a.year}.${a.month}.${a.day} – ${endYear}${b.month}.${b.day}`
}

// '2026-11-13T16:00:00' → '2026-11-13'  (일시에서 날짜 부분만)
export function getDatePart(dateTime: string): string {
  return dateTime.slice(0, 10)
}

// '2026-11-13T16:00:00' → '11/13 (금) 16:00'  (할 일의 마감 일시 표시)
export function formatDueDateTime(dateTime: string): string {
  const time = dateTime.slice(11, 16) // 'HH:mm'
  return `${formatShortDate(getDatePart(dateTime))} ${time}`
}

// from → to 까지 며칠 남았는지. to 가 더 뒤면 양수, 같으면 0, 앞이면 음수.
// Date.UTC 를 쓰는 이유: 서머타임 같은 시간대 영향 없이 "날짜 차이"만 정확히 구하기 위해서다.
export function diffInDays(from: string, to: string): number {
  const a = parseDateString(from)
  const b = parseDateString(to)
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.round(
    (Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / msPerDay,
  )
}

// '2026-11-30' + 1 → '2026-12-01'  (할 일 "내일 하기")
// Date 가 월말·연말 넘김을 알아서 계산해 준다.
export function addDays(dateString: string, days: number): string {
  const { year, month, day } = parseDateString(dateString)
  const result = new Date(year, month - 1, day + days)
  return toDateString(result.getFullYear(), result.getMonth() + 1, result.getDate())
}

// 알림 시각 표시. '2026-11-28T10:00:00'(서울 시간) → '방금 전' / '5분 전' / '1시간 전' / '어제' / '2일 전'
export function formatTimeAgo(dateTime: string): string {
  // 서버 시각에는 시간대 표시가 없어서 '+09:00'(서울)을 붙여 해석한다.
  const elapsedMs = Date.now() - new Date(`${dateTime}+09:00`).getTime()
  const minutes = Math.floor(elapsedMs / 60_000)
  if (minutes < 1) return '방금 전'
  if (minutes < 60) return `${minutes}분 전`

  // 1시간이 넘으면 달력 날짜로 나눈다. (오늘 / 어제 / 그 이전)
  const days = diffInDays(getDatePart(dateTime), getTodayInSeoul())
  if (days === 0) return `${Math.floor(minutes / 60)}시간 전`
  if (days === 1) return '어제'
  return `${days}일 전`
}

// 사용자가 어느 나라에 있든 "오늘"은 서울 기준으로 계산한다.
// 'en-CA' 로케일은 날짜를 YYYY-MM-DD 모양으로 돌려주는 점을 이용한다.
export function getTodayInSeoul(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date())
}
