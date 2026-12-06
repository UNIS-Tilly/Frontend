// MOCK: 가짜 서버의 "요청 → 응답" 표. (Spring 으로 치면 컨트롤러 목록)
// 요청 모양(주소·본문)과 응답 모양(data)은 실제 API 와 같은 타입(src/types)을 쓴다.
// 여기에 없는 요청은 404 로 돌려주고 콘솔에 알린다 — 필요해지면 아래 표에 한 줄씩 늘리면 된다.
import { MOCK_PROFILE_OPTIONS } from '../api/meta'
import { addDays, diffInDays, getDatePart, getTodayInSeoul, parseDateString } from '../lib/date'
import type { ApiResponse } from '../types/api'
import type { ArchiveCalendarMonth } from '../types/archive'
import type { InsightListPage, LatestInsight, WeeklyInsight } from '../types/insight'
import type { NotificationPage } from '../types/notification'
import type {
  CompleteRecordResponse,
  DailyQuestions,
  DailyReflection,
  GenerateQuestionsResponse,
  RecordContent,
  RecordStatus,
  RecordSummary,
  SaveDraftRequest,
  SaveDraftResponse,
} from '../types/record'
import type { CreateTaskRequest, DailyTasks, Task, UpdateTaskRequest } from '../types/task'
import type { ProfileUpdateRequest } from '../types/user'
import { seoulDateTime, type MockDb } from './mockData'

export type MockResponse = { status: number; body: ApiResponse<unknown> }

const ok = (data: unknown, status = 200): MockResponse => ({
  status,
  body: { success: true, message: 'ok', data },
})
const fail = (status: number, errorCode: string, message: string): MockResponse => ({
  status,
  body: { success: false, errorCode, message, data: null },
})

// 요청 한 건에 대해 라우트 함수가 받는 값
type Context = {
  db: MockDb
  url: URL // 쿼리(?date=…)를 읽을 때 쓴다
  body: unknown // 요청 본문(JSON). 없으면 undefined
  params: string[] // 주소 패턴의 (…) 부분. 예: /api/tasks/(\d+) → ['3']
}

type Route = {
  method: string
  pattern: RegExp
  handle: (context: Context) => MockResponse
}

// ───── 공통으로 쓰는 계산 ─────

// 오늘 기준 마감까지 남은 일수. 마감이 없거나 완료한 할 일이면 null (API_SPEC 5.0)
function withDueInDays(task: MockDb['tasks'][number]): Task {
  const dueInDays =
    task.dueDate && !task.completed
      ? diffInDays(getTodayInSeoul(), getDatePart(task.dueDate))
      : null
  return { ...task, dueInDays }
}

function findTask(db: MockDb, id: string) {
  return db.tasks.find((task) => task.id === Number(id))
}

// 기록 화면의 "전체 교체" 저장: 보낸 내용으로 그날의 메모·회고·답변을 통째로 바꾼다.
function saveRecordContent(db: MockDb, date: string, content: RecordContent) {
  for (const task of db.tasks.filter((item) => item.date === date)) {
    const memo = content.taskMemos.find((item) => item.taskId === task.id)?.memo
    task.memo = memo ? memo : null
  }
  if (content.reflection) db.reflections[date] = content.reflection
  else delete db.reflections[date]
  for (const question of db.questions[date] ?? []) {
    const answer = content.answers.find((item) => item.questionId === question.id)
    question.answer = answer?.answer ?? null
    question.skipped = answer?.skipped ?? false
  }
}

function recordStatus(db: MockDb, date: string): RecordStatus {
  if (db.completedAt[date]) return 'COMPLETED'
  if (db.drafted.has(date)) return 'DRAFT'
  return 'NOT_STARTED'
}

// 날짜가 속한 주(월~일)의 시작·끝 날짜
function weekRange(date: string) {
  const { year, month, day } = parseDateString(date)
  const dayOfWeek = new Date(year, month - 1, day).getDay() // 0=일 … 6=토
  const weekStart = addDays(date, -((dayOfWeek + 6) % 7))
  return { weekStart, weekEnd: addDays(weekStart, 6) }
}

function dateParam(url: URL) {
  return url.searchParams.get('date') ?? getTodayInSeoul()
}

// ───── 요청 표 ─────

