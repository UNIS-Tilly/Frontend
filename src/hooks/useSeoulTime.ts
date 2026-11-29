import { useEffect, useState } from 'react'

function readSeoulTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date())
}

// 지금 시각(서울, 'HH:mm'). 15초마다 다시 확인해서, 화면을 켜 둔 채 시간이 지나면 화면이 따라 바뀐다.
export function useSeoulTime() {
  const [time, setTime] = useState(readSeoulTime)

  useEffect(() => {
    const timer = setInterval(() => setTime(readSeoulTime()), 15_000)
    return () => clearInterval(timer)
  }, [])

  return time
}
