import type { WeeklyFlowItem } from '../types/insight'

// 직전 주와 완료한 업무 수를 비교한 설명. 비교할 주가 없으면(그 달 1주차) 빈 글이다. (2026-11-30 결정)
function describeChange(weeks: WeeklyFlowItem[], weekStart: string): string {
  const index = weeks.findIndex((week) => week.weekStart === weekStart)
  if (index < 1) return ''

  const difference = weeks[index].completedCount - weeks[index - 1].completedCount
  if (difference > 0) return '지난 주보다 더 많은 업무를 처리했어요.'
  if (difference < 0) return '지난 주보다 더 적은 업무를 처리했어요.'
  return '지난 주와 같은 수의 업무를 처리했어요.'
}

// 리포트의 두 번째 그래프: 그 달의 주별 "완료/전체" 알약 모양 막대.
// 시안: 4-2-insight-report.svg 오른쪽 카드 (534×356)
export default function WeeklyFlowChart({
  weeks,
  weekStart,
}: {
  weeks: WeeklyFlowItem[]
  weekStart: string // 지금 보고 있는 리포트의 주
}) {
  return (
    <section className="relative h-[356px] rounded-m bg-white px-xl pt-l">
      <h3 className="text-h3 font-semibold text-black-500">이번 주 업무 흐름</h3>
      {/* 설명이 없는 주에도 그래프 위치가 같도록 높이를 남긴다 */}
      <p className="mt-2xs min-h-[26px] text-body2 text-black-300">
        {describeChange(weeks, weekStart)}
      </p>

      <p className="absolute top-[42px] right-xl flex items-center gap-xs text-body3 text-black-300">
        <span aria-hidden="true" className="size-[10px] rounded-full bg-secondary-500" />
        완료한 업무
      </p>

      <ul className="mt-[23px] flex justify-center pr-m pl-[10px]">
        {weeks.map((week) => {
          const percent = week.totalCount > 0 ? (week.completedCount / week.totalCount) * 100 : 0
          return (
            <li key={week.weekStart} className="flex max-w-[111px] flex-1 flex-col items-center">
              <span className="text-body3 text-black-300">
                {week.completedCount}/{week.totalCount}
              </span>
              {/* 바깥 알약(전체) 안에 아래부터 채운다. overflow-hidden 이 아래쪽 둥근 모양을 잘라 준다 */}
              <div className="mt-[15px] flex h-[150px] w-12 flex-col justify-end overflow-hidden rounded-full bg-gray-100">
                <div className="rounded-t-l bg-secondary-500" style={{ height: `${percent}%` }} />
              </div>
              <span className="mt-m text-body3 whitespace-nowrap text-black-300">
                {week.weekLabel}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
