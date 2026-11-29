import { createContext } from 'react'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export type AuthContextValue = {
  status: AuthStatus
  // 로그인/가입이 성공했을 때 Access Token 을 받아 "로그인된 상태"로 바꾼다.
  completeLogin: (accessToken: string) => void
  signOut: () => Promise<void> // 서버 로그아웃에 실패하면 에러를 던진다
  // 서버 요청 없이 이 기기의 로그인 상태만 지운다. (탈퇴 성공 뒤)
  clearSession: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
