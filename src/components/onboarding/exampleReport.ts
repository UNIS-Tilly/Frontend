import type { InsightReport } from '../../types/insight'

// 온보딩 5번 장면에서 보여 주는 예시 리포트. 문구는 인사이트 시안(4-2)의 예시를 따른다.
// 서버가 주는 모양(InsightReport)과 같아서 진짜 리포트 부품에 그대로 넣을 수 있다.

export const EXAMPLE_WEEK = { start: '2026-11-23', end: '2026-11-29', label: '11월 4주차' }

// [요일, 완료, 전체] 월~금 합계 25개 중 15개
const DAYS = [
  ['MON', 4, 5],
  ['TUE', 2, 4],
  ['WED', 3, 5],
  ['THU', 4, 6],
  ['FRI', 2, 5],
] as const

// 11월 1~4주차의 [시작일, 완료, 전체]
const WEEKS = [
  ['2026-11-02', 3, 5],
  ['2026-11-09', 4, 5],
  ['2026-11-16', 3, 5],
  ['2026-11-23', 4, 5],
] as const

export const EXAMPLE_REPORT: InsightReport = {
  insightId: -1,
  generatedAt: '2026-11-29T18:00:00',
  warnings: [],
  title: '이번 주는 평소보다 더 집중했어요.',
  subtitle: '총 12개의 업무를 기록하며, 지난 주 대비 20% 증가한 업무 완수율을 보였어요.',
  summary: { recordedDays: 5, memoCount: 7, reflectionCount: 3, answerCount: 6 },
  weeklyAchievement: {
    totalCount: 25,
    completedCount: 15,
    days: DAYS.map(([dayOfWeek, completedCount, totalCount], index) => ({
      date: `2026-11-${23 + index}`,
      dayOfWeek,
      completedCount,
      totalCount,
    })),
  },
  weeklyFlow: WEEKS.map(([weekStart, completedCount, totalCount], index) => ({
    weekLabel: `11월 ${index + 1}주차`,
    weekStart,
    weekEnd: weekStart,
    completedCount,
    totalCount,
  })),
  strengths: [
    {
      id: -1,
      title: '비교 기준을 스스로 정리했어요.',
      description:
        '같은 업무를 반복하며 자료를 비교하기 쉽게 기준을 새로 만든 행동이 이번 주 기록에 두 번 나타났어요.',
      competencyCode: null,
      tags: [],
      evidences: [],
    },
    {
      id: -2,
      title: '팀원과 업무 분담을 위해 RNR을 작성했어요.',
      description: '효과적인 팀활동을 이끌어내는 강점이 두드러진 한 주였어요.',
      competencyCode: null,
      tags: [],
      evidences: [],
    },
  ],
  improvements: [
    {
      id: -1,
      title: '업무 결과가 어디에 쓰였는지 기록이 부족해요',
      description: '결과가 어떻게 쓰였는지까지 적으면 경험을 더 잘 설명할 수 있어요.',
      evidences: [],
    },
    {
      id: -2,
      title: '구체적인 수치나 피드백 근거가 부족해요',
      description: '수치나 받은 의견을 함께 남기면 다음에 활용하기 좋아요.',
      evidences: [],
    },
  ],
  actions: [
    { id: -1, improvementId: -1, text: '비교 기준 먼저 정의하기' },
    { id: -2, improvementId: -2, text: '결과물 피드백 요청하기' },
  ],
}
