import { useState } from 'react'
import { Link } from 'react-router'
import { useInsightList } from '../hooks/useInsightList'
import { formatPeriod } from '../lib/date'
import type { InsightListItem, InsightSort } from '../types/insight'
import InsightSortDropdown from './InsightSortDropdown'

// 발행된 인사이트 목록. 시안: docs/design/screens/4-insight/4-1-insight-home.svg 아래 카드
export default function InsightList() {
  const [sort, setSort] = useState<InsightSort>('latest')
  const list = useInsightList(sort)
  const items = list.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <section className="rounded-m bg-white pt-l pr-[26px] pb-l pl-xl">
      <div className="flex items-center justify-between pr-[6px]">
        <h2 className="text-h3 font-semibold text-black-500">인사이트 목록</h2>
        <InsightSortDropdown value={sort} onChange={setSort} />
      </div>

      <div className="mt-[31px]">
        {list.data && items.length > 0 && (
          <ul>
            {items.map((item) => (
              <li key={item.insightId} className="border-b border-gray-400 last:border-b-0">
                <ListItem item={item} />
              </li>
            ))}
          </ul>
        )}

        {/* 아래 상태들은 시안에 없어 문구·모양이 임시다 */}
        {list.data && items.length === 0 && (
          <p className="py-3xl text-center text-body2 text-black-300">
            아직 발행된 인사이트가 없어요.
          </p>
        )}
        {list.isPending && (
          <div className="flex flex-col gap-m" aria-label="인사이트 목록을 불러오는 중">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-[74px] animate-pulse rounded-m bg-gray-200" />
            ))}
          </div>
        )}
        {list.isError && (
          <div className="flex flex-col items-center gap-xs py-l text-center">
            <p className="text-body2 text-black-300">{list.error.message}</p>
            <button
              type="button"
              onClick={() => void (list.data ? list.fetchNextPage() : list.refetch())}
              className="cursor-pointer text-body3 text-primary-600 underline"
            >
              다시 시도
            </button>
          </div>
        )}
        {list.hasNextPage && !list.isError && (
          <button
            type="button"
            onClick={() => void list.fetchNextPage()}
            disabled={list.isFetchingNextPage}
            className="mx-auto mt-m block cursor-pointer text-body2 text-primary-600 disabled:cursor-default"
          >
            {list.isFetchingNextPage ? '불러오는 중…' : '더 보기'}
          </button>
        )}
      </div>
    </section>
  )
}

// 한 줄 (시안 components/insight-list-item.svg, 높이 90): 제목 · 요약 · 기간 · ›
function ListItem({ item }: { item: InsightListItem }) {
  return (
    <Link
      to={`/insights?date=${item.weekStart}`}
      // 아래 구분선(1px)까지 더해 한 줄이 90px 이 된다
      className="flex h-[89px] items-center justify-between gap-l pr-[22px]"
    >
      <span className="min-w-0">
        <span className="block truncate text-body1 text-black-500">{item.title}</span>
        <span className="mt-2xs block truncate text-body3 text-black-300">{item.subtitle}</span>
      </span>

      <span className="flex shrink-0 items-center gap-[10px]">
        <span className="grid h-[25px] min-w-[133px]place-items-center rounded-full bg-primary-100 px-s text-body3 text-primary-600">
          {formatPeriod(item.weekStart, item.weekEnd)}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 text-black-500"
          aria-hidden="true"
        >
          <path d="M9 6L15 12L9 18" />
        </svg>
      </span>
    </Link>
  )
}
