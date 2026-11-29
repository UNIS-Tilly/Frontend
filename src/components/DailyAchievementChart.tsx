import type { DayOfWeek, InsightReport } from '../types/insight'

const DAY_NAMES: Record<DayOfWeek, string> = {
  MON: '월',
  TUE: '화',
  WED: '수',
  THU: '목',
  FRI: '금',
  SAT: '토',
  SUN: '일',
}

const TICKS = [100, 75, 50, 25, 0] // 세로 눈금(%)

// 리포트의 첫 번째 그래프: 요일별 완료율 막대. 시안: 4-2-insight-report.svg 왼쪽 카드 (534×356)
// 막대 몇 개라 그래프 라이브러리 없이 div 높이(%)로 그린다.
export default function DailyAchievementChart({
  achievement,
}: {
  achievement: InsightReport['weeklyAchievement']
}) {
  const { totalCount, completedCount, days } = achievement
  // 월~금은 항상, 토·일은 할 일이 있었던 주에만 그린다. (2026-11-30 결정)
  const shownDays = days.filter(
    (day) => (day.dayOfWeek !== 'SAT' && day.dayOfWeek !== 'SUN') || day.totalCount > 0,
  )

  return (
    <section className="h-[356px] rounded-m bg-white p-l">
      <h3 className="text-h3 font-semibold text-black-500">이번 주 업무 흐름</h3>
      <p className="mt-2xs text-body2 text-black-300">
        {totalCount > 0
          ? `이번 주는 ${totalCount}개 업무 중 ${completedCount}개를 완료했어요.`
          : '이번 주에는 등록한 업무가 없어요.'}
      </p>

      {/* 그래프 영역: 위쪽 선이 100%, 아래쪽 선이 0% (높이 180) */}
      <div className="relative mt-xl h-[180px]">
        {TICKS.map((tick) => (
          <div
            key={tick}
            aria-hidden="true"
            className="absolute inset-x-0 h-0"
            style={{ bottom: `${tick}%` }}
          >
            <span className="absolute left-0 -translate-y-1/2 text-caption font-normal text-black-300">
              {tick}%
            </span>
            <span className="absolute right-0 left-[54px] border-t border-dashed border-gray-500/40" />
          </div>
        ))}

        <ul className="absolute inset-y-0 right-[20px] left-[66px] flex">
          {shownDays.map((day) => {
            const percent = day.totalCount > 0 ? (day.completedCount / day.totalCount) * 100 : 0
            return (
              <li key={day.date} className="relative flex flex-1 items-end justify-center">
                <div
                  title={`${day.completedCount}/${day.totalCount}`}
                  className="w-6 rounded-[3.5px] bg-linear-to-b from-primary-500/40 to-primary-500 to-75%"
                  style={{ height: `${percent}%` }}
                />
                <span className="absolute top-full mt-m text-body3 text-black-300">
                  {DAY_NAMES[day.dayOfWeek]}
                  {/* 화면을 읽어 주는 도구를 위한 값 */}
                  <span className="sr-only">
                    요일: {day.totalCount}개 중 {day.completedCount}개 완료
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
