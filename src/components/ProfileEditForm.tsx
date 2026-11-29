import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useConfirmLeave } from '../hooks/useConfirmLeave'
import type { useServerProfileOptions } from '../hooks/useProfileOptions'
import { useSaveProfile } from '../hooks/useSaveProfile'
import {
  isBasicInfoComplete,
  isCompetencySelectionValid,
  selectValidCompetencies,
} from '../lib/profile'
import { parseTimeString, toTimeString } from '../lib/time'
import type { ProfileOptions } from '../types/meta'
import type { BasicInfoForm, ProfileUpdateRequest, UserInfo } from '../types/user'
import BasicInfoFields from './BasicInfoFields'
import CompetencyFields from './CompetencyFields'
import DangerConfirmModal from './DangerConfirmModal'
import FieldLabel from './FieldLabel'

// 서버의 내 정보 → 입력칸의 값
function toBasicInfo(user: UserInfo): BasicInfoForm {
  const time = user.workEndTime ? parseTimeString(user.workEndTime) : null
  return {
    nickname: user.nickname,
    gender: user.gender,
    ageText: user.age === null ? '' : String(user.age),
    amPm: time?.amPm ?? null,
    hour: time?.hour ?? null,
    minute: time?.minute ?? null,
    currentJobGroup: user.currentJobGroup,
    targetJobGroup: user.targetJobGroup,
  }
}

// 입력칸의 값 → 서버에 보낼 값 (퇴근 시간은 API 가 따로라 나눠 둔다)
function toRequest(
  basicInfo: BasicInfoForm,
  competencies: string[],
  original: UserInfo,
  options: ProfileOptions,
) {
  const { nickname, gender, ageText, amPm, hour, minute, currentJobGroup, targetJobGroup } =
    basicInfo

  const profile: ProfileUpdateRequest = {
    nickname: nickname.trim(),
    gender,
    age: ageText === '' ? null : Number(ageText),
    currentJobGroup,
    // 세부 직군은 입력칸이 없어서, 재직 직군을 안 바꿨으면 저장된 값을 그대로 보내고
    // 바꿨으면 비운다. (2026-11-30 결정. 안 보내면 서버에서 지워진다)
    currentJobDetail:
      currentJobGroup === original.currentJobGroup ? original.currentJobDetail : null,
    targetJobGroup,
    // 정렬: 고른 순서만 다른 것은 "바뀌지 않음"으로 보기 위해
    competencies: selectValidCompetencies(competencies, options, targetJobGroup).sort(),
  }
  const workEndTime = amPm && hour && minute ? toTimeString(amPm, hour, minute) : null

  return { profile, workEndTime }
}

type Props = {
  user: UserInfo
  options: ReturnType<typeof useServerProfileOptions>
  optionsData: ProfileOptions
}

// 정보 수정 폼. 시안: docs/design/screens/5-settings/5-2-settings-edit-information.svg
export default function ProfileEditForm({ user, options, optionsData }: Props) {
  const navigate = useNavigate()
  const save = useSaveProfile()

  // 화면에 들어온 순간의 내 정보. 뒤에서 내 정보를 새로 받아도 입력 중인 값과 비교 기준은 그대로 둔다.
  const [original] = useState(user)
  const [basicInfo, setBasicInfo] = useState(() => toBasicInfo(user))
  const [competencies, setCompetencies] = useState(user.competencies)

  const current = toRequest(basicInfo, competencies, original, optionsData)
  const initial = toRequest(toBasicInfo(original), original.competencies, original, optionsData)
  const changed = JSON.stringify(current) !== JSON.stringify(initial)
  const leaving = useConfirmLeave(changed)

  const canSave =
    !save.isPending &&
    isBasicInfoComplete(basicInfo) &&
    isCompetencySelectionValid(competencies, optionsData, basicInfo.targetJobGroup)

  function handleSave() {
    const { profile, workEndTime } = current
    save.mutate(
      {
        profile,
        workEndTime:
          workEndTime !== null && workEndTime !== initial.workEndTime ? workEndTime : undefined,
      },
      {
        onSuccess: () => {
          leaving.allowLeave()
          // 설정 첫 화면이 state.saved 를 보고 알림 문구를 띄운다.
          navigate('/settings', { replace: true, state: { saved: true } })
        },
      },
    )
  }

  return (
    // 여백은 시안(1440px) 좌표 기준
    <div className="flex flex-col items-center pt-[57px] pb-[114px]">
      <div className="flex w-[500px] flex-col">
        <h2 className="text-center text-h2 font-semibold text-black-500">정보 수정</h2>
        <p className="mt-xs text-center text-body2 text-black-300">*표시는 필수 입력 항목입니다.</p>

        {/* fieldset disabled: 저장하는 동안 안의 입력칸과 버튼을 한꺼번에 막는다 */}
        <fieldset disabled={save.isPending} className="contents">
          <BasicInfoFields
            value={basicInfo}
            onChange={(part) => setBasicInfo((previous) => ({ ...previous, ...part }))}
            options={options}
          />

          <FieldLabel className="mt-3xl">현재 인턴 경험을 통해 얻고 싶은 역량</FieldLabel>
          {/* 시안은 직군 안내 문구가 잘못 복사돼 있어 가입 화면(0-4)의 문구를 쓴다 */}
          <p className="mt-2xs pl-[11.5px] text-body3 text-black-300">
            현재 인턴 경험을 통해 얻고 싶은 역량을 선택해 주세요. 중복 선택이 가능합니다.
          </p>
          <div className="mt-m">
            <CompetencyFields
              options={optionsData}
              targetJobGroup={basicInfo.targetJobGroup}
              selected={competencies}
              onChange={setCompetencies}
            />
          </div>
        </fieldset>

        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className="mt-3xl h-[42px] cursor-pointer rounded-m bg-primary-500 text-button font-semibold text-white disabled:cursor-default disabled:bg-gray-400"
        >
          {save.isPending ? '저장하는 중…' : '저장하기'}
        </button>
        {save.error && (
          <p role="alert" className="mt-m text-center text-body3 text-danger">
            {save.error.message}
          </p>
        )}
      </div>

      {leaving.asking && (
        <DangerConfirmModal
          title="저장하지 않고 나가시겠습니까?"
          description="수정한 내용이 저장되지 않습니다."
          confirmLabel="나가기"
          onCancel={leaving.stay}
          onConfirm={leaving.leave}
        />
      )}
    </div>
  )
}
