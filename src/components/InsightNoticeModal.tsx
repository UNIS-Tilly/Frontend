type Props = {
  title: string
  description: string
  onClose: () => void
}

// 지금 분석을 요청할 수 없을 때의 안내 팝업.
// 시안: docs/design/screens/4-insight/4-1-1-modal-before-friday.svg, 4-1-2-modal-no-report.svg (366×172)
// "취소"와 "확인" 모두 닫기만 한다. (2026-11-30 결정) 배경은 다른 모달과 같이 어둡게 한다(2026-12-03 디자인 피드백).
export default function InsightNoticeModal({ title, description, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black-500/50">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="insight-notice-title"
        aria-describedby="insight-notice-description"
        className="w-[366px] rounded-m bg-white p-l text-center shadow-modal"
      >
        <h2 id="insight-notice-title" className="text-h3 font-semibold text-black">
          {title}
        </h2>
        <p id="insight-notice-description" className="mt-2xs text-body2 text-black-300">
          {description}
        </p>
        {/* 설명 글은 시안에서 한 줄이라 넓게 쓰고, 버튼만 안쪽으로 16px 더 들인다 */}
        <div className="mt-l flex justify-between px-m">
          <button
            type="button"
            onClick={onClose}
            className="h-[42px] w-[135px] cursor-pointer rounded-m border border-gray-400 text-button font-semibold text-black-500"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="h-[42px] w-[135px] cursor-pointer rounded-m bg-primary-500 text-button font-semibold text-white"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  )
}
