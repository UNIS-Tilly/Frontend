import { useScene, type SceneStep } from '../../hooks/useScene'
import { EXAMPLE_MEMO, EXAMPLE_REFLECTION } from './exampleTexts'
import OnboardingRecordScreen from './OnboardingRecordScreen'
import OnboardingStage from './OnboardingStage'
import { click, moveCursor, typeText, type CursorState } from './sceneSteps'

// 온보딩 3번 장면: 기록 화면을 내려 하루 회고를 적는다.
// 참고 영상: 기획이 준 화면 녹화(하루 회고 입력). 앞 장면에서 쓴 메모가 남아 있는 상태에서 시작한다.

type State = {
  cursor: CursorState
  scroll: 'top' | 'reflection'
  highlight: boolean
  focused: boolean
  reflection: string
}

const INITIAL: State = {
  cursor: { x: 1060, y: 480, pressed: false },
  scroll: 'top',
  highlight: false,
  focused: false,
  reflection: '',
}

// 시간표 (밀리초). 좌표는 1440×900 화면 기준
const STEPS: SceneStep<State>[] = [
  { at: 900, change: { scroll: 'reflection' } },
  { at: 1900, change: { highlight: true } },
  moveCursor(2500, 990, 300),
  ...click<State>(3150, 990, 300, { focused: true }),
  ...typeText<State>(3600, EXAMPLE_REFLECTION, (reflection) => ({ reflection })),
]
const DURATION = 12000

export default function OnboardingReflectionScene() {
  const scene = useScene(INITIAL, STEPS, DURATION)

  return (
    <OnboardingStage menu="기록" cursor={scene.cursor}>
      <OnboardingRecordScreen
        memo={EXAMPLE_MEMO}
        scroll={scene.scroll}
        reflection={scene.reflection}
        reflectionFocused={scene.focused}
        highlightReflection={scene.highlight}
      />
    </OnboardingStage>
  )
}
