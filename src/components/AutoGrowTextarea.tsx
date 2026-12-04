import { useCallback, useEffect, useLayoutEffect, useRef, type TextareaHTMLAttributes } from 'react'

// 내용이 길어지면 아래로 늘어나는 여러 줄 입력칸. 스크롤바 없이 전체 내용이 다 보인다.
// 다른 속성(value, onChange, placeholder …)은 일반 textarea 와 똑같이 넘기면 된다.
export default function AutoGrowTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null)

  // 높이를 내용에 맞춘다: 한 번 줄였다가(auto) 실제 내용 높이(scrollHeight) + 위아래 테두리로 다시 키운다.
  const fitHeight = useCallback(() => {
    const element = ref.current
    if (!element) return
    element.style.height = 'auto'
    const border = element.offsetHeight - element.clientHeight
    element.style.height = `${element.scrollHeight + border}px`
  }, [])

  // 글자가 바뀔 때마다 (화면에 그리기 전에 맞춰서 깜빡이지 않게 useLayoutEffect)
  useLayoutEffect(fitHeight, [fitHeight, props.value])

  // 창 너비가 바뀌면 줄바꿈 위치가 달라지므로 다시 맞춘다
  useEffect(() => {
    window.addEventListener('resize', fitHeight)
    return () => window.removeEventListener('resize', fitHeight)
  }, [fitHeight])

  return <textarea ref={ref} rows={1} {...props} />
}
