import { useEffect, useState } from 'react'

// 장면의 한 순간: 시작하고 at 밀리초가 지나면 상태에서 change 에 적힌 값만 바꾼다.
export type SceneStep<State> = { at: number; change: Partial<State> }

// 온보딩 애니메이션용 훅. 처음 상태에서 시작해 steps 를 시간에 맞춰 적용하고, duration 뒤에 처음부터 반복한다.
// 움직임 자체(커서 이동 등)는 CSS transition 이 부드럽게 이어 준다.
// initial 과 steps 는 컴포넌트 바깥의 상수를 넘겨야 한다. (렌더링마다 새로 만들면 계속 처음부터 다시 시작한다)
export function useScene<State>(
  initial: State,
  steps: SceneStep<State>[],
  duration: number,
): State {
  // 컴퓨터에서 "동작 줄이기"를 켠 사용자에게는 움직이지 않고 마지막 모습을 보여 준다.
  const [reduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [state, setState] = useState(initial)

  useEffect(() => {
    if (reduceMotion) return

    let timers: number[] = []
    function play() {
      setState(initial)
      timers = steps.map(({ at, change }) =>
        window.setTimeout(() => setState((current) => ({ ...current, ...change })), at),
      )
      timers.push(window.setTimeout(play, duration))
    }
    play()
    // 팝업을 닫거나 다음 장으로 넘어가면 남은 예약을 모두 취소한다.
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [initial, steps, duration, reduceMotion])

  if (reduceMotion) {
    return steps.reduce((result, step) => ({ ...result, ...step.change }), initial)
  }
  return state
}
