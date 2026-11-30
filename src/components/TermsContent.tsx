import type { TermsBlock } from '../lib/terms'

// 약관 본문. 블록의 종류에 따라 제목·문단·목록·표·예시 상자로 보여 준다.
// 따로 시안이 없어 약관 상자(terms-agree 시안: 14px, 회색 글자) 안에서 디자인 시스템 색으로 정리했다.
export default function TermsContent({ blocks }: { blocks: TermsBlock[] }) {
  return (
    // break-keep: 한글 단어 중간에서 줄이 끊기지 않게 한다. 첫 블록만 위 여백이 없다.
    <div className="flex flex-col gap-xs break-keep [&>:first-child]:mt-0">
      {blocks.map((block, index) => (
        // 본문은 바뀌지 않는 고정 목록이라 순번을 key 로 써도 된다.
        <Block key={index} block={block} />
      ))}
    </div>
  )
}

function Block({ block }: { block: TermsBlock }) {
  switch (block.type) {
    case 'heading':
      return <h3 className="mt-s text-body3 font-semibold text-black-500">{block.text}</h3>

    case 'paragraph':
      return <p>{block.text}</p>

    case 'list':
      return (
        <ul className="flex list-disc flex-col gap-2xs pl-[20px]">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )

    case 'table':
      return (
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              {block.head.map((label) => (
                <th
                  key={label}
                  className="border border-gray-300 bg-gray-100 px-s py-2xs font-semibold text-black-500"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map(([name, value]) => (
              <tr key={name}>
                <th
                  scope="row"
                  className="w-[130px] border border-gray-300 px-s py-xs align-top font-semibold text-black-500"
                >
                  {name}
                </th>
                <td className="border border-gray-300 px-s py-xs align-top">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )

    case 'example':
      return (
        <div className="rounded-s bg-gray-100 px-s py-xs">
          <p
            className={`font-semibold ${block.tone === 'safe' ? 'text-primary-600' : 'text-red-500'}`}
          >
            {block.label}
          </p>
          <p className="mt-2xs">{block.text}</p>
        </div>
      )
  }
}
