import { useEffect, useRef, useState, type ReactNode } from 'react'
import logoUrl from '../../assets/logo.svg'
import { ArchiveIcon, HomeIcon, InsightIcon, RecordIcon, SettingsIcon } from '../MenuIcons'
import { BellIcon } from '../NotificationBell'
import type { CursorState } from './sceneSteps'

// 예시 화면은 시안과 같은 1440×900 으로 그린 뒤 팝업 크기에 맞춰 통째로 줄인다.
const SCREEN_WIDTH = 1440
const SCREEN_HEIGHT = 900

const MENUS = [
  { label: '홈', Icon: HomeIcon },
  { label: '기록', Icon: RecordIcon },
  { label: '아카이브', Icon: ArchiveIcon },
  { label: '인사이트', Icon: InsightIcon },
  { label: '환경 설정', Icon: SettingsIcon },
]

type Props = {
  menu: string // 선택돼 보일 메뉴 이름 (상단 바 제목으로도 쓴다)
  cursor: CursorState
  children: ReactNode // 상단 바 아래의 화면 내용
}

// 온보딩 애니메이션의 공통 틀: 사이드바 + 상단 바 + 내용 + 마우스 커서.
// 보여 주기만 하는 그림이라 inert 로 클릭·키보드 이동을 모두 막는다.
export default function OnboardingStage({ menu, cursor, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  // 팝업 안의 실제 너비를 재서 축소 비율을 정한다. 창 크기가 바뀌면 다시 잰다.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / SCREEN_WIDTH)
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      inert
      aria-hidden="true"
      className="relative w-full overflow-hidden rounded-s bg-page select-none"
      style={{ aspectRatio: `${SCREEN_WIDTH} / ${SCREEN_HEIGHT}` }}
    >
      <div
        className="absolute top-0 left-0 flex origin-top-left text-left"
        style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT, transform: `scale(${scale})` }}
      >
        <div className="h-full w-64 shrink-0 bg-white px-xl pt-xl">
          <img src={logoUrl} alt="" className="h-[19px] w-[85px]" />
          <div className="mt-xl flex flex-col gap-xs">
            {MENUS.map(({ label, Icon }) => (
              <span
                key={label}
                className={`flex items-center gap-[11px] rounded-s px-[11px] py-xs text-body2 ${
                  label === menu ? 'bg-primary-100 text-primary-600' : 'text-black-500'
                }`}
              >
                <Icon className="size-6" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex h-[82px] items-center justify-between bg-white pr-[81px] pl-2xl">
            <span className="text-h3 font-semibold">{menu}</span>
            <span className="grid size-6 place-items-center">
              <BellIcon hasUnread={false} />
            </span>
          </div>
          {children}
        </div>

        <Cursor {...cursor} />
      </div>
    </div>
  )
}

// 마우스 커서. 위치가 바뀌면 CSS transition 으로 미끄러지듯 움직인다.
// 축소해서 보여 주므로 실제 커서보다 크게 그린다.
function Cursor({ x, y, pressed }: CursorState) {
  return (
    <div
      // 움직이는 시간(500ms). 시간표에서는 옮기고 650ms 뒤에 눌러, 도착한 것을 보고 누르게 한다.
      className="pointer-events-none absolute top-0 left-0 z-50 transition-transform duration-500 ease-in-out"
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <span
        className={`absolute -top-[24px] -left-[24px] size-12 rounded-full bg-primary-500/30 transition-all duration-150 ${
          pressed ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
        }`}
      />
      <svg viewBox="0 0 24 24" className="relative size-10">
        <path
          d="M2 1L2 19L7 14.5L10.5 22L14 20.5L10.5 13.5L17 13.5Z"
          className="fill-black-500 stroke-white"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
