import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'

// 저장하지 않은 수정 내용이 있을 때 화면을 떠나려 하면 확인하는 훅. (자동저장이 없는 정보 수정 화면)
//  1) 앱 안에서 이동(메뉴·알림·뒤로 가기): 잠시 막고 asking 을 true 로 알려 준다 → 팝업
//  2) 탭 닫기·새로고침: 브라우저의 기본 확인 창을 띄운다
export function useConfirmLeave(hasUnsaved: boolean) {
  // 저장에 성공한 뒤의 이동은 막지 않는다. (ref: 값을 바꿔도 화면을 다시 그리지 않고 바로 읽을 수 있다)
  const allowedRef = useRef(false)
  const blocker = useBlocker(() => hasUnsaved && !allowedRef.current)

  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (hasUnsaved) event.preventDefault()
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsaved])

  return {
    asking: blocker.state === 'blocked',
    stay: () => blocker.reset?.(),
    leave: () => blocker.proceed?.(), // 저장 안 된 내용은 버리고 이동한다
    allowLeave: () => {
      allowedRef.current = true
    },
  }
}
