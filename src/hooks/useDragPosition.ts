import { useRef, useState, type PointerEvent, type RefObject } from 'react'

type Offset = { x: number; y: number }

// 손잡이(예: 모달 제목 줄)를 누른 채 끌어서 상자를 옮기는 기능.
// 원래 자리에서 얼마나 옮겼는지(offset)만 기억하고, 상자에는 transform 으로 적용한다.
// 상자가 화면 밖으로 나가지 않게 막는다. 컴포넌트가 새로 열리면 원래 자리(0, 0)에서 시작한다.
export function useDragPosition(boxRef: RefObject<HTMLElement | null>) {
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 })
  // 끄는 중일 때만 값이 있다: 누른 지점, 그때의 offset, 움직일 수 있는 범위
  const dragRef = useRef<{
    startX: number
    startY: number
    startOffset: Offset
    min: Offset
    max: Offset
  } | null>(null)

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    // 손잡이 안의 버튼(닫기 X)을 누른 것은 끌기가 아니다
    if ((event.target as HTMLElement).closest('button')) return
    const box = boxRef.current?.getBoundingClientRect()
    if (!box) return
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      startOffset: offset,
      // 지금 위치에서 왼쪽·위로는 화면 끝까지, 오른쪽·아래로는 상자 끝이 화면 끝에 닿을 때까지
      min: { x: offset.x - box.left, y: offset.y - box.top },
      max: {
        x: offset.x + (window.innerWidth - box.right),
        y: offset.y + (window.innerHeight - box.bottom),
      },
    }
    // 포인터가 손잡이 밖으로 빨리 나가도 계속 따라오게 한다
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
    setOffset({
      x: clamp(drag.startOffset.x + event.clientX - drag.startX, drag.min.x, drag.max.x),
      y: clamp(drag.startOffset.y + event.clientY - drag.startY, drag.min.y, drag.max.y),
    })
  }

  const onPointerUp = () => {
    dragRef.current = null
  }

  return {
    offset,
    // 손잡이 요소에 그대로 펼쳐 넣는다: <div {...handleProps}>
    handleProps: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  }
}
