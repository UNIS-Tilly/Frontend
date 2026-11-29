import { formatWeekRange } from '../../lib/date'
import DailyAchievementChart from '../DailyAchievementChart'
import InsightFindings from '../InsightFindings'
import WeeklyFlowChart from '../WeeklyFlowChart'
import { EXAMPLE_REPORT, EXAMPLE_WEEK } from './exampleReport'

// 온보딩 장면에서 보여 주는 "주간 리포트 화면" 그림. 배치는 InsightReportView 와 같고,
// 그래프와 카드는 진짜 부품을 그대로 쓴다. 그래서 "추천 행동"도 실제 화면처럼 문구만 보인다.
// (참고 영상의 체크박스·"다음 주 업무에 반영하기"는 없어진 기능이라 만들지 않는다. 2026-11-30 결정)

// 각 카드가 위쪽에 오도록 화면 내용을 올리는 높이 (1440×900 화면 기준)
const SCROLL = { top: 0, strengths: 553, actions: 1212 }

// 강조할 때 카드에 입히는 파란 테두리. 진짜 부품을 고치지 않으려고 바깥에서 몇 번째 카드인지로 고른다.
const HIGHLIGHT = {
  none: '',
  strengths:
    '[&>section:nth-of-type(1)]:outline-primary-500 [&>section:nth-of-type(1)]:ring-4 [&>section:nth-of-type(1)]:ring-primary-200',
  actions:
    '[&>section:nth-of-type(3)]:outline-primary-500 [&>section:nth-of-type(3)]:ring-4 [&>section:nth-of-type(3)]:ring-primary-200',
}

type Props = {
  grown: boolean // 그래프 막대가 올라온 상태
  scroll: keyof typeof SCROLL
  highlight: keyof typeof HIGHLIGHT
}

export default function OnboardingInsightScreen({ grown, scroll, highlight }: Props) {
  const report = EXAMPLE_REPORT

  return (
    // 상단 바 아래의 남은 높이(900 - 82)만 보이고, 안의 내용이 올라간다
    <div className="h-[818px] overflow-hidden">
      <div
        className="flex flex-col pt-xl pr-[44px] pb-5xl pl-[46px] transition-transform duration-700 ease-in-out"
        style={{ transform: `translateY(-${SCROLL[scroll]}px)` }}
      >
        <p className="text-center text-h2 font-semibold text-black-500">
          ‹&emsp;&emsp;{formatWeekRange(EXAMPLE_WEEK.start, EXAMPLE_WEEK.end)} ({EXAMPLE_WEEK.label}
          )&emsp;&emsp;›
        </p>
        <div className="mt-[34px] text-center">
          <p className="text-h3 font-semibold text-black-500">{report.title}</p>
          <p className="mt-[6px] text-body2 text-black-300">{report.subtitle}</p>
        </div>

        <div className="mt-[38px] grid grid-cols-2 gap-[26px]">
          {/* 막대의 높이를 0으로 눌러 두었다가 풀면, 아래에서 위로 올라온다 */}
          <div
            className={`[&_li>div]:transition-[height] [&_li>div]:duration-1000 ${grown ? '' : '[&_li>div]:h-0!'}`}
          >
            <DailyAchievementChart achievement={report.weeklyAchievement} />
          </div>
          <div
            className={`[&_li>div>div]:transition-[height] [&_li>div>div]:duration-1000 ${grown ? '' : '[&_li>div>div]:h-0!'}`}
          >
            <WeeklyFlowChart weeks={report.weeklyFlow} weekStart={EXAMPLE_WEEK.start} />
          </div>
        </div>

        <div
          className={`mt-l flex flex-col gap-l [&>section]:outline-2 [&>section]:outline-transparent [&>section]:transition-all [&>section]:duration-500 ${HIGHLIGHT[highlight]}`}
        >
          <InsightFindings report={report} />
        </div>
      </div>
    </div>
  )
}
