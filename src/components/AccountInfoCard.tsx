import { Link } from 'react-router'
import { useMe } from '../hooks/useMe'
import { useServerProfileOptions } from '../hooks/useProfileOptions'
import { formatKoreanTime } from '../lib/time'
import type { ProfileOption, ProfileOptions } from '../types/meta'
import type { UserInfo } from '../types/user'

// 값을 설정하지 않았을 때의 표시 (시안에 없는 상태)
const EMPTY = '-'

// 설정 화면의 "계정 정보" 카드. 시안: 5-1-settings.svg 위쪽 카드 (1084×276)
// 2차 피드백(2026-12-06) 시안: 성별 줄을 없애고(가입·정보 수정에서는 그대로 입력) 세부 직군 줄을 추가, 퇴근 시간은 왼쪽 칸으로 옮김
export default function AccountInfoCard() {
  const me = useMe()
  // 서버는 직군·역량을 코드로 주므로, 화면에 보여 줄 이름은 선택지에서 찾는다.
  const options = useServerProfileOptions()
  const error = me.error ?? options.error

  return (
    <section className="min-h-[276px] rounded-m bg-white px-xl py-l">
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-semibold text-black-500">계정 정보</h2>
        <Link to="/settings/edit" className="flex items-center gap-2xs text-body2 text-primary-500">
          정보 수정
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
            aria-hidden="true"
          >
            <path d="M2 8H14M9 3L14 8L9 13" />
          </svg>
        </Link>
      </div>

      {me.data && options.data ? (
        <AccountInfo user={me.data} options={options.data} />
      ) : error ? (
        <div className="flex flex-col items-center gap-xs py-3xl text-center">
          <p className="text-body2 text-black-300">{error.message}</p>
          <button
            type="button"
            onClick={() => {
              if (me.isError) void me.refetch()
              if (options.isError) void options.refetch()
            }}
            className="cursor-pointer text-body3 text-primary-600 underline"
          >
            다시 시도
          </button>
        </div>
      ) : (
        <div className="mt-l flex flex-col gap-l" aria-label="계정 정보를 불러오는 중">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-[26px] animate-pulse rounded-s bg-gray-200" />
          ))}
        </div>
      )}
    </section>
  )
}

function AccountInfo({ user, options }: { user: UserInfo; options: ProfileOptions }) {
  // 코드 → 이름. 선택지에 없는 코드는 보여 주지 않는다.
  const labelOf = (list: ProfileOption[], code: string | null) =>
    list.find((option) => option.code === code)?.label
  const competencies = user.competencies
    .map((code) => labelOf(options.competencies, code))
    .filter(Boolean)
    .join(', ')

  return (
    // 두 칸: 왼쪽 420px, 세로 구분선, 오른쪽. 창이 1180px 보다 좁으면(max-compact:) 두 칸을 위아래로 쌓는다.
    <div className="mt-l flex max-compact:flex-col max-compact:gap-l">
      <InfoList
        className="w-[420px] shrink-0"
        rows={[
          ['가입 이메일', user.email],
          ['닉네임', user.nickname],
          ['나이', user.age === null ? undefined : `만 ${user.age}세`],
          ['퇴근 시간', user.workEndTime ? formatKoreanTime(user.workEndTime) : undefined],
        ]}
      />
      <InfoList
        className="min-w-0 flex-1 border-l border-gray-300 pl-[55px] max-compact:border-l-0 max-compact:pl-0"
        rows={[
          ['재직 직군', labelOf(options.jobGroups, user.currentJobGroup)],
          ['희망 직군', labelOf(options.jobGroups, user.targetJobGroup)],
          // 세부 직군은 서버에 "재직 직군의 세부 직군"(currentJobDetail)으로 저장된다 (희망 직군의 세부 직군은 없음, 사용자 확정)
          ['세부 직군', user.currentJobDetail ?? undefined],
          ['얻고 싶은 역량', competencies],
        ]}
      />
    </div>
  )
}

// "이름 - 값" 줄 목록. dl/dt/dd 는 이런 짝 목록을 나타내는 HTML 태그다.
function InfoList({
  rows,
  className,
}: {
  rows: [string, string | undefined][]
  className: string
}) {
  return (
    <dl className={`flex flex-col gap-l ${className}`}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex text-body2">
          <dt className="w-[123px] shrink-0 text-black-300">{label}</dt>
          <dd className="min-w-0 break-keep text-black-500 [overflow-wrap:anywhere]">
            {value || EMPTY}
          </dd>
        </div>
      ))}
    </dl>
  )
}
