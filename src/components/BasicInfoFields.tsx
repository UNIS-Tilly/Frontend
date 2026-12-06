import type { useProfileOptions } from '../hooks/useProfileOptions'
import { isAgeValid, JOB_DETAIL_MAX_LENGTH, NICKNAME_MAX_LENGTH } from '../lib/profile'
import { AM_PM_OPTIONS, HOUR_OPTIONS, MINUTE_OPTIONS } from '../lib/time'
import type { BasicInfoForm } from '../types/user'
import Dropdown from './Dropdown'
import FieldLabel from './FieldLabel'
import SelectChip from './SelectChip'

type Props = {
  value: BasicInfoForm
  onChange: (changed: Partial<BasicInfoForm>) => void // 바뀐 칸만 넘긴다
  // 선택지 조회 결과. 가입 화면과 설정 화면이 서로 다른 곳에서 받아 오므로 밖에서 넘겨받는다.
  options: ReturnType<typeof useProfileOptions>
}

// 시안 입력창 컴포넌트(inputbox.svg)의 오류 문구
const INVALID_INPUT_MESSAGE = '입력값이 정확하지 않습니다.'

// 기본 정보 입력칸 묶음: 닉네임 · 성별 · 나이 · 퇴근 시간 · 현재 직군 · 희망 직군 · 세부 직군.
// 가입 0-3 과 환경 설정의 정보 수정(5-2)에서 같이 쓴다. 두 시안의 모양과 간격이 같다.
// 2026-11-26 사용자 결정으로 시안과 다르게 한 것:
//  - 성별은 시안대로 남성/여성 2개만 (서버는 기타까지 3개)
//  - 직군은 서버 목록만 보여 주고 시안의 "기타 (직접 입력)"은 뺀다 (서버에 기타·직접 입력 필드가 없음)
//  - 희망 직군은 1개만 고른다 (시안은 중복 선택, 서버는 1개만 저장) → 안내 문구의 "중복 선택이 가능합니다."도 뺐다
export default function BasicInfoFields({ value, onChange, options }: Props) {
  // 시안대로 남성/여성만 보여 준다. 이름(label)은 서버 값을 쓴다.
  const genderOptions =
    options.data?.genders.filter((gender) => gender.code === 'MALE' || gender.code === 'FEMALE') ??
    []

  // 분은 5분 단위만 고르지만, 이미 저장된 값이 그 사이(예: 33분)면 그 값도 보여 준다.
  const minuteOptions =
    value.minute === null || MINUTE_OPTIONS.some((option) => option.value === value.minute)
      ? MINUTE_OPTIONS
      : [...MINUTE_OPTIONS, { value: value.minute, label: `${value.minute}분` }].sort(
          (a, b) => Number(a.value) - Number(b.value),
        )

  return (
    <>
      <FieldLabel required className="mt-3xl" htmlFor="nickname">
        닉네임
      </FieldLabel>
      <TextInput
        id="nickname"
        value={value.nickname}
        onChange={(nickname) => onChange({ nickname })}
        maxLength={NICKNAME_MAX_LENGTH}
        placeholder="어떻게 불러드릴까요?"
        // 1글자만 입력했을 때만 오류를 보여 준다 (비어 있을 때는 아직 입력 전이라 보여 주지 않는다)
        error={value.nickname.trim().length === 1 ? INVALID_INPUT_MESSAGE : null}
      />

      <FieldLabel className="mt-2xl">성별</FieldLabel>
      <div className="mt-s flex gap-m">
        {genderOptions.map((gender) => {
          const selected = value.gender === gender.code
          return (
            <button
              key={gender.code}
              type="button"
              aria-pressed={selected}
              // 선택 항목이라 같은 버튼을 다시 누르면 선택이 풀린다.
              onClick={() => onChange({ gender: selected ? null : gender.code })}
              className={`h-11 flex-1 cursor-pointer rounded-m border text-body2 ${
                selected
                  ? 'border-primary-600 bg-primary-100 text-primary-600'
                  : 'border-gray-300 bg-white text-black-500 hover:border-primary-300 hover:bg-primary-100 hover:text-primary-600'
              }`}
            >
              {gender.label}
            </button>
          )
        })}
      </div>

      <FieldLabel className="mt-2xl" htmlFor="age">
        나이
      </FieldLabel>
      <TextInput
        id="age"
        value={value.ageText}
        // 숫자만 남긴다 (만 나이를 정수로 받는다)
        onChange={(text) => onChange({ ageText: text.replace(/\D/g, '') })}
        maxLength={3}
        inputMode="numeric"
        placeholder="만 나이를 입력해 주세요."
        error={isAgeValid(value.ageText) ? null : INVALID_INPUT_MESSAGE}
      />

      <FieldLabel required className="mt-2xl">
        퇴근 시간
      </FieldLabel>
      <p className="mt-2xs pl-[11.5px] text-body3 text-black-300">
        퇴근 시간 30분 전부터 오늘의 업무 기록을 할 수 있어요.
      </p>
      <div className="mt-m flex gap-m">
        <Dropdown
          placeholder="오전/오후"
          options={AM_PM_OPTIONS}
          value={value.amPm}
          onChange={(amPm) => onChange({ amPm })}
          className="flex-1"
        />
        <Dropdown
          placeholder="시간"
          options={HOUR_OPTIONS}
          value={value.hour}
          onChange={(hour) => onChange({ hour })}
          scrollable
          className="flex-1"
        />
        <Dropdown
          placeholder="분"
          options={minuteOptions}
          value={value.minute}
          onChange={(minute) => onChange({ minute })}
          scrollable
          className="flex-1"
        />
      </div>

      <FieldLabel required className="mt-2xl">
        현재 근무 중인 직군
      </FieldLabel>
      <JobGroupChips
        query={options}
        selected={value.currentJobGroup}
        onSelect={(currentJobGroup) => onChange({ currentJobGroup })}
      />

      <FieldLabel required className="mt-2xl">
        희망 직군
      </FieldLabel>
      <p className="mt-2xs pl-[11.5px] text-body3 text-black-300">
        근무를 희망하는 직군을 선택해 주세요.
      </p>
      <JobGroupChips
        query={options}
        selected={value.targetJobGroup}
        onSelect={(targetJobGroup) => onChange({ targetJobGroup })}
      />

      {/* 세부 직군 (선택). 2026-12-03 시안에 추가됨. 위치는 시안대로 희망 직군 아래지만,
          서버에는 "재직 직군의 세부 직군"(currentJobDetail)으로 저장한다 — 희망 직군에는 세부 직군이 없다(사용자 확정). */}
      <FieldLabel className="mt-2xl" htmlFor="currentJobDetail">
        세부 직군
      </FieldLabel>
      {/* 예시 문구(2차 피드백 2026-12-06 시안): 입력칸 안(placeholder)도 제목 옆 괄호도 아닌, 제목 아래 회색 안내 글씨. 희망 직군 안내와 같은 스타일 */}
      <p className="mt-2xs pl-[11.5px] text-body3 text-black-300">ex. 광고 AE, UI 디자이너</p>
      <TextInput
        id="currentJobDetail"
        value={value.currentJobDetailText}
        onChange={(currentJobDetailText) => onChange({ currentJobDetailText })}
        maxLength={JOB_DETAIL_MAX_LENGTH}
        placeholder="세부 직군을 입력해 주세요."
        error={null}
      />
    </>
  )
}

