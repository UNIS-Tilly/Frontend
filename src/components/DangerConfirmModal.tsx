import type { ReactNode } from 'react'

type Props = {
  title: string
  description: string
  confirmLabel: string // 빨간 버튼 글자
  onConfirm: () => void
  onCancel: () => void
  confirmDisabled?: boolean
  pending?: boolean // 서버 응답을 기다리는 중 (두 버튼 모두 막는다)
  children?: ReactNode // 설명과 버튼 사이에 넣을 내용 (탈퇴의 이메일 입력칸)
}

// 되돌리기 어려운 동작(로그아웃·탈퇴·수정 내용 버리기) 전에 한 번 더 묻는 팝업.
// 시안: docs/design/screens/5-settings/modal-logout.svg, modal-delete-account.svg (366×172)
// 배경은 다른 모달과 같이 어둡게 한다(2026-12-03 디자인 피드백).
export default function DangerConfirmModal({
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  confirmDisabled = false,
  pending = false,
  children,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black-500/50">
      {/* form: 입력칸에서 Enter 를 눌러도 빨간 버튼과 같이 동작한다 (버튼이 막혀 있으면 아무 일도 없다) */}
      <form
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="danger-confirm-title"
        aria-describedby="danger-confirm-description"
        onSubmit={(event) => {
          event.preventDefault()
          // 버튼이 막혀 있는 상태에서 다른 길로 제출돼도 실행되지 않게 한 번 더 확인한다.
          if (!confirmDisabled && !pending) onConfirm()
        }}
        className="w-[366px] rounded-m bg-white p-l text-center shadow-modal"
      >
        <h2 id="danger-confirm-title" className="text-h3 font-semibold text-black">
          {title}
        </h2>
        <p id="danger-confirm-description" className="mt-2xs text-body2 text-black-300">
          {description}
        </p>
        {children}
        <div className="mt-l flex justify-between px-m">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            // 입력칸이 없는 팝업은 안전한 "취소"에 먼저 초점을 둔다
            autoFocus={!children}
            className="h-[42px] w-[135px] cursor-pointer rounded-m border border-gray-400 text-button font-semibold text-black-500 disabled:cursor-default"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={confirmDisabled || pending}
            className="h-[42px] w-[135px] cursor-pointer rounded-m bg-red-200 text-button font-semibold text-red-500 disabled:cursor-default disabled:bg-gray-400 disabled:text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
