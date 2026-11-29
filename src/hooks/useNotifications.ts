import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications'

// 새 알림이 있는지 서버에 다시 묻는 주기. 서버가 알림을 보내 주는(push) 방식이 없어서 프론트가 계속 묻는다.
// 1분은 늦게 느껴져 10초로 줄였다. (2026-11-30 결정. 서버가 시간 알림을 만드는 주기는 1분)
const POLL_INTERVAL_MS = 10_000

// 알림에 필요한 서버 요청을 모은 훅. listEnabled 는 알림 패널이 열려 있는지.
export function useNotifications(listEnabled: boolean) {
  const queryClient = useQueryClient()

  // 배지: 주기적으로 조회한다(폴링). 브라우저 탭이 가려져 있는 동안에는 TanStack Query 가 알아서 쉬고,
  // 'always' 덕분에 탭으로 돌아오면 주기를 기다리지 않고 바로 다시 조회한다.
  const unread = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: getUnreadCount,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: 'always',
  })

  // 목록: 패널이 열려 있을 때만 가져온다. staleTime 0 이라 열 때마다 새로 받고,
  // 열어 둔 동안에도 같은 주기로 갱신해 새 알림이 바로 끼어든다.
  const list = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: getNotifications,
    enabled: listEnabled,
    staleTime: 0,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: 'always',
  })

  // 읽음 처리 뒤에는 성공·실패와 상관없이 배지와 목록을 다시 받는다.
  // (실패 중 404 = 이미 없어진 알림이라 목록을 새로 받아야 화면에서 사라진다)
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] })

  const readOne = useMutation({ mutationFn: markNotificationRead, onSettled: refresh })
  const readAll = useMutation({ mutationFn: markAllNotificationsRead, onSettled: refresh })

  return { unread, list, readOne, readAll }
}
