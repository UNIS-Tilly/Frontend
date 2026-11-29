import { useCallback, useEffect, useRef, useState } from 'react'

// 입력이 멈춘 뒤 이만큼 지나면 저장한다. (2026-11-24 결정: 약 3초)
const DEBOUNCE_MS = 3000

// 자동저장 훅. 저장할 내용은 모르고, "언제 save 를 부를지"만 맡는다.
//  - markChanged() : 사용자가 글자를 고칠 때마다 부른다
//  - 입력이 3초 멈추면 save 를 부른다 (디바운스: 계속 치는 동안에는 미룬다)
//  - 저장은 겹치지 않게 한 번에 하나씩, 바뀐 것이 있을 때만 보낸다
//
// "버전" 방식: 고칠 때마다 번호를 올리고, 저장에 성공한 번호를 기억한다. 두 번호가 다르면 아직 저장 안 된 것이다.
export function useAutoSave(save: () => Promise<void>) {
  const [version, setVersion] = useState(0)
  const [savedVersion, setSavedVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  // 타이머나 비동기 함수 안에서도 항상 "지금" 값을 읽으려고 ref 에도 둔다.
  // (state 는 함수가 만들어질 때의 값이 갇혀 있을 수 있다)
  const versionRef = useRef(0)
  const savedVersionRef = useRef(0)
  const saveRef = useRef(save)
  useEffect(() => {
    saveRef.current = save // 가장 최근 화면의 입력을 저장하도록 매번 바꿔 둔다
  })
  // 앞선 저장이 끝난 뒤에 다음 저장을 시작하기 위한 줄 서기
  const queueRef = useRef<Promise<boolean>>(Promise.resolve(true))

  const markChanged = useCallback(() => {
    versionRef.current += 1
    setVersion(versionRef.current)
  }, [])

  const hasUnsaved = useCallback(() => versionRef.current !== savedVersionRef.current, [])

  // 지금 바로 저장한다. 성공(또는 저장할 것 없음)이면 true, 실패하면 false
  const flush = useCallback(() => {
    queueRef.current = queueRef.current.then(async () => {
      const target = versionRef.current
      if (target === savedVersionRef.current) return true

      setSaving(true)
      try {
        await saveRef.current()
        savedVersionRef.current = target
        setSavedVersion(target)
        setFailed(false)
        return true
      } catch {
        setFailed(true)
        return false
      } finally {
        setSaving(false)
      }
    })
    return queueRef.current
  }, [])

  // 다른 저장 요청(기록 완료)을 자동저장과 겹치지 않게 줄 세워 실행한다.
  // send 가 입력 전체를 보내는 요청이라, 성공하면 그때까지의 입력은 저장된 것으로 본다.
  // 보내는 동안에는 화면에서 입력을 막아야 한다. (그 사이에 친 글자까지 저장된 것으로 보지 않게)
  const saveWith = useCallback(<T>(send: () => Promise<T>) => {
    const result = queueRef.current.then(async () => {
      const target = versionRef.current
      const response = await send()
      savedVersionRef.current = target
      setSavedVersion(target)
      setFailed(false)
      return response
    })
    // 줄 자체는 실패해도 끊기지 않게 성공/실패 값으로 바꿔 이어 둔다.
    queueRef.current = result.then(
      () => true,
      () => false,
    )
    return result
  }, [])

  // version 이 바뀔 때마다 타이머를 새로 건다. 3초 안에 또 바뀌면 이전 타이머는 취소된다.
  useEffect(() => {
    if (version === 0) return
    const timer = setTimeout(() => void flush(), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [version, flush])

  const dirty = version !== savedVersion
  // 화면에 보여 줄 저장 상태
  const status: 'idle' | 'saving' | 'saved' | 'failed' = saving
    ? 'saving'
    : failed
      ? 'failed'
      : version > 0 && !dirty
        ? 'saved'
        : 'idle'

  return { markChanged, flush, saveWith, hasUnsaved, status }
}
