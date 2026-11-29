import type { DropdownOption } from '../components/Dropdown'

// 시간 선택 드롭다운(오전/오후 · 시 · 분)의 선택지. 할 일 추가 모달의 마감 시간, 가입 화면의 퇴근 시간에서 같이 쓴다.
// 디자이너 전언(2026-11-26): 시는 1~12시, 분은 5분 단위(0·5·…·55분)
export const AM_PM_OPTIONS: DropdownOption[] = [
  { value: 'AM', label: '오전' },
  { value: 'PM', label: '오후' },
]
export const HOUR_OPTIONS: DropdownOption[] = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1}시`,
}))
export const MINUTE_OPTIONS: DropdownOption[] = Array.from({ length: 12 }, (_, index) => ({
  value: String(index * 5),
  label: `${index * 5}분`,
}))

// 오전/오후 + 시 + 분 → 서버 형식 'HH:mm'. (오전 12시 = 00시, 오후 12시 = 12시)
export function toTimeString(amPm: string, hour: string, minute: string): string {
  const hour24 = (Number(hour) % 12) + (amPm === 'PM' ? 12 : 0)
  return `${String(hour24).padStart(2, '0')}:${minute.padStart(2, '0')}`
}

// '18:00' → '오후 6시', '09:30' → '오전 9시 30분'  (환경 설정의 퇴근 시간 표시)
export function formatKoreanTime(time: string): string {
  const { amPm, hour, minute } = parseTimeString(time)
  const minuteText = minute === '0' ? '' : ` ${minute}분`
  return `${amPm === 'AM' ? '오전' : '오후'} ${hour}시${minuteText}`
}

// '18:00' 에서 30분 전 → '17:30'. 자정보다 앞으로 넘어가면 '00:00' (기록 완료를 열어 주는 시각 계산)
export function subtractMinutes(time: string, minutes: number): string {
  const [hour, minute] = time.split(':').map(Number)
  const total = Math.max(0, hour * 60 + minute - minutes)
  const hh = String(Math.floor(total / 60)).padStart(2, '0')
  const mm = String(total % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

// toTimeString 의 반대: '14:05' → 드롭다운 값 { amPm: 'PM', hour: '2', minute: '5' } (할 일 수정 때 칸 채우기)
export function parseTimeString(time: string) {
  const [hour24, minute] = time.split(':').map(Number)
  return {
    amPm: hour24 < 12 ? 'AM' : 'PM',
    hour: String(hour24 % 12 || 12), // 0시와 12시는 "12시"로 보여 준다
    minute: String(minute),
  }
}
