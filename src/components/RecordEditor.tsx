import { useRecordQuestions } from '../hooks/useRecordQuestions'
import { useRecordSummary } from '../hooks/useRecordSummary'
import { useReflection } from '../hooks/useReflection'
import { useTasks } from '../hooks/useTasks'
import RecordForm from './RecordForm'

// 한 날짜의 기록에 필요한 것을 서버에서 모두 불러온 뒤 입력 화면(RecordForm)을 보여 준다.
// 하나라도 없이 저장하면 "전체 교체" 때문에 기존 내용이 지워질 수 있어서, 넷 다 받은 뒤에만 입력할 수 있게 한다.
export default function RecordEditor({ date }: { date: string }) {
  const tasks = useTasks(date)
  const reflection = useReflection(date)
  const questions = useRecordQuestions(date)
  const summary = useRecordSummary(date)
  const queries = [tasks, reflection, questions, summary]

  if (tasks.data && reflection.data && questions.data && summary.data) {
    return (
      <RecordForm
        date={date}
        tasks={tasks.data}
        reflection={reflection.data}
        questions={questions.data.questions}
        locked={summary.data.locked}
      />
    )
  }

  const failed = queries.find((query) => query.isError)?.error
  if (failed) {
    return (
      <div className="grid flex-1 place-content-center justify-items-center gap-m py-3xl text-center">
        <p className="text-body2 text-black-300">{failed.message}</p>
        <button
          type="button"
          onClick={() => queries.forEach((query) => void query.refetch())}
          className="cursor-pointer rounded-full bg-primary-500 px-l py-xs text-button font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 불러오는 중 (시안에 없는 상태라 입력칸 자리만 회색 막대로 보여 준다)
  return (
    <div className="mt-l flex flex-col gap-m" aria-label="기록을 불러오는 중">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-m bg-gray-200" />
      ))}
    </div>
  )
}
