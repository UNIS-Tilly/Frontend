import { useSearchParams } from 'react-router'
import InsightBanner from '../components/InsightBanner'
import InsightList from '../components/InsightList'
import InsightReportView from '../components/InsightReportView'

// 인사이트 화면. 주소에 날짜가 있으면(/insights?date=2026-11-02) 그 주의 리포트, 없으면 인사이트 홈이다.
export default function InsightPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('date')

  if (requested && /^\d{4}-\d{2}-\d{2}$/.test(requested)) {
    return (
      // key: 다른 주로 옮기면 화면을 새로 만들어, 앞 주의 상태가 섞이지 않게 한다.
      <InsightReportView
        key={requested}
        date={requested}
        // replace: 주를 넘길 때마다 "뒤로 가기" 기록이 쌓이지 않게 한다.
        onChangeDate={(date) => setSearchParams({ date }, { replace: true })}
      />
    )
  }

  return (
    // 여백은 시안(1440px, 2026-12-03 시작 위치 통일) 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80, 카드 사이 24
    // 창이 1180px 보다 좁으면(max-compact:) 오른쪽 여백도 왼쪽과 같은 32로 줄인다.
    <div className="flex flex-col gap-l pt-xl pr-5xl max-compact:pr-xl pb-3xl pl-xl">
      <InsightBanner />
      <InsightList />
    </div>
  )
}
