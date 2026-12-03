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
// 6번 문구는 예전 시안에서 두 줄이었지만, 새 시안(24px)에서 장마다 팝업 높이가 바뀌지 않게 한 줄로 둔다.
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
    caption: '이제 TILLY와 함께 슬기로운 인턴 생활을 시작해 볼까요?',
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
// 시안: docs/design/screens/0-signup/0-5-onboarding.svg (2026-12-03, 601×404. 1번 장만 있음)
// 2026-12-03 결정: 모양(건너뛰기 · 막대 점 · 파란 "다음" · 24px 문구 · 여백 24)은 시안대로,
// 크기는 앱 화면 애니메이션이 보이도록 키운다 — 그림 칸은 시안(553×236)이 아니라 앱 화면 비율 16:10, 최대 880px.
// 마지막 장은 시안이 없어 "건너뛰기"를 숨기고 버튼을 "시작하기"로 바꾼다.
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
        // 열리면 팝업 자체에 포커스를 둔다(키보드는 Tab 으로 버튼에 간다).
        // 버튼에 자동 포커스를 주면 파란 버튼에 포커스 테두리가 그려져서 이렇게 했다.
        tabIndex={-1}
        autoFocus
        // 팝업 너비 = 그림 칸(최대 880px) + 양옆 여백 48px. 창이 낮거나 좁으면 팝업 전체가 들어가도록 줄인다.
        // (그림 아래의 문구·점·버튼과 위아래 여백이 약 170px, 창 위아래로 24px 씩 띄운다)
        style={{ width: 'min(928px, calc((100vh - 220px) * 1.6 + 48px), calc(100vw - 48px))' }}
        className="flex flex-col rounded-m bg-white p-l outline-none"
      >
        {/* key: 장을 넘기면 애니메이션이 처음부터 시작한다 */}
        <div key={pageIndex} className="w-full">
          {page.scene}
        </div>

        <h2
          id="onboarding-caption"
          className="mt-[23px] text-center text-h2 leading-[1.4] font-semibold text-guide-ink"
        >
          {page.caption}
        </h2>

        {/* 아래 줄: 건너뛰기(왼쪽) · 진행 점(가운데) · 다음(오른쪽).
            양쪽 칸을 같은 너비(1fr)로 둬서, 마지막 장에 버튼 글자가 길어져도 점은 가운데에 머문다. */}
        <div className="mt-[21px] grid grid-cols-[1fr_auto_1fr] items-center">
          {/* 마지막 장에는 건너뛸 것이 없어 숨긴다(자리는 비워 둔다) */}
          {!isLast && (
            <button
              type="button"
              onClick={onClose}
              className="w-fit cursor-pointer text-button font-semibold text-black-300"
            >
              건너뛰기
            </button>
          )}

          <ol
            className="col-start-2 flex items-center gap-xs"
            aria-label={`${PAGES.length}장 중 ${pageIndex + 1}장`}
          >
            {PAGES.map((item, index) => (
              <li
                key={item.caption}
                // 지금 장은 파란 막대(24×8), 나머지는 회색 점(8×8)
                className={`h-2 rounded-full ${
                  index === pageIndex ? 'w-6 bg-primary-500' : 'w-2 bg-gray-300'
                }`}
              />
            ))}
          </ol>

          <button
            type="button"
            onClick={isLast ? onClose : () => setPageIndex(pageIndex + 1)}
            className="col-start-3 h-[42px] min-w-20 cursor-pointer justify-self-end rounded-m bg-primary-500 px-l text-button font-semibold text-white"
          >
            {isLast ? '시작하기' : '다음'}
          </button>
        </div>
      </div>
    </div>
  )
}
