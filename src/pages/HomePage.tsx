import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Calendar from '../components/Calendar'
import LevelCard from '../components/LevelCard'
import OnboardingModal from '../components/onboarding/OnboardingModal'
import RecommendedActionCard from '../components/RecommendedActionCard'
import TaskChecklist from '../components/TaskChecklist'
import { getTodayInSeoul } from '../lib/date'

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
        // 닫으면 이동 정보를 지워서 다시 뜨지 않게 한다.
        <OnboardingModal onClose={() => navigate('/', { replace: true, state: null })} />
      )}
    </>
  )
}

function HomeContent({ initialDate }: { initialDate: string }) {
  // 선택된 날짜. 처음에는 오늘(서울 기준)이다. 캘린더에서 날짜를 누르면 바뀌고, 체크리스트가 그 날짜로 다시 조회한다.
  const [selectedDate, setSelectedDate] = useState(initialDate)

  return (
    // 여백은 시안(1440px) 좌표 기준: 상단 바 아래 21, 왼쪽 49, 오른쪽 60, 칸 사이 30
    <div className="flex items-start gap-[30px] pt-[21px] pr-[60px] pb-2xl pl-[49px]">
      {/* 왼쪽 칸: 캘린더 → 이번 주 추천 행동 카드 → 레벨 카드. 카드 사이 24px */}
      <div className="flex shrink-0 flex-col gap-l">
        <Calendar selectedDate={selectedDate} onSelect={setSelectedDate} />
        <RecommendedActionCard />
        <LevelCard />
      </div>

      <TaskChecklist selectedDate={selectedDate} />
    </div>
  )
}
