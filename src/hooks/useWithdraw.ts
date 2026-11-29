import { useMutation } from '@tanstack/react-query'
import { withdraw } from '../api/users'
import { useAuth } from './useAuth'

// 회원 탈퇴. 성공하면 서버가 이미 로그아웃까지 처리했으므로, 이 기기의 로그인 상태만 지운다.
// (지우면 RequireAuth 가 로그인 화면으로 보낸다)
export function useWithdraw() {
  const { clearSession } = useAuth()

  return useMutation({
    mutationFn: withdraw,
    onSuccess: clearSession,
  })
}
