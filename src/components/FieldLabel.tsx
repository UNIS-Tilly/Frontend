import type { ReactNode } from 'react'

// 프로필 입력의 항목 이름 (18px). 시안은 이름이 입력칸보다 11.5px 안쪽에서 시작한다. 필수 항목은 빨간 * 를 붙인다.
export default function FieldLabel({
  children,
  required = false,
  className = '',
  htmlFor,
}: {
  children: ReactNode
  required?: boolean
  className?: string
  htmlFor?: string
}) {
  return (
    <label htmlFor={htmlFor} className={`block pl-[11.5px] text-body1 text-black-500 ${className}`}>
      {children}
      {required && <span className="text-red-500"> *</span>}
    </label>
  )
}
