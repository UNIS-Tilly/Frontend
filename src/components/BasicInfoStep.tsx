import { useProfileOptions } from '../hooks/useProfileOptions'
import { isBasicInfoComplete } from '../lib/profile'
import type { BasicInfoForm } from '../types/user'
import BasicInfoFields from './BasicInfoFields'

type Props = {
  value: BasicInfoForm
  onChange: (changed: Partial<BasicInfoForm>) => void // 바뀐 칸만 넘긴다
  onNext: () => void
}

// 가입 2단계: 기본 정보. 시안: docs/design/screens/0-signup/0-3-basic-information.svg
export default function BasicInfoStep({ value, onChange, onNext }: Props) {
  const options = useProfileOptions()

  return (
    <div className="flex w-[500px] flex-col">
      <h1 className="text-center text-h2 font-semibold text-black-500">
        기본 정보를 입력해 주세요.
      </h1>
      <p className="mt-xs text-center text-body2 text-black-300">*표시는 필수 입력 항목입니다.</p>

      <BasicInfoFields value={value} onChange={onChange} options={options} />

      {/* * 표시(필수) 항목을 다 채우기 전에는 회색으로 막혀 있다 */}
      <button
        type="button"
        onClick={onNext}
        disabled={!isBasicInfoComplete(value)}
        className="mt-3xl h-[42px] cursor-pointer rounded-m bg-primary-500 text-button font-semibold text-white disabled:cursor-default disabled:bg-gray-400"
      >
        다음
      </button>
    </div>
  )
}
