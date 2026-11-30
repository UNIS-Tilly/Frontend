import type { ReactNode } from 'react'
import type { CompetencyOption, ProfileOptions } from '../types/meta'
import SelectChip from './SelectChip'

type Props = {
  options: ProfileOptions
  targetJobGroup: string | null // 고른 희망 직군 code
  selected: string[] // 고른 역량 code (공통 + 직군)
  onChange: (selected: string[]) => void
}

// 역량 선택 칩 두 묶음: 희망 직군의 주요 역량 + 공통 역량.
// 가입 0-4 와 환경 설정의 정보 수정(5-2)에서 같이 쓴다.
// 서버 규칙의 최대 개수를 채운 뒤에는 그 묶음의 다른 칩을 눌러도 선택되지 않는다(시안에 안내가 없어 조용히 막는다).
export default function CompetencyFields({ options, targetJobGroup, selected, onChange }: Props) {
  const { competencies, selectionRules } = options
  const jobCompetencies = competencies.filter(
    (competency) => competency.type === 'JOB' && competency.jobGroup === targetJobGroup,
  )
  const commonCompetencies = competencies.filter((competency) => competency.type === 'COMMON')

  const renderChips = (list: CompetencyOption[], max: number) => {
    // 지금 보이는 칩 중에서 고른 개수 (희망 직군을 바꾸고 돌아온 경우 예전 직군 역량은 세지 않는다)
    const count = list.filter((competency) => selected.includes(competency.code)).length

    // 칩을 누르면 선택/해제. 그 묶음이 이미 최대 개수면 새로 고르지 않는다.
    const toggle = (code: string) => {
      if (selected.includes(code)) onChange(selected.filter((item) => item !== code))
      else if (count < max) onChange([...selected, code])
    }

    return (
      <ChipGroup>
        {list.map((competency) => (
          <SelectChip
            key={competency.code}
            label={competency.label}
            selected={selected.includes(competency.code)}
            onClick={() => toggle(competency.code)}
          />
        ))}
      </ChipGroup>
    )
  }

  return (
    <>
      <SectionLabel min={selectionRules.jobMin} max={selectionRules.jobMax}>
        희망 직군의 주요 역량
      </SectionLabel>
      {renderChips(jobCompetencies, selectionRules.jobMax)}

      <SectionLabel
        min={selectionRules.commonMin}
        max={selectionRules.commonMax}
        className="mt-2xl"
      >
        공통 역량 (직군 무관)
      </SectionLabel>
      {renderChips(commonCompetencies, selectionRules.commonMax)}
    </>
  )
}

// 묶음 이름 (16px, 시안은 칩 묶음보다 12.5px 안쪽에서 시작) + 필수 표시 * + 골라야 하는 개수
// 개수 안내는 시안에 없지만, 왜 "다음"이 안 눌리는지 알 수 있게 넣었다. 숫자는 서버 규칙(selectionRules) 값이다.
function SectionLabel({
  children,
  min,
  max,
  className = '',
}: {
  children: string
  min: number
  max: number
  className?: string
}) {
  return (
    <p className={`pl-[12.5px] text-body2 text-black-500 ${className}`}>
      {children}
      <span className="text-red-500"> *</span>
      <span className="ml-xs text-body3 text-black-300">
        {min}~{max}개 선택
      </span>
    </p>
  )
}

// 칩 묶음: 줄마다 가운데 정렬. 시안의 한 줄(공통 역량 5개)이 560px 가까이 돼서 양옆을 30px 씩 넓혔다.
function ChipGroup({ children }: { children: ReactNode }) {
  return <div className="-mx-[30px] mt-m flex flex-wrap justify-center gap-m">{children}</div>
}
