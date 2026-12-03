import type { ProfileOptions } from '../types/meta'
import type { BasicInfoForm } from '../types/user'

// 프로필 입력 규칙. 가입 화면(0-3·0-4)과 환경 설정의 정보 수정(5-2)에서 같이 쓴다.

export const NICKNAME_MIN_LENGTH = 2 // 백엔드: 2~10자
export const NICKNAME_MAX_LENGTH = 10
export const AGE_MIN = 14 // 백엔드: 14~100 [임시]
export const AGE_MAX = 100
export const JOB_DETAIL_MAX_LENGTH = 30 // 백엔드: 세부 직군 최대 30자

// 세부 직군 입력칸 → 서버에 보낼 값.
// 서버 규칙(API_SPEC 4.2): 비어 있으면 null, 재직 직군 없이 세부 직군만 보내면 400 이라 그때도 null.
export function toJobDetail(text: string, currentJobGroup: string | null): string | null {
  const trimmed = text.trim()
  return currentJobGroup === null || trimmed === '' ? null : trimmed
}

export function isNicknameValid(nickname: string): boolean {
  const { length } = nickname.trim()
  return length >= NICKNAME_MIN_LENGTH && length <= NICKNAME_MAX_LENGTH
}

// 나이는 선택 항목이라 비어 있어도 된다.
export function isAgeValid(ageText: string): boolean {
  const age = Number(ageText)
  return ageText === '' || (age >= AGE_MIN && age <= AGE_MAX)
}

// 기본 정보의 * 표시(필수) 항목을 다 올바르게 채웠는지
export function isBasicInfoComplete(value: BasicInfoForm): boolean {
  return (
    isNicknameValid(value.nickname) &&
    isAgeValid(value.ageText) &&
    value.amPm !== null &&
    value.hour !== null &&
    value.minute !== null &&
    value.currentJobGroup !== null &&
    value.targetJobGroup !== null
  )
}

// 고른 역량 중 서버에 보낼 수 있는 것만 남긴다: 공통 역량 + 지금 희망 직군의 역량.
// (희망 직군을 바꾸면 예전 직군 역량이 선택 목록에 남아 있을 수 있다)
export function selectValidCompetencies(
  selected: string[],
  options: ProfileOptions,
  targetJobGroup: string | null,
): string[] {
  return selected.filter((code) => {
    const competency = options.competencies.find((item) => item.code === code)
    return (
      competency !== undefined &&
      (competency.type === 'COMMON' || competency.jobGroup === targetJobGroup)
    )
  })
}

// 서버 규칙: 공통 역량 1~3개, 희망 직군 역량 2~5개 (개수는 선택지 응답의 selectionRules)
export function isCompetencySelectionValid(
  selected: string[],
  options: ProfileOptions,
  targetJobGroup: string | null,
): boolean {
  const valid = selectValidCompetencies(selected, options, targetJobGroup)
  const commonCount = valid.filter((code) =>
    options.competencies.some((item) => item.code === code && item.type === 'COMMON'),
  ).length
  const jobCount = valid.length - commonCount
  const { commonMin, commonMax, jobMin, jobMax } = options.selectionRules

  return (
    commonCount >= commonMin && commonCount <= commonMax && jobCount >= jobMin && jobCount <= jobMax
  )
}
