import { Link, useSearchParams } from 'react-router'
import InsightBanner from '../components/InsightBanner'
import InsightList from '../components/InsightList'

// 인사이트 화면. 주소에 날짜가 있으면(/insights?date=2026-11-02) 그 주의 리포트, 없으면 인사이트 홈이다.
export default function InsightPage() {
  const [searchParams] = useSearchParams()
  const reportDate = searchParams.get('date')

  if (reportDate) {
    // TODO(다음 단계 ② 리포트, 시안 4-2): 이 임시 안내를 주간 리포트 화면으로 바꾼다.
    return (
      <div className="px-2xl py-5xl text-center">
        <p className="text-body1 text-black-300">
          {reportDate} 주간 리포트 화면은 다음 단계에서 만들어요.
        </p>
        <Link to="/insights" className="mt-m inline-block text-body2 text-primary-600 underline">
          인사이트 목록으로
        </Link>
      </div>
    )
  }

  return (
    // 여백은 시안(1440px) 좌표 기준: 상단 바 아래 28, 왼쪽 40, 오른쪽 60, 카드 사이 29
    <div className="flex flex-col gap-[29px] pt-[28px] pr-[60px] pb-3xl pl-2xl">
      <InsightBanner />
      <InsightList />
    </div>
  )
}
