import type { SceneStep } from '../../hooks/useScene'

// 온보딩 장면의 시간표를 짧게 쓰기 위한 도우미. 모든 장면이 같이 쓴다.
// <State> 는 "장면마다 다른 상태 모양"을 뜻한다. 어느 장면이든 cursor 는 가지고 있다.

export type CursorState = {
  x: number // 1440×900 화면 안의 좌표
  y: number
  pressed: boolean // 누르는 순간 (동그란 표시)
}

type WithCursor = { cursor: CursorState }

// 커서를 옮긴다
export function moveCursor<State extends WithCursor>(
  at: number,
  x: number,
  y: number,
): SceneStep<State> {
  return { at, change: { cursor: { x, y, pressed: false } } as Partial<State> }
}

// 커서가 (x, y)에서 누르고, 뗄 때 change 가 일어난다
export function click<State extends WithCursor>(
  at: number,
  x: number,
  y: number,
  change: Partial<State>,
): SceneStep<State>[] {
  return [
    { at, change: { cursor: { x, y, pressed: true } } as Partial<State> },
    { at: at + 150, change: { ...change, cursor: { x, y, pressed: false } } },
  ]
}

// 한 글자씩 입력한다. toChange: 지금까지 친 글자를 상태의 어느 칸에 넣을지
export function typeText<State>(
  at: number,
  text: string,
  toChange: (typed: string) => Partial<State>,
): SceneStep<State>[] {
  const interval = 90 // 한 글자에 걸리는 시간
  return [...text].map((_, index) => ({
    at: at + index * interval,
    change: toChange(text.slice(0, index + 1)),
  }))
}
