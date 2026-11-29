import { useProfileOptions } from '../hooks/useProfileOptions'
import { isCompetencySelectionValid } from '../lib/profile'
import CompetencyFields from './CompetencyFields'

type Props = {
  targetJobGroup: string | null // 0-3에서 고른 희망 직군 code
  selected: string[] // 고른 역량 code (공통 + 직군)
  onChange: (selected: string[]) => void
  onSubmit: () => void // "다음" = 가입 마무리(서버 저장)
  submitting: boolean
  errorMessage: string | null
}

// 가입 3단계: 얻고 싶은 역량. 시안: docs/design/screens/0-signup/0-4-capacities.svg
// 칩 이름은 시안 예시 대신 서버 선택지(GET /meta/profile-options, 지금은 mock)를 쓴다.
// 서버 규칙: 공통 역량 1~3개, 희망 직군 역량 2~5개. 최소 개수를 채우기 전에는 "다음"이 회색으로 막혀 있다.
export default function CapacitiesStep({
  targetJobGroup,
  selected,
  onChange,
  onSubmit,
  submitting,
  errorMessage,
}: Props) {
  const options = useProfileOptions()

  if (options.isPending) {
    return <p className="text-body2 text-black-300">역량 목록을 불러오는 중이에요…</p>
  }
  if (options.isError) {
    return (
      <div className="flex flex-col items-center gap-xs">
        <p className="text-body2 text-black-300">{options.error.message}</p>
        <button
          type="button"
          onClick={() => void options.refetch()}
          className="cursor-pointer text-body3 text-primary-600 underline"
        >
          다시 시도
        </button>
      </div>
    )
  }

  const canSubmit =
    !submitting && isCompetencySelectionValid(selected, options.data, targetJobGroup)

  return (
    <div className="flex w-[500px] flex-col">
      <h1 className="text-center text-h2 font-semibold text-black-500">
        현재 인턴 경험을 통해 얻고 싶은 역량
      </h1>
      <p className="mt-xs text-center text-body2 text-black-300">
        현재 인턴 경험을 통해 얻고 싶은 역량을 선택해 주세요. 중복 선택이 가능합니다.
      </p>

      <div className="mt-3xl">
        <CompetencyFields
          options={options.data}
          targetJobGroup={targetJobGroup}
          selected={selected}
          onChange={onChange}
        />
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit}
        className="mt-3xl h-[42px] cursor-pointer rounded-m bg-primary-500 text-button font-semibold text-white disabled:cursor-default disabled:bg-gray-400"
      >
        다음
      </button>
      {/* 가입 저장 실패 문구 (시안에 없는 상태라 버튼 아래 한 줄로 둔다) */}
      {errorMessage && (
        <p role="alert" className="mt-m text-center text-body3 text-danger">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