const ROUTES: Route[] = [
  // 인증: 새로고침해도 항상 로그인된 상태로 시작한다 (로그인 화면을 건너뛴다)
  {
    method: 'POST',
    pattern: /^\/api\/auth\/reissue$/,
    handle: () => ok({ accessToken: 'mock-access-token' }),
  },
  { method: 'POST', pattern: /^\/api\/auth\/logout$/, handle: () => ok(null) },

  // 내 정보
  { method: 'GET', pattern: /^\/api\/users\/me$/, handle: ({ db }) => ok(db.me) },
  {
    method: 'PUT',
    pattern: /^\/api\/users\/me\/profile$/,
    handle: ({ db, body }) => {
      db.me = { ...db.me, ...(body as ProfileUpdateRequest) }
      return ok(db.me)
    },
  },
  {
    method: 'PUT',
    pattern: /^\/api\/users\/me\/work-end-time$/,
    handle: ({ db, body }) => {
      db.me.workEndTime = (body as { workEndTime: string | null }).workEndTime
      return ok({ workEndTime: db.me.workEndTime })
    },
  },
  { method: 'POST', pattern: /^\/api\/users\/me\/withdrawal$/, handle: () => ok(null) },

  {
    method: 'GET',
    pattern: /^\/api\/meta\/profile-options$/,
    handle: () => ok(MOCK_PROFILE_OPTIONS),
  },

  // 할 일
  {
    method: 'GET',
    pattern: /^\/api\/tasks$/,
    handle: ({ db, url }) => {
      const date = dateParam(url)
      const tasks = db.tasks.filter((task) => task.date === date).map(withDueInDays)
      const completed = tasks.filter((task) => task.completed)
      const incomplete = tasks.filter((task) => !task.completed)
      const result: DailyTasks = {
        date,
        completedCount: completed.length,
        totalCount: tasks.length,
        completed,
        incomplete,
      }
      return ok(result)
    },
  },
  {
    method: 'POST',
    pattern: /^\/api\/tasks$/,
    handle: ({ db, body }) => {
      const request = body as CreateTaskRequest
      const task = {
        id: db.nextTaskId++,
        title: request.title.trim(),
        date: request.date ?? getTodayInSeoul(),
        dueDate: request.dueDate ? `${request.dueDate}:00` : null,
        completed: false,
        completedDate: null,
        memo: null,
      }
      db.tasks.push(task)
      return ok(task, 201)
    },
  },
  {
    method: 'PATCH',
    pattern: /^\/api\/tasks\/(\d+)$/,
    handle: ({ db, body, params }) => {
      const task = findTask(db, params[0])
      if (!task) return fail(404, 'TASK_NOT_FOUND', '할 일을 찾을 수 없어요.')
      const request = body as UpdateTaskRequest
      // 안 보낸 필드는 그대로 두고, 보낸 필드만 바꾼다
      if (request.title !== undefined) task.title = request.title.trim()
      if (request.completed !== undefined) {
        task.completed = request.completed
        task.completedDate = request.completed ? getTodayInSeoul() : null
      }
      if (request.date !== undefined) task.date = request.date
      if (request.dueDate !== undefined) {
        task.dueDate = request.dueDate ? `${request.dueDate}:00` : null
      }
      return ok(withDueInDays(task))
    },
  },
  {
    method: 'DELETE',
    pattern: /^\/api\/tasks\/(\d+)$/,
    handle: ({ db, params }) => {
      db.tasks = db.tasks.filter((task) => task.id !== Number(params[0]))
      return ok(null)
    },
  },

  // 기록
  {
    method: 'GET',
    pattern: /^\/api\/records\/([\d-]+)\/summary$/,
    handle: ({ db, params }) => {
      const date = params[0]
      const result: RecordSummary = {
        date,
        status: recordStatus(db, date),
        locked: false,
        memoCount: db.tasks.filter((task) => task.date === date && task.memo).length,
        reflectionWritten: Boolean(db.reflections[date]),
        completedAt: db.completedAt[date] ?? null,
      }
      return ok(result)
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/records\/([\d-]+)\/reflection$/,
    handle: ({ db, params }) => {
      const result: DailyReflection = {
        date: params[0],
        reflection: db.reflections[params[0]] ?? null,
      }
      return ok(result)
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/records\/([\d-]+)\/questions$/,
    handle: ({ db, params }) => {
      const result: DailyQuestions = { date: params[0], questions: db.questions[params[0]] ?? [] }
      return ok(result)
    },
  },
  {
    // "질문 받기": 입력을 저장하고, 질문이 아직 없으면 샘플 질문 2개를 만든다 (AI 호출 없음)
    method: 'POST',
    pattern: /^\/api\/records\/([\d-]+)\/questions$/,
    handle: ({ db, body, params }) => {
      const date = params[0]
      saveRecordContent(db, date, body as RecordContent)
      if (!db.questions[date]) {
        db.questions[date] = [
          {
            id: db.nextQuestionId++,
            order: 1,
            text: '오늘 가장 어려웠던 일은 무엇이었나요?',
            answer: null,
            skipped: false,
          },
          {
            id: db.nextQuestionId++,
            order: 2,
            text: '내일은 무엇을 다르게 해보고 싶나요?',
            answer: null,
            skipped: false,
          },
        ]
      }
      const result: GenerateQuestionsResponse = { questions: db.questions[date] }
      return ok(result)
    },
  },
  {
    method: 'PUT',
    pattern: /^\/api\/records\/([\d-]+)\/draft$/,
    handle: ({ db, body, params }) => {
      const date = params[0]
      const request = body as SaveDraftRequest
      saveRecordContent(db, date, request)
      if (request.manual) db.drafted.add(date) // 자동저장은 상태를 바꾸지 않는다
      const result: SaveDraftResponse = {
        date,
        status: recordStatus(db, date),
        savedAt: seoulDateTime(new Date()),
      }
      return ok(result)
    },
  },
  {
    // 기록 완료: 그날 처음 완료할 때만 성장 레벨이 1 오른다 (9 다음은 1)
    method: 'POST',
    pattern: /^\/api\/records\/([\d-]+)\/complete$/,
    handle: ({ db, body, params }) => {
      const date = params[0]
      saveRecordContent(db, date, body as RecordContent)
      if (!db.completedAt[date]) {
        db.completedAt[date] = seoulDateTime(new Date())
        db.me.level = (db.me.level % 9) + 1
      }
      const result: CompleteRecordResponse = {
        date,
        status: 'COMPLETED',
        completedAt: db.completedAt[date],
        level: db.me.level,
      }
      return ok(result)
    },
  },

  // 알림
  {
    method: 'GET',
    pattern: /^\/api\/notifications$/,
    handle: ({ db }) => {
      const result: NotificationPage = {
        unreadCount: db.notifications.filter((item) => !item.read).length,
        items: db.notifications,
        page: 0,
        size: 20,
        totalElements: db.notifications.length,
        hasNext: false,
      }
      return ok(result)
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/notifications\/unread-count$/,
    handle: ({ db }) => ok({ unreadCount: db.notifications.filter((item) => !item.read).length }),
  },
  {
    method: 'PATCH',
    pattern: /^\/api\/notifications\/(\d+)\/read$/,
    handle: ({ db, params }) => {
      const notification = db.notifications.find((item) => item.id === Number(params[0]))
      if (!notification) return fail(404, 'NOTIFICATION_NOT_FOUND', '알림을 찾을 수 없어요.')
      notification.read = true
      return ok({ unreadCount: db.notifications.filter((item) => !item.read).length })
    },
  },
  {
    method: 'POST',
    pattern: /^\/api\/notifications\/read-all$/,
    handle: ({ db }) => {
      db.notifications.forEach((item) => (item.read = true))
      return ok({ unreadCount: 0 })
    },
  },

  // 아카이브 달력: 기록을 완료했거나 임시저장한 날만 hasRecord
  {
    method: 'GET',
    pattern: /^\/api\/archive\/calendar$/,
    handle: ({ db, url }) => {
      const year = Number(url.searchParams.get('year'))
      const month = Number(url.searchParams.get('month'))
      const lastDay = new Date(year, month, 0).getDate()
      const days = Array.from({ length: lastDay }, (_, index) => {
        const date = `${year}-${String(month).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`
        return { date, hasRecord: db.completedAt[date] !== undefined || db.drafted.has(date) }
      })
      const result: ArchiveCalendarMonth = { year, month, days }
      return ok(result)
    },
  },

  // 인사이트: 항상 "아직 발행된 인사이트 없음" 으로 둔다 (발행 리포트 화면은 아직 mock 에 없다)
  {
    method: 'GET',
    pattern: /^\/api\/insights\/weekly\/latest$/,
    handle: () => {
      const result: LatestInsight = {
        status: 'NOT_PUBLISHED',
        insightId: null,
        weekStart: null,
        weekEnd: null,
        weekLabel: null,
        title: null,
        subtitle: null,
        actions: [],
      }
      return ok(result)
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/insights\/weekly\/list$/,
    handle: () => {
      const result: InsightListPage = {
        items: [],
        page: 0,
        size: 20,
        totalElements: 0,
        hasNext: false,
      }
      return ok(result)
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/insights\/weekly$/,
    handle: ({ db, url }) => {
      const { weekStart, weekEnd } = weekRange(dateParam(url))
      const completedDays = Object.keys(db.completedAt).filter(
        (date) => date >= weekStart && date <= weekEnd,
      ).length
      const result: WeeklyInsight = {
        weekStart,
        weekEnd,
        weekLabel: '이번 주', // MOCK: 실제 서버는 '12월 1주차' 처럼 계산해서 준다
        status: 'NOT_PUBLISHED',
        eligibility: { eligible: false, requestable: false, completedDays, requiredDays: 3 },
        report: null,
      }
      return ok(result)
    },
  },
  {
    method: 'POST',
    pattern: /^\/api\/insights\/weekly$/,
    handle: () =>
      fail(422, 'INSIGHT_NOT_REQUESTABLE', '지금은 인사이트를 요청할 수 없어요. (mock)'),
  },
]

// 요청 한 건을 표에서 찾아 처리한다. 표에 없으면 null.
export function handleMockRequest(
  db: MockDb,
  method: string,
  url: URL,
  body: unknown,
): MockResponse | null {
  for (const route of ROUTES) {
    if (route.method !== method) continue
    const match = route.pattern.exec(url.pathname)
    if (match) return route.handle({ db, url, body, params: match.slice(1) })
  }
  return null
}
