import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useWithdraw } from '../hooks/useWithdraw'
import DangerConfirmModal from './DangerConfirmModal'

// 설정 화면의 "계정 관리" 카드: 로그아웃 / 회원 탈퇴. 시안: 5-1-settings.svg 아래 카드
export default function AccountActions({ email }: { email: string | undefined }) {
  const [openModal, setOpenModal] = useState<'logout' | 'withdraw' | null>(null)
  const close = () => setOpenModal(null)

  return (
    <section className="rounded-m bg-white px-xl pt-l pb-[11px]">
      <h2 className="text-h3 font-semibold text-black-500">계정 관리</h2>

      <div className="mt-[11px] w-[865px] max-w-full">
        <ActionRow
          label="로그아웃"
          description="현재 계정에서 로그아웃합니다."
          onClick={() => setOpenModal('logout')}
        />
        <div className="border-t border-gray-300" />
        {/* 시안의 설명은 로그아웃과 같은 문구(복사 실수)라 삭제 안내로 바꿨다. (2026-11-30 결정) */}
        <ActionRow
          label="회원 탈퇴"
          description="계정과 모든 기록을 영구적으로 삭제합니다."
          danger
          // 가입 이메일을 알아야 탈퇴를 확인할 수 있어서, 내 정보를 받기 전에는 막는다.
          disabled={!email}
          onClick={() => setOpenModal('withdraw')}
        />
      </div>

      {openModal === 'logout' && <LogoutModal onCancel={close} />}
      {openModal === 'withdraw' && email && <WithdrawModal email={email} onCancel={close} />}
    </section>
  )
}

function ActionRow({
  label,
  description,
  onClick,
  danger = false,
  disabled = false,
}: {
  label: string
  description: string
  onClick: () => void
  danger?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-[59px] w-full cursor-pointer items-center pl-s text-left disabled:cursor-default"
    >
      <span className={`w-[84px] text-body2 ${danger ? 'text-red-500' : 'text-black-500'}`}>
        {label}
      </span>
      <span className="text-[15px] text-black-300">{description}</span>
    </button>
  )
}

function LogoutModal({ onCancel }: { onCancel: () => void }) {
  const { signOut } = useAuth()
  // 성공하면 로그인 화면으로 바뀌고, 실패하면 팝업에 남아 다시 시도할 수 있다.
  const logout = useMutation({ mutationFn: signOut })

  return (
    <DangerConfirmModal
      title="정말 로그아웃 하시겠습니까?"
      description="현재 계정에서 로그아웃됩니다."
      confirmLabel={logout.isError ? '다시 시도' : '로그아웃'}
      pending={logout.isPending}
      onCancel={onCancel}
      onConfirm={() => logout.mutate()}
    >
      {logout.isError && (
        <p role="alert" className="mt-xs text-body3 text-red-500">
          처리하지 못했어요.
        </p>
      )}
    </DangerConfirmModal>
  )
}

// 가입 이메일을 똑같이 입력해야 "탈퇴하기"가 눌린다. (2026-11-30 결정: 시안 팝업에 입력칸 추가)
function WithdrawModal({ email, onCancel }: { email: string; onCancel: () => void }) {
  const [confirmEmail, setConfirmEmail] = useState('')
  const withdrawal = useWithdraw()

  return (
    <DangerConfirmModal
      title="정말 탈퇴하시겠습니까?"
      description="지금까지 작성한 내용이 영구적으로 삭제됩니다."
      confirmLabel="탈퇴하기"
      confirmDisabled={confirmEmail.trim() !== email}
      pending={withdrawal.isPending}
      onCancel={onCancel}
      onConfirm={() => withdrawal.mutate(confirmEmail.trim())}
    >
      <input
        type="email"
        value={confirmEmail}
        onChange={(event) => setConfirmEmail(event.target.value)}
        aria-label="가입 이메일"
        placeholder="가입 이메일을 입력해 주세요."
        autoComplete="off"
        autoFocus
        className="mt-m h-12 w-full rounded-m border border-gray-400 bg-white px-m text-body2 text-black-500 outline-none placeholder:text-gray-500 focus:border-primary-500"
      />
      {withdrawal.error && (
        <p role="alert" className="mt-2xs text-left text-caption font-normal text-red-500">
          {withdrawal.error.message}
        </p>
      )}
    </DangerConfirmModal>
  )
}
