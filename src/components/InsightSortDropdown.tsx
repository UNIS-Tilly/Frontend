import { useRef, useState } from 'react'
import { useCloseOnOutside } from '../hooks/useCloseOnOutside'
import type { InsightSort } from '../types/insight'

const OPTIONS: { value: InsightSort; label: string }[] = [
  { value: 'latest', label: '최신순' },
  { value: 'oldest', label: '오래된순' },
]

type Props = {
  value: InsightSort
  onChange: (value: InsightSort) => void
}

// 인사이트 목록의 정렬 선택. 시안: docs/design/components/insight-sort-dropdown.svg (109×32)
// 글자 크기는 2026-12-04 디자인 피드백으로 Body2(16) → Body3(14)
export default function InsightSortDropdown({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  useCloseOnOutside(containerRef, open, () => setOpen(false))

  return (
    <div ref={containerRef} className="relative w-[109px]">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex h-8 w-full cursor-pointer items-center justify-between rounded-s border border-gray-400 bg-white pr-s pl-s text-body3 text-black-500"
      >
        {OPTIONS.find((option) => option.value === value)?.label}
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-4 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          <path d="M3 6L8 11L13 6" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-10 mt-2xs w-full overflow-hidden rounded-s border border-gray-400 bg-white"
        >
          {OPTIONS.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className="border-b border-gray-400 last:border-b-0"
            >
              <button
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className="flex h-[34px] w-full cursor-pointer items-center pl-s text-body3 text-black-300 hover:bg-gray-100"
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
