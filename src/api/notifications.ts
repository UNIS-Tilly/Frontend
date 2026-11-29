import type { NotificationPage, UnreadCount } from '../types/notification'
import { apiFetch } from './client'

// 알림 API 모음 (API_SPEC v0.5 13장)

// 알림 목록. 시안에 "더보기"가 없어서 최신 20개만 가져온다. (2026-11-30 결정)
export function getNotifications() {
  return apiFetch<NotificationPage>('/api/notifications?page=0&size=20')
}

// 종 아이콘 배지를 주기적으로 갱신할 때 쓰는 가벼운 조회
export function getUnreadCount() {
  return apiFetch<UnreadCount>('/api/notifications/unread-count')
}

// 알림 하나 읽음. 이미 읽은 알림이어도 성공한다. 없는 알림이면 404 NOTIFICATION_NOT_FOUND
export function markNotificationRead(notificationId: number) {
  return apiFetch<UnreadCount>(`/api/notifications/${notificationId}/read`, { method: 'PATCH' })
}

// "모두 읽음"
export function markAllNotificationsRead() {
  return apiFetch<UnreadCount>('/api/notifications/read-all', { method: 'POST' })
}
