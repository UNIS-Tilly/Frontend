type Props = {
  onStay: () => void
  onLeave: () => void
}

// 저장에 실패해 저장 안 된 내용이 있을 때 화면을 떠나려 하면 뜨는 확인 팝업.
// 시안: docs/design/screens/2-record/2-2-modal-stop-recording.svg (366×172)
// 시안에 그림자가 없어서 할 일 추가 모달과 같은 그림자를 썼다. 배경은 다른 모달과 같이 어둡게 한다(2026-12-03 디자인 피드백).
export default function LeaveRecordModal({ onStay, onLeave }: Props) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black-500/50">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="leave-record-title"
        aria-describedby="leave-record-description"
        className="w-[366px] rounded-m bg-white px-2xl pt-l pb-l shadow-modal"
      >
        <h2 id="leave-record-title" className="text-h3 font-semibold text-black">
          기록을 중단하고 나가시겠습니까?
        </h2>
        <p id="leave-record-description" className="mt-2xs text-body2 text-black-300">
          지금까지 작성한 내용이 저장되지 않습니다.
        </p>
        <div className="mt-l flex justify-between">
          <button
            type="button"
            onClick={onStay}
            autoFocus
            className="h-[42px] w-[135px] cursor-pointer rounded-m border border-gray-400 text-button font-semibold text-black-500"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="h-[42px] w-[135px] cursor-pointer rounded-m bg-red-200 text-button font-semibold text-red-500"
          >
            나가기
          </button>
        </div>
      </div>
    </div>
  )
}
