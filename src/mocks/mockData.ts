// MOCK: 개발용 가짜 서버가 쓰는 데이터 저장소. (Spring 으로 치면 테스트용 인메모리 DB)
// 메모리에만 있어서 새로고침하면 아래 처음 상태로 돌아간다. 실제 서버·DB와는 전혀 관계없다.
import { addDays, getTodayInSeoul } from '../lib/date'
import type { AppNotification } from '../types/notification'
import type { RecordQuestion } from '../types/record'
import type { Task } from '../types/task'
import type { UserInfo } from '../types/user'

export type MockDb = {
  me: UserInfo
  tasks: Omit<Task, 'dueInDays'>[] // dueInDays 는 조회할 때마다 오늘 기준으로 계산한다
  nextTaskId: number
  reflections: Record<string, string> // 날짜 → 하루 회고
  questions: Record<string, RecordQuestion[]> // 날짜 → 확장 질문
  nextQuestionId: number
  completedAt: Record<string, string> // 날짜 → 기록 완료 시각 (있으면 COMPLETED)
  drafted: Set<string> // 임시저장 버튼을 누른 날짜
  notifications: AppNotification[]
}

// 서울 시간 'YYYY-MM-DDTHH:mm:ss' (서버가 주는 시각 형식)
export function seoulDateTime(date: Date): string {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul',
    dateStyle: 'short',
    timeStyle: 'medium',
  })
    .format(date)
    .replace(' ', 'T')
}

// startLevel: 성장 레벨의 시작값. 기록을 완료할 때마다 1씩 오르고 9 다음은 1이다. (API_SPEC 4.6)
export function createMockDb(startLevel: number): MockDb {
  const today = getTodayInSeoul()
  const yesterday = addDays(today, -1)
  const tomorrow = addDays(today, 1)
  const minutesAgo = (minutes: number) => seoulDateTime(new Date(Date.now() - minutes * 60_000))

  return {
    me: {
      nickname: '보영',
      email: 'mock@tilly.test',
      workEndTime: null, // 퇴근 시간이 없으면 기록 완료 버튼을 언제든 누를 수 있다
      gender: null,
      age: 22,
      currentJobGroup: null,
      currentJobDetail: 'UI 디자이너',
      targetJobGroup: null,
      competencies: [],
      level: startLevel,
    },
    tasks: [
      {
        id: 1,
        title: '경쟁사 리서치',
        date: today,
        dueDate: `${today}T18:00:00`,
        completed: false,
        completedDate: null,
        memo: null,
      },
      {
        id: 2,
        title: '디자인 QA',
        date: today,
        dueDate: null,
        completed: true,
        completedDate: today,
        memo: '버튼 간격 수정 요청함',
      },
      {
        id: 3,
        title: '회의록 정리',
        date: today,
        dueDate: null,
        completed: true,
        completedDate: today,
        memo: null,
      },
      {
        id: 4,
        title: '주간 보고서 작성',
        date: yesterday,
        dueDate: null,
        completed: true,
        completedDate: yesterday,
        memo: '지난주 수치 업데이트',
      },
      {
        id: 5,
        title: '발표 자료 수정',
        date: yesterday,
        dueDate: `${yesterday}T17:00:00`, // 마감이 지난 할 일(D+1) 모양을 보려고
        completed: false,
        completedDate: null,
        memo: null,
      },
      {
        id: 6,
        title: '온보딩 문서 읽기',
        date: tomorrow,
        dueDate: null,
        completed: false,
        completedDate: null,
        memo: null,
      },
    ],
    nextTaskId: 7,
    reflections: {},
    questions: {},
    nextQuestionId: 1,
    // 어제는 이미 기록을 완료한 날로 둔다 (아카이브 달력에 표시된다)
    completedAt: { [yesterday]: `${yesterday}T19:00:00` },
    drafted: new Set(),
    notifications: [
      {
        id: 1,
        type: 'RECORD_REMINDER',
        title: '오늘 기록을 남겨볼까요?',
        body: '퇴근 전에 오늘 한 일을 짧게 기록해 보세요.',
        read: false,
        createdAt: minutesAgo(5),
        target: { type: 'RECORD', id: null, date: today },
      },
      {
        id: 2,
        type: 'TASK_DUE_SOON',
        title: '마감이 다가오고 있어요',
        body: '"경쟁사 리서치"의 마감이 얼마 남지 않았어요.',
        read: false,
        createdAt: minutesAgo(90),
        target: { type: 'TASK', id: 1, date: today },
      },
      {
        id: 3,
        type: 'INSIGHT_PUBLISHED',
        title: '주간 인사이트가 도착했어요',
        body: '지난주 기록을 바탕으로 만든 인사이트를 확인해 보세요.',
        read: true,
        createdAt: minutesAgo(60 * 30),
        target: { type: 'INSIGHT', id: 1, date: yesterday },
      },
    ],
  }
}
