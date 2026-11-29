import { useScene, type SceneStep } from '../../hooks/useScene'
import { EXAMPLE_ANSWER, EXAMPLE_MEMO, EXAMPLE_REFLECTION } from './exampleTexts'
import OnboardingInsightScreen from './OnboardingInsightScreen'
import OnboardingRecordScreen from './OnboardingRecordScreen'
import OnboardingStage from './OnboardingStage'
import { click, moveCursor, type CursorState } from './sceneSteps'

// 온보딩 5번 장면: 인사이트 메뉴로 가서 한 주의 리포트를 본다.
// 참고 영상: 기획이 준 화면 녹화(인사이트 리포트). 4번 장면이 끝난 기록 화면에서 시작한다.

type State = {
  cursor: CursorState
  view: 'record' | 'insights'
  grown: boolean
  scroll: 'top' | 'strengths' | 'actions'
  highlight: 'none' | 'strengths' | 'actions'
}

const INITIAL: State = {
  cursor: { x: 1254, y: 484, pressed: false },
  view: 'record',
  grown: false,
  scroll: 'top',
  highlight: 'none',
}

// 시간표 (밀리초). 좌표는 1440×900 화면 기준
const STEPS: SceneStep<State>[] = [
  // 왼쪽 메뉴의 "인사이트"를 누른다
  moveCursor(600, 110, 254),
  ...click<State>(1250, 110, 254, { view: 'insights' }),
  { at: 2000, change: { grown: true } },
  moveCursor(2400, 1120, 560),
  { at: 4200, change: { scroll: 'strengths' } },
  { at: 5000, change: { highlight: 'strengths' } },
  { at: 7600, change: { highlight: 'none', scroll: 'actions' } },
  { at: 8500, change: { highlight: 'actions' } },
]
const DURATION = 12500

export default function OnboardingInsightScene() {
  const scene = useScene(INITIAL, STEPS, DURATION)
  const onRecord = scene.view === 'record'

  return (
    <OnboardingStage menu={onRecord ? '기록' : '인사이트'} cursor={scene.cursor}>
      {onRecord ? (
        <OnboardingRecordScreen
          memo={EXAMPLE_MEMO}
          reflection={EXAMPLE_REFLECTION}
          scroll="question"
          answer={EXAMPLE_ANSWER}
          questionStep={2}
        />
      ) : (
        <OnboardingInsightScreen
          grown={scene.grown}
          scroll={scene.scroll}
          highlight={scene.highlight}
        />
      )}
    </OnboardingStage>
  )
}
