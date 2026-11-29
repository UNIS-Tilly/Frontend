// 백엔드 notification 패키지의 DTO와 모양을 맞춘다. (API_SPEC v0.5 13장)

export type NotificationType = 'TASK_DUE_SOON' | 'INSIGHT_PUBLISHED' | 'RECORD_REMINDER'

// 알림을 눌렀을 때 이동할 대상
export type NotificationTarget = {
  type: 'TASK' | 'INSIGHT' | 'RECORD'
  id: number | null // 할 일 ID 또는 인사이트 ID. RECORD 는 null
  date: string | null // 'YYYY-MM-DD' (TASK=배정일, INSIGHT=주 시작일, RECORD=그날)
}

export type AppNotification = {
  id: number
  type: NotificationType
  title: string // 문구는 서버가 만들어 준다
  body: string
  read: boolean
  createdAt: string // 'YYYY-MM-DDTHH:mm:ss' (서울 시간, 오프셋 없음). "방금 전" 같은 표시는 프론트가 계산한다
  target: NotificationTarget | null
}

// GET /api/notifications 응답 (최신순)
export type NotificationPage = {
  unreadCount: number
  items: AppNotification[]
  page: number
  size: number
  totalElements: number
  hasNext: boolean
}

// 안 읽은 개수 조회·읽음 처리의 응답
export type UnreadCount = {
  unreadCount: number
}
