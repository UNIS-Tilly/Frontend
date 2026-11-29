import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router'

type Options = {
  hasUnsaved: () => boolean
  flush: () => Promise<boolean>
  failed: boolean // 마지막 저장이 실패한 상태인지
  saveOnUnload: () => void // 탭을 닫는 순간에 보내는 마지막 저장
}

// 저장 안 된 내용이 있을 때 화면을 떠나는 것을 챙기는 훅.
//  1) 앱 안에서 이동(메뉴·날짜·알림·뒤로 가기): 잠시 막고 먼저 저장한다. 성공하면 그대로 이동하고,
//     실패했을 때만 "나가시겠습니까?" 팝업을 띄우도록 알려 준다. (2026-11-30 결정)
//  2) 탭 닫기·새로고침: 마지막 저장을 보낸다. 이미 저장에 실패한 상태면 브라우저의 확인 창도 띄운다.
export function useSaveBeforeLeave({ hasUnsaved, flush, failed, saveOnUnload }: Options) {
  // 저장 안 된 내용이 있으면 이동을 'blocked' 상태로 멈춘다.
  const blocker = useBlocker(() => hasUnsaved())
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    if (blocker.state !== 'blocked') return

    // 저장하는 사이에 다른 곳으로 또 이동을 시도하면, 먼저 시작한 처리는 버린다.
    let cancelled = false
    async function saveThenLeave() {
      // 저장하는 동안 더 입력했으면 그것까지 저장한 뒤에 이동한다.
      let ok = await flush()
      while (ok && hasUnsaved()) ok = await flush()

      if (cancelled) return
      if (ok) blocker.proceed?.()
      else setSaveFailed(true)
    }
    void saveThenLeave()
    return () => {
      cancelled = true
    }
  }, [blocker, flush, hasUnsaved])

  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (!hasUnsaved()) return
      saveOnUnload()
      if (failed) event.preventDefault() // "사이트에서 나가시겠습니까?" 브라우저 기본 창
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsaved, failed, saveOnUnload])

  return {
    askToLeave: blocker.state === 'blocked' && saveFailed,
    stay: () => {
      setSaveFailed(false)
      blocker.reset?.()
    },
    leave: () => {
      setSaveFailed(false)
      blocker.proceed?.() // 저장 안 된 내용은 버리고 이동한다
    },
  }
}
