// 장면에서 "여기를 보세요" 하는 파란 강조 테두리. 감싸고 싶은 요소(relative) 안에 넣는다.
// 보일 때 살짝 큰 상태에서 제자리로 줄어들며 나타난다. (참고 영상의 움직임)
export default function OnboardingHighlight({ show }: { show: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute -inset-x-xs -inset-y-xs rounded-m border-2 border-primary-500 ring-4 ring-primary-200 transition-all duration-500 ease-out ${
        show ? 'scale-100 opacity-100' : 'scale-110 opacity-0'
      }`}
    />
  )
}
