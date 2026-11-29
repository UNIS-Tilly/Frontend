import ProfileEditForm from '../components/ProfileEditForm'
import { useMe } from '../hooks/useMe'
import { useServerProfileOptions } from '../hooks/useProfileOptions'

// 정보 수정 화면(/settings/edit). 내 정보와 선택지를 모두 받은 뒤에 폼을 보여 준다.
// (받기 전에 입력하게 하면, 늦게 도착한 값이 입력한 것을 덮거나 저장된 값을 지울 수 있다)
export default function SettingsEditPage() {
  const me = useMe()
  const options = useServerProfileOptions()

  if (me.data && options.data) {
    return <ProfileEditForm user={me.data} options={options} optionsData={options.data} />
  }

  const error = me.error ?? options.error
  if (error) {
    return (
      <div className="flex flex-col items-center gap-m py-5xl text-center">
        <p className="text-body2 text-black-300">{error.message}</p>
        <button
          type="button"
          onClick={() => {
            if (me.isError) void me.refetch()
            if (options.isError) void options.refetch()
          }}
          className="cursor-pointer rounded-full bg-primary-500 px-l py-xs text-button font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center py-5xl" aria-label="정보를 불러오는 중">
      <div className="flex w-[500px] flex-col gap-2xl">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-m bg-gray-200" />
        ))}
      </div>
    </div>
  )
}