// 한 줄 입력칸 (시안 inputbox: 높이 48, 테두리 Gray 400, 누르면 파란 테두리, 오류면 아래에 12px 빨간 글씨)
function TextInput({
  id,
  value,
  onChange,
  maxLength,
  placeholder,
  inputMode,
  error,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  maxLength: number
  placeholder: string
  inputMode?: 'numeric'
  error: string | null
}) {
  return (
    <>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-invalid={error !== null}
        className="mt-xs h-12 w-full rounded-m border border-gray-400 bg-white px-m text-body2 text-black-500 outline-none placeholder:text-gray-500 focus:border-primary-500"
      />
      {error && (
        <p role="alert" className="mt-2xs pl-s text-caption font-normal text-red-500">
          {error}
        </p>
      )}
    </>
  )
}

// 직군 선택 칩 목록. 한 개만 고른다.
function JobGroupChips({
  query,
  selected,
  onSelect,
}: {
  query: Props['options']
  selected: string | null
  onSelect: (code: string) => void
}) {
  if (query.isPending) {
    return (
      <p className="mt-m text-center text-body3 text-black-300">직군 목록을 불러오는 중이에요…</p>
    )
  }
  if (query.isError) {
    return (
      <div className="mt-m flex flex-col items-center gap-xs">
        <p className="text-body3 text-black-300">{query.error.message}</p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="cursor-pointer text-body3 text-primary-600 underline"
        >
          다시 시도
        </button>
      </div>
    )
  }

  return (
    // 시안은 줄마다 가운데 정렬이고, 한 줄이 입력칸(500px)보다 조금 넓은 경우가 있어 양옆을 10px 씩 넓혔다.
    <div className="-mx-[10px] mt-m flex flex-wrap justify-center gap-m">
      {query.data.jobGroups.map((jobGroup) => (
        <SelectChip
          key={jobGroup.code}
          label={jobGroup.label}
          selected={selected === jobGroup.code}
          onClick={() => onSelect(jobGroup.code)}
        />
      ))}
    </div>
  )
}
