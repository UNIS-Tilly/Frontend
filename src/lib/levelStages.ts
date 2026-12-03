// 성장 단계(레벨) 표. 홈 레벨 카드와 기록 완료 연출이 같이 쓴다.
import bigTreeImage from '../assets/level-big-tree.png'
import brewingImage from '../assets/level-brewing.png'
import coffeeImage from '../assets/level-coffee.png'
import beansImage from '../assets/level-drying.png'
import fruitTreeImage from '../assets/level-fruit-tree.png'
import soilImage from '../assets/level-soil.png'
import sproutImage from '../assets/level-sprout.png'
import youngTreeImage from '../assets/level-young-tree.png'

type LevelStage = {
  name: string // 단계 이름 (레벨 카드)
  image: string
  cardImageSize: string // 레벨 카드 시안의 그림 크기
  description: (nickname: string) => string // 레벨 카드 문구. 6단계에는 닉네임이 들어간다
  // 기록 완료 연출(시안: 그로스 메타포 프레임 7장). 1단계(흙)는 연출이 없다.
  celebration: { title: (nickname: string) => string; imageHeight: string } | null
}

// 6단계 문구의 "OO 님". 닉네임을 아직 못 받았으면 이름 없이 쓴다.
const nicknamePrefix = (nickname: string) => (nickname ? `${nickname} 님의 ` : '')

// 성장 단계 8개. 서버는 레벨 숫자만 주고, 이름·문구·그림은 시안(2026-12-03 레벨 카드·연출 프레임)대로 프론트가 붙인다.
// 그림은 시안이 쓰는 원본 이미지에서 잘라 낸 것으로, 레벨 카드와 연출이 같이 쓴다.
export const LEVEL_STAGES: LevelStage[] = [
  {
    name: '흙',
    image: soilImage,
    cardImageSize: 'h-[59px] w-[104px]',
    description: () => '오늘의 경험이 거름이 되어!',
    celebration: null,
  },
  {
    name: '새싹',
    image: sproutImage,
    cardImageSize: 'h-[66px] w-[74px]',
    description: () => '오늘의 경험을 하나씩 심어봐요!',
    celebration: { title: () => '오늘의 경험을 하나씩 심어가요!', imageHeight: 'h-[125px]' },
  },
  {
    name: '어린 나무',
    image: youngTreeImage,
    cardImageSize: 'h-[62px] w-[54px]',
    description: () => '경험이 쑥쑥 자라고 있어요.',
    celebration: { title: () => '경험이 쑥쑥 자라고 있어요!', imageHeight: 'h-[125px]' },
  },
  {
    name: '나무',
    image: bigTreeImage,
    cardImageSize: 'h-[68px] w-[60px]',
    description: () => '벌써 나무까지 키워냈어요!',
    celebration: { title: () => '벌써 나무까지 키워냈어요!', imageHeight: 'h-[125px]' },
  },
  {
    name: '열매',
    image: fruitTreeImage,
    cardImageSize: 'h-[78px] w-[67px]',
    description: () => '꾸준한 기록이 열매를 맺었어요',
    celebration: { title: () => '꾸준한 기록이 결실을 맺었어요!', imageHeight: 'h-[125px]' },
  },
  {
    name: '커피',
    image: beansImage,
    cardImageSize: 'h-[49px] w-[72px]',
    description: (nickname) => `우아! ${nicknamePrefix(nickname)}열정으로\n원두를 볶았어요!`,
    celebration: {
      title: (nickname) => `${nicknamePrefix(nickname)}열정으로 원두를 볶았어요!`,
      imageHeight: 'h-[100px]',
    },
  },
  {
    name: '커피 만들기',
    image: brewingImage,
    cardImageSize: 'h-[64px] w-[53px]',
    description: () => '이제 커피를 내려볼까요?',
    celebration: { title: () => '이제 커피를 내려볼까요?', imageHeight: 'h-[125px]' },
  },
  {
    name: '커피',
    image: coffeeImage,
    cardImageSize: 'h-[65px] w-[51px]',
    description: () => '기록이 커피를 완성했어요!',
    celebration: { title: () => '기록이 모여 커피 완성!', imageHeight: 'h-[125px]' },
  },
]

// 서버 레벨(1~) → 화면 단계 번호(1~8).
// 서버는 아직 1~9로 순환한다. 8단계 순환은 백엔드에 요청했고(2026-12-03), 바뀌기 전까지 9 이상은 마지막 단계로 보여 준다.
export function toStageNumber(level: number): number {
  return Math.min(Math.max(level, 1), LEVEL_STAGES.length)
}

// 이 레벨에 기록 완료 연출이 있는지 (1단계 = 한 바퀴 돌아 처음으로 간 경우는 연출이 없다, 2026-12-03 결정)
export function hasGrowthCelebration(level: number): boolean {
  return LEVEL_STAGES[toStageNumber(level) - 1].celebration !== null
}
