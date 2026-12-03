import { useState, type ReactNode } from 'react'
import growthImage from '../../assets/onboarding-growth.png'
import OnboardingHomeScene from './OnboardingHomeScene'
import OnboardingInsightScene from './OnboardingInsightScene'
import OnboardingMemoScene from './OnboardingMemoScene'
import OnboardingQuestionScene from './OnboardingQuestionScene'
import OnboardingReflectionScene from './OnboardingReflectionScene'

type Page = {
  caption: string
  scene: ReactNode // 그림 칸에 들어갈 애니메이션
}

// 1번과 6번 문구는 시안 값이다. 2~5번 문구는 시안이 없어 임시로 넣었다. [기획 확인 필요]
const PAGES: Page[] = [
  { caption: '출근 후 5분 체크리스트를 작성해요', scene: <OnboardingHomeScene /> },
  { caption: '업무마다 짧은 메모를 남겨요', scene: <OnboardingMemoScene /> },
  { caption: '하루를 돌아보며 회고를 적어요', scene: <OnboardingReflectionScene /> },
  { caption: 'Tilly의 질문에 답하며 하루를 더 깊이 돌아봐요', scene: <OnboardingQuestionScene /> },
  { caption: '한 주의 기록을 인사이트로 확인해요', scene: <OnboardingInsightScene /> },
  // 마지막 장: 디자이너가 준 성장 그림(599×345, docs/design/screens/1-home/guide/guide-growth-circle.png).
  // 그림 칸은 다른 장과 같은 크기로 둬서 장을 넘겨도 버튼이 움직이지 않게 하고,
  // 그림은 원본 크기보다 키우면 흐려지므로 칸 가운데에 원본 비율(칸 너비 880px 기준 599px)로 둔다.
  {
    caption: '이제 TILLY와 함께\n슬기로운 인턴 생활을 시작해 볼까요?',
    scene: (
      <div className="grid aspect-[1440/900] w-full place-items-center">
        <img
          src={growthImage}
          alt="흙에서 새싹, 나무, 커피로 자라는 성장 단계. 기록이 쌓일수록 자라요"
          className="w-[68%]"
        />
      </div>
    ),
  },
]

// 가입 직후 홈 위에 한 번 뜨는 서비스 안내 팝업.
// 시안: docs/design/screens/1-home/guide/guide-popup.svg (1번 장), guide-popup-last.svg (6번 장)
// 2026-11-30 결정: 애니메이션이 앱 화면 전체를 담도록 팝업을 시안(674×511)보다 키우고,
// 시안에 없는 X(건너뛰기) 버튼을 넣었다.
export default function OnboardingModal({ onClose }: { onClose: () => void }) {
  const [pageIndex, setPageIndex] = useState(0)
  const page = PAGES[pageIndex]
  const isLast = pageIndex === PAGES.length - 1

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-guide-dim/55">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-caption"
        // 그림 칸 너비: 최대 880px, 창이 낮거나 좁으면 팝업 전체가 들어가도록 줄인다.
        // (그림 아래의 문구·점·버튼과 위아래 여백이 약 300px)
        style={{ width: 'min(956px, calc((100vh - 300px) * 1.6 + 76px), calc(100vw - 48px))' }}
        className="relative flex flex-col items-center rounded-m border border-gray-300 bg-white px-[38px] pt-[34px] pb-xl text-center"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="안내 건너뛰기"
          className="absolute top-[5px] right-[7px] grid size-6 cursor-pointer place-items-center text-black-300"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
            <path d="M6 6L18 18M18 6L6 18" strokeWidth={2} strokeLinecap="round" />
          </svg>
        </button>

        {/* key: 장을 넘기면 애니메이션이 처음부터 시작한다 */}
        <div key={pageIndex} className="w-full">
          {page.scene}
        </div>

        {/* 문구가 한 줄이든 두 줄이든 버튼 위치가 움직이지 않게 높이를 고정한다 */}
        <h2
          id="onboarding-caption"
          className="mt-l flex min-h-[52px] items-center text-body1 leading-[1.4] font-semibold whitespace-pre-line text-guide-ink"
        >
          {page.caption}
        </h2>

        <ol className="mt-l flex gap-[11px]" aria-label={`${PAGES.length}장 중 ${pageIndex + 1}장`}>
          {PAGES.map((item, index) => (
            <li
              key={item.caption}
              className={`size-2 rounded-full border border-guide-ink ${
                index === pageIndex ? 'bg-black-500' : ''
              }`}
            />
          ))}
        </ol>

        <button
          type="button"
          onClick={isLast ? onClose : () => setPageIndex(pageIndex + 1)}
          autoFocus
          className="mt-m h-[52px] w-[291px] cursor-pointer rounded-[10px] bg-guide-ink text-button font-semibold text-white"
        >
          {isLast ? '시작하기' : '다음'}
        </button>
      </div>
    </div>
  )
}
