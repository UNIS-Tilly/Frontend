import { useEffect } from 'react'

// 화면에 머무는 시간
const DURATION_MS = 3000

type Props = {
  message: string
  onClose: () => void
}

// 화면 아래에 잠깐 떴다가 사라지는 알림 문구. 시안에 없어 디자인 시스템 색(Black 500, 흰 글자)으로 만들었다.
export default function Toast({ message, onClose }: Props) {
  useEffect(() => {
    const timer = setTimeout(onClose, DURATION_MS)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2xl z-50 flex justify-center">
      <p role="status" className="rounded-full bg-black-500 px-l py-s text-body3 text-white">
        {message}
      </p>
    </div>
  )
}
