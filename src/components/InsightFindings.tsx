import type { ReactNode } from 'react'
import { useMe } from '../hooks/useMe'
import type { InsightReport } from '../types/insight'

// 리포트 아래쪽의 세 카드: 발견한 강점 / 보완해 볼 부분 / 다음 주 추천 행동.
// 시안: 4-2-insight-report.svg. 근거 기록·태그는 시안에 없어 보여 주지 않는다. (2026-11-30 결정)
export default function InsightFindings({ report }: { report: InsightReport }) {
  const nickname = useMe().data?.nickname

  return (
    <>
      <FindingCard
        title="발견한 강점"
        description={`${nickname ? `${nickname}님의 ` : ''}기록에서 직무에 맞는 강점을 발견했어요.`}
      >
        {report.strengths.map((strength) => (
          <li key={strength.id} className="rounded-m bg-primary-100 px-l py-m">
            <h4 className="text-body2 text-primary-600">{strength.title}</h4>
            <p className="mt-2xs text-body3 text-black-300">{strength.description}</p>
          </li>
        ))}
      </FindingCard>

      <FindingCard
        // 2차 피드백(2026-12-06): 기록 보완뿐 아니라 업무 조언도 나와서 제목을 "기록에서 보완할 부분" → "보완해 볼 부분"으로 바꿨다
        title="보완해 볼 부분"
        description="역량이 부족하다는 뜻이 아니에요. 현재 기록만으로는 충분히 설명하기 어려운 부분이에요."
      >
        {report.improvements.map((improvement) => (
          <li key={improvement.id} className="rounded-m bg-gray-100 px-l py-m">
            <h4 className="text-body2 text-black-500">{improvement.title}</h4>
            <p className="mt-2xs text-body3 text-black-300">{improvement.description}</p>
          </li>
        ))}
      </FindingCard>

      {/* 시안의 체크박스와 "다음 주 업무에 반영하기"는 백엔드에서 없어진 기능이라 문구만 보여 준다. (2026-11-30 결정) */}
      <FindingCard title="다음 주 추천 행동" description="다음 주에 실천해 볼 행동이에요.">
        {report.actions.map((action) => (
          <li
            key={action.id}
            className="rounded-m border border-gray-400 px-[23px] py-[16px] text-body1 text-black-500"
          >
            {action.text}
          </li>
        ))}
      </FindingCard>
    </>
  )
}

// 흰 카드 + 제목 + 설명 + 항목 목록
function FindingCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-m bg-white px-xl py-l">
      <h3 className="text-h3 font-semibold text-black-500">{title}</h3>
      <p className="mt-xs text-body2 text-black-300">{description}</p>
      <ul className="mt-m flex flex-col gap-s">{children}</ul>
    </section>
  )
}
