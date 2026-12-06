# 디자인 시안 (피그마 내보내기)

피그마: https://www.figma.com/design/vBVlWxoyNSkaw2aNBv96vV/TiLLy

- **마지막 전체 내보내기: 2026-11-24** (이전 내보내기는 모두 지우고 새로 저장함)
- 모든 화면이 디자인 시스템 색을 쓰는 **하이파이**다. (피그마 페이지 이름은 "와이어프레임"이지만 내용은 하이파이)
- 시안과 다른 자료(기획서·백엔드 명세)가 충돌하면 **시안이 우선**이다. 다른 점은 `docs/PROJECT_STATUS.md`에 기록한다.

## 내보내기 규칙

피그마 Export에서 **SVG**, 아래 설정으로 내보낸다.

| 옵션 | 값 | 이유 |
| --- | --- | --- |
| Outline text | **해제** | 글자가 그림이 아니라 텍스트로 남아 문구를 읽을 수 있다 |
| Include "id" attribute | **체크** | 피그마 레이어 이름이 남아 요소를 알아보기 쉽다 |
| Ignore overlapping layers | 체크 | |
| Include bounding box | 해제 | |

새로 내보낸 파일은 `_inbox/`에 넣고, 정리할 때 아래 폴더와 영어 이름(소문자·하이픈)으로 옮긴다. 같은 파일을 갱신할 때는 **같은 이름으로 덮어쓰고** 아래 "변경 이력"에 한 줄 적는다.

## 폴더 구조

```
system/       디자인 시스템 (색·글자·라운드·간격)
components/   컴포넌트 (하나당 파일 하나), icons/ 사이드바 아이콘
screens/      화면 (번호는 피그마 프레임 번호)
_inbox/       새로 내보낸 파일 임시 보관
```

## 파일 목록

### system
| 파일 | 내용 |
| --- | --- |
| design-system.svg | 서체(Headline 1~3, Body 1~3, Button, Caption), 색(Primary·Secondary·Black/Gray), 라운드, 간격 |

