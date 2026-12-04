import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'
import AccountActions from '../components/AccountActions'
import AccountInfoCard from '../components/AccountInfoCard'
import Toast from '../components/Toast'
import { useMe } from '../hooks/useMe'

// 환경 설정 첫 화면. 시안: docs/design/screens/5-settings/5-1-settings.svg
export default function SettingsPage() {
  const me = useMe()
  const location = useLocation()
  const navigate = useNavigate()
  // 정보 수정에서 저장하고 돌아오면 알림 문구를 잠깐 띄운다.
  const saved = (location.state as { saved?: boolean } | null)?.saved === true
  const closeToast = useCallback(
    () => navigate('/settings', { replace: true, state: null }),
    [navigate],
  )

  return (
    // 여백은 시안(1440px, 2026-12-03 시작 위치 통일) 기준: 상단 바 아래 32, 왼쪽 32, 오른쪽 80(시안은 68이지만 다른 화면과 맞춤, 사용자 결정), 카드 사이 24
    // 창이 1180px 보다 좁으면(max-compact:) 오른쪽 여백도 왼쪽과 같은 32로 줄인다.
    <div className="flex flex-col gap-l pt-xl pr-5xl max-compact:pr-xl pb-3xl pl-xl">
      <AccountInfoCard />

      {/* 이용권: 요금제 기능이 백엔드·기획에 없어 시안 문구만 보여 주고, "이용권 관리" 링크는 뺐다. (2026-11-30 결정) */}
      <section className="rounded-m bg-white px-xl py-l">
        <h2 className="text-h3 font-semibold text-black-500">이용권</h2>
        <p className="mt-xs text-body2 text-black-300">
          현재 이용 중인 이용권과 결제 정보를 확인할 수 있어요.
        </p>
        <div className="mt-l rounded-m bg-gray-100 p-l">
          <h3 className="text-h3 font-semibold text-primary-600">무료 이용 중</h3>
          <p className="mt-2xs text-body2 text-black-300">지금은 무료로 TILLY를 이용하고 있어요!</p>
        </div>
      </section>

      <AccountActions email={me.data?.email} />

      {saved && <Toast message="정보를 수정했어요." onClose={closeToast} />}
    </div>
  )
}
