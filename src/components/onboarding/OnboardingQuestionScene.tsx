import { useScene, type SceneStep } from '../../hooks/useScene'
import { EXAMPLE_ANSWER, EXAMPLE_MEMO, EXAMPLE_REFLECTION } from './exampleTexts'
import OnboardingRecordScreen from './OnboardingRecordScreen'
import OnboardingStage from './OnboardingStage'
import { click, moveCursor, typeText, type CursorState } from './sceneSteps'

// 온보딩 4번 장면: Tilly 확장 질문에 답하고 다음 질문으로 넘어간다.
// 참고 영상: 기획이 준 화면 녹화(확장 질문 답변). 하루 회고까지 쓴 상태에서 시작한다.

type State = {
  cursor: CursorState
  scroll: 'reflection' | 'question'
  highlight: boolean
  focused: boolean
  answer: string
  questionStep: 1 | 2
}

const INITIAL: State = {
  cursor: { x: 1060, y: 480, pressed: false },
  scroll: 'reflection',
  highlight: false,
  focused: false,
  answer: '',
  questionStep: 1,
}

// 시간표 (밀리초). 좌표는 1440×900 화면 기준
const STEPS: SceneStep<State>[] = [
  { at: 900, change: { scroll: 'question' } },
  { at: 1900, change: { highlight: true } },
  moveCursor(2500, 990, 383),
  ...click<State>(3150, 990, 383, { focused: true }),
  ...typeText<State>(3600, EXAMPLE_ANSWER, (answer) => ({ answer })),
  // "다음"을 누르면 두 번째 질문으로
  moveCursor(7300, 1254, 484),
  ...click<State>(7950, 1254, 484, { questionStep: 2, focused: false, highlight: false }),
]
const DURATION = 11000

export default function OnboardingQuestionScene() {
  const scene = useScene(INITIAL, STEPS, DURATION)

  return (
    <OnboardingStage menu="기록" cursor={scene.cursor}>
      <OnboardingRecordScreen
        memo={EXAMPLE_MEMO}
        reflection={EXAMPLE_REFLECTION}
        scroll={scene.scroll}
        answer={scene.answer}
        answerFocused={scene.focused}
        highlightQuestion={scene.highlight}
        questionStep={scene.questionStep}
      />
    </OnboardingStage>
  )
}