### components
| 파일 | 내용 |
| --- | --- |
| menu.svg | 사이드바 메뉴: 기본 / hover(Gray 200 배경) / 선택(Primary 100 배경, Primary 600 글자) |
| icons/*.svg | 사이드바 아이콘 5개 (home, record, archive, insight, setting) |
| top-bar.svg | 상단 바 (화면 이름 + 종 아이콘, 뒤로 가기형) |
| notification.svg | 종 아이콘 (빨간 점 있음/없음) |
| button-record-complete.svg | "기록 완료하기" 버튼 6종 (기본·비활성·눌림·연한 파랑·흰 배경 외곽선·빨강) |
| button-select.svg | 선택 버튼 ("남성" 예시, 상태 3종) |
| chip-select.svg | 선택 칩 ("서비스 기획" 예시, 상태 3종) |
| chip-dday.svg | D-DAY 칩 2종 |
| checkbox.svg | 체크박스 (체크/해제) |
| inputbox.svg | 입력창 5종 (기본·오류 문구·포커스·입력됨 등) |
| dropdown-time.svg | 시간 선택 드롭다운 (오전/오후, 1시~). 목록을 스크롤하면 오른쪽 바가 따라 내려간다 |
| calendar-day.svg | 달력 날짜 칸 상태 8종 |
| todo-item.svg | 할 일 한 줄 (완료/미완료 × 마감 있음/없음) |
| terms-agree.svg | 약관 동의 항목 (접힘/펼침, 약관 문구 포함) |
| insight-list-item.svg | 인사이트 목록 한 줄 (제목·요약·기간) |
| insight-sort-dropdown.svg | 인사이트 목록 정렬 (최신순/오래된순) |
| insight-strength.svg | 인사이트 강점 카드 |
| insight-recommendation.svg | 추천 행동 선택 항목 (선택/해제) |
| plan-box.svg | 요금제 상태 카드 (프리미엄 이용 중 / 무료 이용 중) |
| tilly-icon.svg | **최종** 탭 아이콘(새싹 그림, 512×512, 2026-12-04 확정). 안에 1536×1024 PNG가 통째로 들어 있어 1.5MB → 64px PNG로 그려 `public/favicon.png`로 사용 (2026-12-03) |
| level-card.svg | 홈 성장 단계 카드 **8종**(1흙·2새싹·3어린 나무·4나무·5열매·6커피(원두, 문구에 닉네임)·7커피 만들기·8커피), 진행 막대 없음 (2026-12-03 교체, 막대 있는 판도 받았으나 사용자가 막대 없는 판 선택). 그림은 안에 든 원본 PNG에서 잘라 `src/assets/level-*.png`로 사용 |

### screens
| 파일 | 화면 |
| --- | --- |
| 0-signup/0-1-login.svg | 로그인 (Google로 계속하기) |
| 0-signup/0-2-terms-agree.svg | 가입: 약관 동의 |
| 0-signup/0-3-basic-information.svg | 가입: 기본 정보 (닉네임·성별·나이·퇴근 시간·현재/희망 직군·세부 직군, 1440×1588) |
| 0-signup/0-4-capacities.svg | 가입: 얻고 싶은 역량 |
| 0-signup/0-5-onboarding.svg | **가입 직후 서비스 안내 팝업 (새 형식, 601×404, 1번 장만)**: 그림 자리(회색 553×236) · 문구 24px · 건너뛰기 / 막대 점 / 파란 "다음". 아래 `1-home/guide/` 의 옛 팝업 시안을 대체 |
| 1-home/1-1-home.svg | 홈 (캘린더, 흙 단계 카드, 이번 주 추천 행동, 할 일 체크리스트) |
| 1-home/1-2-home-popover.svg | 홈: 할 일 ⋮ 메뉴가 열린 상태 (메뉴 자체는 이 파일에 없고 `popover-task-menu.svg`. 위치는 피그마 캡처 기준 ⋮ 아래 12px·오른쪽 4px 안쪽) |
| 1-home/1-3-modal-todo-empty.svg | 할 일 추가 모달: 빈 상태 |
| 1-home/1-4-modal-todo-typed.svg | 할 일 추가 모달: 할 일 입력됨 |
| 1-home/1-5-modal-todo-ampm-open.svg | 할 일 추가 모달: 오전/오후 목록 펼침 |
| 1-home/1-6-modal-todo-filled.svg | 할 일 추가 모달: 마감 기한까지 입력됨 |
| 1-home/1-7-home-notification.svg | 홈: 종 아이콘을 눌러 연 알림 패널 ("알림" + 안 읽은 개수, "모두 읽음", 알림 4종 예시: 마감 임박 · 주간 인사이트 도착 · 오늘 기록 안 함 · 단계 성장). 읽은 알림은 회색 배경, 안 읽은 알림은 흰 배경(디자이너 전언). 백엔드 알림 API(API_SPEC 13장)로 구현됨 — 성장 알림은 범위에서 빠짐 |
| 1-home/date-picker.svg | 날짜 선택 달력 |
| 1-home/popover-task-menu.svg | 할 일 ⋮ 메뉴 팝오버 (수정 / 내일 하기 / 삭제) |
| 1-home/level-stages.svg | 성장 단계 그림 9종 한 장 (흙→새싹→…→커피 받기). 안에 PNG가 들어 있음. 라벨을 뺀 그림을 잘라 `src/assets/level-*.png`로 사용 |
| 1-home/guide/guide-popup.svg | (옛 형식, `0-5-onboarding.svg`로 대체) 홈 기능 안내 팝업 1번째 장 ("출근 후 5분 체크리스트를 작성해요", 800×600) |
| 1-home/guide/guide-popup-last.svg | (옛 형식) 안내 팝업 6번째(마지막) 장 ("이제 TILLY와 함께 슬기로운 인턴 생활을 시작해 볼까요?", "시작하기"). 뒤 화면을 어둡게 덮음. 그림 자리는 비어 있고, 뒤에 비치는 기록 화면은 옛 시안 |
| 1-home/guide/guide-growth-circle.svg | 안내 팝업용으로 보이는 성장 그림 (599×345, 흰 원 4개: 흙·새싹·나무·커피(파란 원), "기록이 쌓일수록 자라요") |
| 1-home/guide/guide-growth-circle.png | 위 그림의 PNG(599×345, 피그마 이름 "Task row"). 참고용. 안내 팝업 6번째 장 그림은 PNG가 흐려서 위 SVG를 코드로 다시 그림(`OnboardingGrowthScene.tsx`, 그림 4개만 SVG 안 원본에서 잘라 `src/assets/onboarding-growth-*.png`, 2026-12-03) |
| 1-home/guide/guide-growth-line.svg | 위 그림에서 원과 단계 이름이 없는 버전 (그림 + 점선) |
| 1-home/guide/guide-dots.svg, guide-button.svg | 안내 팝업 진행 점, 버튼 |
| 2-record/2-1-record.svg | 기록 (업무별 짧은 메모, 하루 회고, Tilly 확장 질문 1/3, 기록 완료하기) |
| 2-record/2-2-modal-stop-recording.svg | 기록 중단 확인 모달 |
| 2-record/2-3-record-complete.png | 기록 완료 성장 연출 전체 화면(1440×900, 새싹 단계 예시). 피그마 SVG(1.5MB)를 캡처한 참고 PNG. 그림 위 끝 y316.5, 제목 기준선 498, 부제 기준선 537 |
| 2-record/growth/growth-1~7-*.png | 기록 완료 후 성장 연출 프레임 7장(새싹·어린 나무·나무·열매·원두·커피 내리기·커피), 참고용 PNG. 레벨 2~8에 대응. 그림 + 제목 28px Bold + "벌써 N번이나 기록했어요." 20px Medium(Black 300). 5번의 "00 님"은 닉네임 자리. 피그마 SVG 원본은 장마다 원본 PNG가 통째로 들어 있어(1.5MB) 저장소에 넣지 않음 |
| 3-archive/3-1-archive-view.svg | 아카이브 (기록 있음) |
| 3-archive/3-2-archive-no-record.svg | 아카이브 (기록 없음) |
| 4-insight/4-1-insight-home.svg | 인사이트 홈 (분석 요청, 인사이트 목록) |
| 4-insight/4-1-1-modal-before-friday.svg | 모달: 이번 주 리포트는 금요일에 도착 |
| 4-insight/4-1-2-modal-no-report.svg | 모달: 저번 주 리포트 미발행 (주 3회 이상 기록 필요) |
| 4-insight/4-2-insight-report.svg | 인사이트 리포트 |
| 5-settings/5-1-settings.svg | 환경 설정 (계정 정보, 요금제) |
| 5-settings/5-2-settings-edit-information.svg | 정보 수정 |
| 5-settings/modal-delete-account.svg | 탈퇴 확인 모달 |
| 5-settings/modal-logout.svg | 로그아웃 확인 모달 |

## 이번 내보내기에 없는 것 (2026-11-12 내보내기에는 있었음)

- 로고 단독 파일 (코드에는 `src/assets/logo.svg`로 복사돼 있음)
- "명세 P-01~05" 프레임 (화면별 로딩·빈 상태·오류 문구)
- 퇴근 연출 ①~④
- 홈 기능 안내 팝업 2~5번째 장 (1번째와 6번째만 있음)
- 로그인 실패 화면

## 변경 이력

- **2026-11-24** 전체 재내보내기(텍스트 유지 설정). 디자이너 댓글로 알려 준 컴포넌트 변경:
  - 버튼: "기록 완료하기" 흰 배경 외곽선 배리언트, 빨강 배리언트(배경 red/200 `#FFCECE`) 추가
  - 입력창: 3·4번째 배리언트 테두리색 변경, 마지막 배리언트 글자색 변경
  - 드롭다운(시간 선택) 추가
- **2026-11-24 (추가)** 팝업은 화면과 따로 내보내야 해서 추가로 받음: 할 일 ⋮ 메뉴 팝오버, 성장 단계 그림 9종
- **2026-11-26** 레벨 카드 컴포넌트(`level-card.svg`) 추가. 진행 막대 채움색은 시안의 `#C5EA54`에서 Primary/500으로 바뀜(디자이너 알림, 파일은 아직 옛 색)
- **2026-11-26** 홈 알림 패널 `1-7-home-notification.svg` 추가. 디자이너 전언: ① 할 일 추가 모달은 할 일을 입력하기 전에는 버튼이 회색으로 막혀 있어야 함 ② 드롭다운: 오전/오후는 스크롤 없는 버전, 시·분은 스크롤 있는 버전. 시는 1~12시, 분은 0·5·10…55분(5분 단위) ③ 알림은 읽은 것 회색 배경, 안 읽은 것 흰 배경
- **2026-11-30** `0-3-basic-information.svg` 갱신(내용은 같고 글자 굵기 정보가 추가됨: 성별 버튼 글자 SemiBold). 안내 팝업 6번째 장(`guide-popup-last.svg`)과 성장 그림 2종(`guide-growth-circle.svg`·`guide-growth-line.svg`, 피그마 이름 "Task row") 추가
- **2026-12-03** 1차 피드백: 안내 팝업 6번째 장에 성장 그림 PNG(`guide-growth-circle.png`) 넣기 요청 → 반영. 같은 날 PNG가 흐리다는 의견으로 SVG(`guide-growth-circle.svg`와 내용 같음) 기준 코드 그림으로 교체
- **2026-12-03** 1차 피드백: 브라우저 탭 아이콘을 `tilly-icon.svg`로 교체 요청 → 반영. 2026-12-04 이 아이콘이 최종으로 확정(0-1 시안 위쪽에도 들어갔지만 화면에는 넣지 않음, 사용자 결정)
- **2026-12-03** `0-2-terms-agree.svg` 갱신(1차 피드백): 약관 4줄 제목이 실제 약관 이름으로 바뀜(코드에는 11-30에 이미 반영), 약관 제목 글자색 Black 500 → **Black 300**, 글자 굵기 정보 추가. 화면 제목("기본 정보를 입력해 주세요.")과 "전체 동의하기" 갈색(`#3D2B1F`)은 그대로
- **2026-12-03** `0-3-basic-information.svg` 갱신(1차 피드백): 희망 직군 아래에 **"세부 직군" 입력칸**(선택, "세부 직군을 입력해 주세요.") 추가, 화면 높이 1475 → 1588. 5-2 정보 수정 시안은 따로 오지 않았지만 같은 입력칸 부품이라 함께 적용
- **2026-12-03** `0-5-onboarding.svg` 추가(1차 피드백): 서비스 안내 팝업의 새 형식. 옛 `guide-popup*.svg`를 대체
- **2026-12-03** `level-card.svg`를 8단계(진행 막대 없음)로 교체(1차 피드백). 기록 완료 성장 연출 프레임 7장은 참고용 PNG로 `screens/2-record/growth/`에 보관(SVG 원본·막대 있는 레벨 카드는 용량 때문에 저장소에 넣지 않음, 사용자 확정)
- **2026-12-03** 1차 피드백: 모달이 뜨면 뒤 화면을 `#333333`(Black 500) **50%**로 덮음(예시 시안 `1-1 home.svg`, 할 일 추가 모달 위). 큰 모달만 해당, 팝오버(⋮ 메뉴 등)는 어둡게 하지 않음. 모달 그림자는 그대로(아래 8·흐림 16·검정 16%)
- **2026-12-03** 1차 피드백: `1-1-home`·`2-1-record`·`3-1-archive-view`·`4-1-insight-home`·`5-1-settings` 교체 — 화면 시작 위치를 (288, 114)로 통일(상단 바 아래 32, 사이드바 오른쪽 32). 설정 카드만 오른쪽 끝 1372(다른 화면 1360, 코드는 1360으로 통일). 기록·아카이브의 확장 질문 제목이 "Today I Learned", 설명이 "질문에 답하며 오늘 업무를 돌아볼 수 있어요."로 바뀜. 홈 시안에는 새 레벨 카드가 들어감. 이어서 `4-2-insight-report`(같은 시작 위치, 위 그래프 두 카드 사이 16)·`5-2-settings-edit-information`(희망 직군 아래 세부 직군 칸 추가, 0-3과 같은 배치) 교체
- **2026-12-04** `insight-sort-dropdown.svg` 교체(디자인 피드백, 피그마 이름 "insight-dropdown"): 글자 크기 16 → **14**(Body3). 모양·크기는 그대로. 닫힌 상태 글자가 2.6px 오른쪽으로 옮겨져 있지만 글자 크기만 바꾸면서 생긴 차이로 보여 코드는 왼쪽 여백 12를 유지
- **2026-12-06** 2차 피드백: 인사이트 리포트(`4-2-insight-report.svg`)의 카드 제목 "기록에서 보완할 부분" → **"보완해 볼 부분"**(기록 보완뿐 아니라 업무 조언도 나오기 때문, 디자이너 요청). 시안 파일은 아직 옛 제목이고 코드에는 반영함. 부제 문구는 그대로
- **2026-12-06** 2차 피드백: `0-3-basic-information.svg` 교체 — "세부 직군" 제목 아래에 회색 예시 글씨 **"ex. 광고 AE, UI 디자이너"**(14px·Black 300, 희망 직군 안내와 같은 스타일) 추가, 입력칸·다음 버튼이 26px 아래로 내려감(화면 높이 1588 → 1665). 예시 위치는 기획이 디자인에 물어본 뒤 이 방식(제목 아래 따로)으로 정해짐. 5-2 정보 수정 시안은 따로 오지 않았지만 같은 입력칸 부품이라 함께 적용
- **2026-12-06** 2차 피드백: `5-1-settings.svg` 교체 — 계정 정보 카드에서 **성별 줄 삭제, "세부 직군" 줄 추가**(샘플 값 "UI 디자이너"). 왼쪽 칸: 가입 이메일·닉네임·나이·퇴근 시간 / 오른쪽 칸: 재직 직군·희망 직군·세부 직군·얻고 싶은 역량(줄 수는 4개씩 그대로, 화면 높이 942 그대로). 기획 전언은 "세부 희망 직군"이지만 시안 이름은 "세부 직군"이고, 서버에는 재직 직군의 세부 직군(`currentJobDetail`)만 있어 그 값을 보여 줌. 성별은 가입(0-3)·정보 수정(5-2) 입력칸에는 그대로 있음
- **2026-12-06** 2차 피드백: `popover-task-menu.svg` 교체(피그마 이름 "popover-home", 1-2 홈 팝오버) — 맨 위 "수정" 칸만 작던 것을 세 칸 모두 높이 43으로 통일. 팝오버 크기 158×125 → **158×131**(그림자 포함 174×147). 글자에 굵기(Medium 500) 정보가 추가됨(본문 기본값과 같아 코드 변화 없음)
- **2026-12-06** 2차 피드백: `button-record-complete.svg` 교체(피그마 이름 "button") — **secondary(연한 파랑, "기록 완료됨") 배경 `#D2DCF9`(Primary 200) → `#EDF1FC`(Primary 100)**, 글자 `#3260DD` 그대로. 디자이너 요청은 2-1 "기록 완료됨" 버튼만 언급. 아카이브 3-1 "수정하기" 버튼은 같은 연한 파랑 변형인데 `3-1-archive-view.svg`에는 아직 옛 색(`#D2DCF9`)이라 확인 필요. 모든 버튼 글자에 굵기(SemiBold 600) 정보가 추가됨(코드는 이미 SemiBold)
