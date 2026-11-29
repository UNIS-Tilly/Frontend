import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile, updateWorkEndTime } from '../api/users'
import type { ProfileUpdateRequest } from '../types/user'

type SaveProfile = {
  profile: ProfileUpdateRequest
  workEndTime?: string // 퇴근 시간을 바꿨을 때만
}

// 정보 수정 저장. 서버 API 가 둘로 나뉘어 있어 차례로 부른다.
// 프로필을 먼저 보내는 이유: 규칙 위반(400)은 주로 여기서 나서, 실패하면 아무것도 바뀌지 않게 하려고.
export function useSaveProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ profile, workEndTime }: SaveProfile) => {
      await updateProfile(profile)
      if (workEndTime !== undefined) await updateWorkEndTime(workEndTime)
    },
    // 일부만 저장되고 실패했을 수도 있어서, 성공·실패와 상관없이 내 정보를 새로 받는다.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  })
}
