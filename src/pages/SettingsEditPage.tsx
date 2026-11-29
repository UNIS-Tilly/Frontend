import { Link } from 'react-router'

// 정보 수정 화면(/settings/edit).
// TODO(다음 단계 ② 정보 수정, 시안 5-2): 이 임시 안내를 수정 폼으로 바꾼다.
export default function SettingsEditPage() {
  return (
    <div className="px-2xl py-5xl text-center">
      <p className="text-body1 text-black-300">정보 수정 화면은 다음 단계에서 만들어요.</p>
      <Link to="/settings" className="mt-m inline-block text-body2 text-primary-600 underline">
        환경 설정으로
      </Link>
    </div>
  )
}
