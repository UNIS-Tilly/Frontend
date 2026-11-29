import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useCloseOnOutside } from '../hooks/useCloseOnOutside'
import { useNotifications } from '../hooks/useNotifications'
import { formatTimeAgo } from '../lib/date'
import type { AppNotification } from '../types/notification'

// 상단 바 오른쪽의 종 아이콘 + 누르면 열리는 알림 패널.
// 시안: docs/design/screens/1-home/1-7-home-notification.svg
// 패널 위치는 시안 기준: 화면 위에서 70px, 오른쪽에서 56px (상단 바와 살짝 겹친다)
export default function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  useCloseOnOutside(containerRef, open, () => setOpen(false))

  const { unread, list, readOne, readAll } = useNotifications(open)
  // 개수를 아직 못 받았거나 실패하면 0으로 보고 배지를 숨긴다. (알림 때문에 화면을 방해하지 않는다)
  const unreadCount = unread.data?.unreadCount ?? 0
  const actionError = readAll.error ?? readOne.error

  function toggle() {
    if (!open) {
      void unread.refetch() // 목록과 배지 숫자가 어긋나지 않게 열 때 같이 새로 받는다
      readOne.reset() // 지난번 오류 문구는 지운다
      readAll.reset()
    }
    setOpen(!open)
  }

  // 알림을 누르면: 읽음 처리 → 알림이 가리키는 화면으로 이동
  function handleSelect(notification: AppNotification) {
    if (!notification.read) readOne.mutate(notification.id)

    const { target } = notification
    if (!target) return
    setOpen(false)
    // TODO(인사이트 화면을 만들 때): 넘겨준 date / insightId 를 읽어 해당 리포트를 연다.
    if (target.type === 'TASK') navigate('/', { state: { date: target.date } })
    else if (target.type === 'RECORD') {
      navigate(target.date ? `/record?date=${target.date}` : '/record')
    } else navigate('/insights', { state: { insightId: target.id, date: target.date } })
  }

  return (
    <div ref={containerRef}>
      <button
        type="button"
        aria-label={unreadCount > 0 ? `알림 (안 읽은 알림 ${unreadCount}개)` : '알림'}
        aria-expanded={open}
        onClick={toggle}
        className="grid size-6 cursor-pointer place-items-center text-black-500"
      >
        <BellIcon hasUnread={unreadCount > 0} />
      </button>

      {open && (
        <section
          aria-label="알림"
          // 알림이 많으면 화면 아래 24px 를 남기고 목록만 스크롤한다 (시안은 4개라 스크롤 상태가 없다)
          className="fixed top-[70px] right-3xl z-40 flex max-h-[calc(100vh-94px)] w-[400px] flex-col overflow-hidden rounded-m bg-white shadow-panel"
        >
          <div className="flex h-[61px] shrink-0 items-center justify-between px-l">
            <div className="flex items-center gap-2xs">
              <h2 className="text-h3 font-semibold text-black-500">알림</h2>
              {unreadCount > 0 && (
                <span className="grid h-[22px] min-w-[25px] place-items-center rounded-full bg-primary-500 px-xs text-body3 text-white">
                  {unreadCount}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => readAll.mutate()}
              disabled={readAll.isPending}
              className="cursor-pointer text-body2 text-primary-600 disabled:cursor-default"
            >
              모두 읽음
            </button>
          </div>

          {/* 읽음 처리 실패 문구 (시안에 없는 상태) */}
          {actionError && (
            <p role="alert" className="shrink-0 px-l pb-xs text-body3 text-danger">
              {actionError.message}
            </p>
          )}

          {/* 목록 / 불러오는 중 / 실패 / 빈 상태. 시안에는 목록만 있어서 나머지 문구는 임시다 */}
          {!list.data && list.isError && (
            <div className="flex flex-col items-center gap-xs px-l py-2xl text-center">
              <p className="text-body3 text-black-300">{list.error.message}</p>
              <button
                type="button"
                onClick={() => void list.refetch()}
                className="cursor-pointer text-body3 text-primary-600 underline"
              >
                다시 시도
              </button>
            </div>
          )}
          {!list.data && !list.isError && (
            <p className="px-l py-2xl text-center text-body3 text-black-300">
              알림을 불러오는 중이에요…
            </p>
          )}
          {list.data && list.data.items.length === 0 && (
            <p className="px-l py-2xl text-center text-body3 text-black-300">알림이 없어요.</p>
          )}
          {list.data && list.data.items.length > 0 && (
            <ul className="overflow-y-auto">
              {list.data.items.map((notification) => (
                <li key={notification.id}>
                  {/* 안 읽은 알림은 흰 배경 + 파란 점, 읽은 알림은 회색 배경 (디자이너 전언) */}
                  <button
                    type="button"
                    onClick={() => handleSelect(notification)}
                    className={`flex w-full cursor-pointer items-start justify-between gap-s px-l py-m text-left ${
                      notification.read ? 'bg-gray-100' : 'bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-body2 text-black-500">{notification.title}</p>
                      <p className="mt-2xs text-body3 break-keep text-black-300">
                        {notification.body}
                      </p>
                      <p className="mt-2xs text-caption font-normal text-gray-500">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>
                    {!notification.read && (
                      <span
                        aria-label="안 읽음"
                        className="mt-xs size-2 shrink-0 rounded-full bg-primary-500"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}

// 종 아이콘 (시안 components/notification.svg). 안 읽은 알림이 있으면 오른쪽 위에 빨간 점.
function BellIcon({ hasUnread }: { hasUnread: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6"
      aria-hidden="true"
    >
      {/* 시안 원본 좌표가 (21, 21)만큼 밀려 있어서 되돌린다 */}
      <g transform="translate(-21 -21)">
        <path d="M36.25 40.5834C36.25 41.4454 35.9076 42.272 35.2981 42.8815C34.6886 43.491 33.862 43.8334 33 43.8334C32.138 43.8334 31.3114 43.491 30.7019 42.8815C30.0924 42.272 29.75 41.4454 29.75 40.5834M33.7811 25.42L32.1929 25.4168C28.5702 25.4081 25.4253 28.3515 25.4004 31.9168V36.0226C25.4004 36.8784 25.2921 37.7137 24.8252 38.4254L24.5142 38.8999C24.0408 39.6193 24.55 40.5834 25.4004 40.5834H40.5996C41.45 40.5834 41.9581 39.6193 41.4857 38.8999L41.1748 38.4254C40.709 37.7137 40.5996 36.8773 40.5996 36.0215V31.9179C40.5562 28.3515 37.4037 25.4287 33.7811 25.42Z" />
        <path d="M33 22.1667C33.5746 22.1667 34.1257 22.395 34.532 22.8013C34.9384 23.2077 35.1666 23.7588 35.1666 24.3334V25.4167H30.8333V24.3334C30.8333 23.7588 31.0616 23.2077 31.4679 22.8013C31.8742 22.395 32.4253 22.1667 33 22.1667Z" />
      </g>
      {hasUnread && <circle cx="18.5" cy="6.5" r="2.5" stroke="none" className="fill-red-500" />}
    </svg>
  )
}
