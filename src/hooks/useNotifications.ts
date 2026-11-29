import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications'

// 안 읽은 개수를 다시 묻는 주기. 서버도 시간 알림을 1분 단위로 만든다. (2026-11-30 결정)
const UNREAD_POLL_INTERVAL_MS = 60_000

// 알림에 필요한 서버 요청을 모은 훅. listEnabled 는 알림 패널이 열려 있는지.
export function useNotifications(listEnabled: boolean) {
  const queryClient = useQueryClient()

  // 배지: 1분마다 조회한다(폴링). 브라우저 탭이 가려져 있는 동안에는 TanStack Query 가 알아서 쉰다.
  const unread = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: getUnreadCount,
    refetchInterval: UNREAD_POLL_INTERVAL_MS,
  })

  // 목록: 패널을 열 때만 가져오고, staleTime 0 이라 열 때마다 새로 받는다.
  const list = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: getNotifications,
    enabled: listEnabled,
    staleTime: 0,
  })

  // 읽음 처리 뒤에는 성공·실패와 상관없이 배지와 목록을 다시 받는다.
  // (실패 중 404 = 이미 없어진 알림이라 목록을 새로 받아야 화면에서 사라진다)
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] })

  const readOne = useMutation({ mutationFn: markNotificationRead, onSettled: refresh })
  const readAll = useMutation({ mutationFn: markAllNotificationsRead, onSettled: refresh })

  return { unread, list, readOne, readAll }
}
