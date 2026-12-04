import { lazy, Suspense, useState, type ComponentType } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Calendar from '../components/Calendar'
import LevelCard from '../components/LevelCard'
import RecommendedActionCard from '../components/RecommendedActionCard'
import TaskChecklist from '../components/TaskChecklist'
import { getTodayInSeoul } from '../lib/date'

// 안내 팝업은 가입 직후 한 번만 쓰여서, 필요할 때 따로 내려받는다(lazy). 그만큼 평소 첫 화면이 가벼워진다.
// 내려받기에 실패해도(인터넷 끊김 등) 홈은 그대로 써야 하므로, 그때는 팝업만 건너뛴다.
type OnboardingProps = { onClose: () => void }
// <ComponentType<...>>: 진짜 팝업과 "건너뛰기" 둘 다 이 props 를 받는 컴포넌트라고 알려 준다.
const OnboardingModal = lazy<ComponentType<OnboardingProps>>(() =>
  import('../components/onboarding/OnboardingModal').catch(() => ({ default: SkipOnboarding })),
)
function SkipOnboarding(_props: OnboardingProps) {
  return null
}

export default function HomePage() {
  // 화면 이동 정보(location.state)로 받는 것:
  //  - date: 마감 알림을 눌러 들어오면 그 할 일의 날짜
  //  - showOnboarding: 가입을 막 마치고 들어오면 서비스 안내 팝업을 띄운다
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as { date?: string; showOnboarding?: boolean } | null
  const requestedDate = state?.date

  return (
    <>
      {/* key 가 바뀌면 React 가 화면을 새로 만든다. 홈에 이미 있어도 요청한 날짜(캘린더의 달 포함)로 다시 시작한다. */}
      <HomeContent
        key={requestedDate ? location.key : 'home'}
        initialDate={requestedDate ?? getTodayInSeoul()}
      />
      {state?.showOnboarding && (
        // Suspense: 내려받는 동안에는 아무것도 보여 주지 않는다. 닫으면 이동 정보를 지워서 다시 뜨지 않게 한다.
        <Suspense fallback={null}>
          <OnboardingModal onClose={() => navigate('/', { replace: true, state: null })} />
        </Suspense>
      )}
    </>
  )
}

function HomeContent({ initialDate }: { initialDate: string }) {
  // 선택된 날짜. 처음에는 오늘(서울 기준)이다. 캘린더에서 날짜를 누르면 바뀌고, 체크리스트가 그 날짜로 다시 조회한다.
  const [selectedDate, setSelectedDate] = useState(initialDate)

  return (
    // 여백은 시안(1440px, 2026-12-03 시작 위치 통일) 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80, 칸 사이 24
    // 창이 1180px 보다 좁으면(max-compact:) 오른쪽 여백도 왼쪽과 같은 32로 줄인다(2026-12-04 사용자 결정, 모든 화면 같음).
    // 창이 1180px 보다 좁으면(max-compact:) 두 칸이 나란히 들어가지 않아서 위아래로 쌓는다(2026-12-04, 시안 없음).
    // 그보다 넓은 1180~1280px 에서는 사이드바만 접히고 배치는 그대로다(AppLayout).
    //   위: 캘린더 | 추천 행동 + 레벨 카드,  아래: 할 일 카드(전체 너비)
    <div className="flex items-start gap-l pt-xl pr-5xl max-compact:pr-xl pb-2xl pl-xl max-compact:flex-col max-compact:items-stretch">
      {/* 왼쪽 칸: 캘린더 → 이번 주 추천 행동 카드 → 레벨 카드. 카드 사이 24px */}
      <div className="flex shrink-0 flex-col gap-l max-compact:flex-row max-compact:items-start">
        <Calendar selectedDate={selectedDate} onSelect={setSelectedDate} />
        <div className="flex flex-col gap-l">
          <RecommendedActionCard />
          <LevelCard />
        </div>
      </div>

      <TaskChecklist selectedDate={selectedDate} />
    </div>
  )
}
