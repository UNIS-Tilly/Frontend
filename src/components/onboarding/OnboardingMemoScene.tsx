import { useScene, type SceneStep } from '../../hooks/useScene'
import OnboardingRecordScreen from './OnboardingRecordScreen'
import OnboardingStage from './OnboardingStage'
import { click, moveCursor, typeText, type CursorState } from './sceneSteps'

// 온보딩 2번 장면: 기록 화면에서 업무 메모를 짧게 남긴다.
// 참고 영상: 기획이 준 화면 녹화(업무 메모 입력).

const MEMO = '오늘은 ○○사의 서비스를 조사했다. 조사 과정에서 비교 기준의 중요성을 느꼈다.'

type State = {
  cursor: CursorState
  highlight: boolean
  focused: boolean
  memo: string
}

const INITIAL: State = {
  cursor: { x: 1060, y: 480, pressed: false },
  highlight: false,
  focused: false,
  memo: '',
}

// 시간표 (밀리초). 좌표는 1440×900 화면 기준
const STEPS: SceneStep<State>[] = [
  { at: 700, change: { highlight: true } },
  moveCursor(1500, 990, 338),
  ...click<State>(2150, 990, 338, { focused: true }),
  ...typeText<State>(2600, MEMO, (memo) => ({ memo })),
]
const DURATION = 10000

export default function OnboardingMemoScene() {
  const scene = useScene(INITIAL, STEPS, DURATION)

  return (
    <OnboardingStage menu="기록" cursor={scene.cursor}>
      <OnboardingRecordScreen
        memo={scene.memo}
        memoFocused={scene.focused}
        highlightMemo={scene.highlight}
      />
    </OnboardingStage>
  )
}
