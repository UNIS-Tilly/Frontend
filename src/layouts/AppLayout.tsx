import { NavLink, Outlet, useLocation } from 'react-router'
import logoUrl from '../assets/logo.svg'
import {
  ArchiveIcon,
  HomeIcon,
  InsightIcon,
  RecordIcon,
  SettingsIcon,
} from '../components/MenuIcons'
import NotificationBell from '../components/NotificationBell'

// 왼쪽 사이드바에 보여줄 메뉴. 기능명세서의 1depth 순서와 같다. (PC 1440px 기준 디자인이라 모바일 탭은 없다)
const MENUS = [
  { to: '/', label: '홈', end: true, Icon: HomeIcon },
  { to: '/record', label: '기록', end: false, Icon: RecordIcon },
  { to: '/archive', label: '아카이브', end: false, Icon: ArchiveIcon },
  { to: '/insights', label: '인사이트', end: false, Icon: InsightIcon },
  { to: '/settings', label: '환경 설정', end: false, Icon: SettingsIcon },
]

// 로그인 후 모든 화면에 공통으로 씌우는 틀. 실제 화면은 <Outlet /> 자리에 들어온다.
export default function AppLayout() {
  const { pathname } = useLocation()

  // 상단 바에 보여줄 화면 이름: 지금 주소와 맞는 메뉴의 이름을 쓴다.
  const currentMenu = MENUS.find((menu) =>
    menu.end ? pathname === menu.to : pathname.startsWith(menu.to),
  )

  return (
    // min-w-[860px]: 창을 이보다 좁히면 화면을 줄이지 않고 가로 스크롤이 생긴다.
    // PC 창 줄임만 지원한다(2026-12-04 결정, 최소 폭 1024 → 860 으로 낮춤). 창을 줄이면 1280px 미만에서 사이드바가 먼저 접히고(아래 max-xl:),
    // 1180px 미만에서 내용 배치가 바뀐다(각 페이지의 max-compact:, 기준점은 index.css).
    <div className="flex min-h-screen min-w-[860px]">
      {/* 사이드바: 너비 256, 화면 높이만큼 고정(스크롤해도 따라온다)
          창이 1280px 보다 좁으면(max-xl) 아이콘만 남긴 88px 로 접어서 내용 칸을 넓힌다(2026-12-04 결정, 시안 없음).
          z-30: 접혔을 때 메뉴 이름 말풍선이 오른쪽 내용 위에 보이게 한다. */}
      <aside className="sticky top-0 z-30 h-screen w-64 shrink-0 bg-white px-xl pt-xl max-xl:w-[88px] max-xl:px-[21px]">
        <img src={logoUrl} alt="TILLY" className="h-[19px] w-[85px] max-xl:hidden" />
        {/* 접혔을 때는 글자 로고가 들어가지 않아서 새싹 아이콘(브라우저 탭 아이콘과 같은 그림)을 보여 준다 */}
        <img src="/favicon.png" alt="TILLY" className="mx-auto hidden size-8 max-xl:block" />

        <nav className="mt-xl flex flex-col gap-xs">
          {MENUS.map(({ to, label, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                // 아이콘 위치(x43)와 글자 위치(x78)를 시안 좌표에 맞춘 값이라 11px 이다
                // group: 접혔을 때 마우스를 올리면 안쪽 말풍선을 보여 주려고 붙인다
                `group relative flex items-center gap-[11px] rounded-s px-[11px] py-xs text-body2 ${
                  isActive ? 'bg-primary-100 text-primary-600' : 'text-black-500'
                }`
              }
            >
              {/* 아이콘은 글자 색(currentColor)을 따라가서 선택된 메뉴만 파랗게 보인다 */}
              <Icon className="size-6 shrink-0" />
              {/* 접혔을 때 메뉴 이름은 화면에서만 숨기고(sr-only) 화면 읽기 프로그램에는 그대로 읽힌다 */}
              <span className="max-xl:sr-only">{label}</span>
              {/* 접혔을 때만: 마우스를 올리면 아이콘 오른쪽에 메뉴 이름 말풍선 */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-full ml-xs hidden -translate-y-1/2 rounded-s bg-black-500 px-xs py-2xs text-caption whitespace-nowrap text-white max-xl:group-hover:block"
              >
                {label}
              </span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        {/* 상단 바: 화면 이름(왼쪽) + 알림 종 아이콘(오른쪽, 시안 x1335~1359 → 오른쪽 여백 81px)
            max-compact:pr-xl: 좁은 창에서 화면 오른쪽 여백을 32로 줄일 때 알림 종도 같이 맞춘다.
            sticky top-0: 화면을 아래로 스크롤해도 상단 바는 맨 위에 붙어 있다(2026-12-04 디자인 피드백).
            z-40: 스크롤되는 내용(카드·드롭다운)보다 위에, 모달(z-50)보다는 아래에 그린다. */}
        <header className="sticky top-0 z-40 flex h-[82px] items-center justify-between bg-white pr-[81px] pl-2xl max-compact:pr-xl">
          <h1 className="text-h3 font-semibold">{currentMenu?.label}</h1>
          <NotificationBell />
        </header>

        {/* 화면마다 시안의 여백이 달라서, 바깥 여백은 각 페이지가 직접 정한다 */}
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
