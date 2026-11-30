// 가입 때 동의받는 약관 4개의 제목과 본문. (2026-11-30 기획이 준 문구 그대로)
// 문구를 고칠 때는 이 파일만 바꾼다. 백엔드에는 약관을 저장하거나 내려주는 API 가 없다.

// 본문은 모양이 다른 조각(블록)의 목록이다. 화면(TermsContent)이 type 을 보고 모양을 정한다.
export type TermsBlock =
  | { type: 'heading'; text: string } // 조항 제목, 소제목
  | { type: 'paragraph'; text: string } // 문단
  | { type: 'list'; items: string[] } // 점 목록
  | { type: 'table'; head: [string, string]; rows: [string, string][] } // 두 칸 표
  | { type: 'example'; tone: 'unsafe' | 'safe'; label: string; text: string } // 예시 상자

export type Term = {
  id: number
  title: string
  required: boolean
  content: TermsBlock[]
}

const SERVICE_TERMS: TermsBlock[] = [
  { type: 'heading', text: '제1조 (목적)' },
  {
    type: 'paragraph',
    text: "본 약관은 TILLY(이하 '서비스')가 제공하는 업무 경험 기록 및 분석 서비스의 이용과 관련하여 서비스와 이용자 간의 권리, 의무 및 책임 사항을 규정하는 것을 목적으로 합니다.",
  },
  { type: 'heading', text: '제2조 (서비스 내용)' },
  {
    type: 'paragraph',
    text: 'TILLY는 이용자가 업무 및 활동 경험을 기록하고, 기록된 내용을 바탕으로 AI 분석을 통해 경험 정리, 인사이트 제공 및 향후 업무 개선 방향을 제안하는 서비스입니다.',
  },
  { type: 'paragraph', text: '서비스는 다음 기능을 제공할 수 있습니다.' },
  {
    type: 'list',
    items: [
      '업무 및 활동 경험 기록',
      '일일 회고 및 기록 보완 질문',
      'AI 기반 주간 인사이트 및 경험 분석',
      '기록 조회 및 보관',
    ],
  },
  { type: 'heading', text: '제3조 (이용자의 의무)' },
  { type: 'paragraph', text: '이용자는 서비스를 이용함에 있어 다음 사항을 준수해야 합니다.' },
  {
    type: 'list',
    items: [
      '타인의 권리 및 개인정보를 침해하는 내용을 기록하거나 게시하지 않아야 합니다.',
      '본인이 기록할 권한이 없는 정보 및 제3자의 비공개 정보를 입력하지 않아야 합니다.',
      '회사, 기관, 조직 및 타인의 기밀정보, 영업비밀, 내부 자료 등 공개가 허용되지 않은 정보를 기록해서는 안 됩니다.',
      '서비스를 부정한 목적 또는 관련 법령에 위반되는 방식으로 이용해서는 안 됩니다.',
    ],
  },
  { type: 'heading', text: '제4조 (AI 분석 서비스)' },
  {
    type: 'paragraph',
    text: '서비스는 이용자가 입력한 기록을 바탕으로 AI 분석 결과, 인사이트 및 개선 제안을 제공할 수 있습니다.',
  },
  {
    type: 'paragraph',
    text: 'AI 분석 결과는 참고 목적으로 제공되며, 이용자의 실제 업무 수행 능력, 경력 또는 성과를 객관적으로 인증하거나 보증하지 않습니다. 이용자는 AI 분석 결과를 검토하고 필요한 경우 수정하여 활용할 수 있습니다.',
  },
  { type: 'heading', text: '제5조 (기록의 관리 및 책임)' },
  {
    type: 'paragraph',
    text: '이용자가 서비스에 입력한 기록의 내용과 해당 정보를 기록할 권한에 대한 책임은 이용자에게 있습니다.',
  },
  {
    type: 'paragraph',
    text: '이용자는 기록 작성 시 회사 또는 기관의 보안 정책, 개인정보 보호 정책 및 기타 관련 규정을 준수해야 합니다.',
  },
  { type: 'heading', text: '제6조 (서비스 이용 제한)' },
  {
    type: 'paragraph',
    text: '서비스는 이용자가 관련 법령 또는 본 약관을 위반하거나, 서비스 운영에 중대한 지장을 초래하는 경우 서비스 이용을 제한할 수 있습니다.',
  },
  { type: 'heading', text: '제7조 (약관의 변경)' },
  {
    type: 'paragraph',
    text: '서비스는 운영상 또는 법률상 필요에 따라 본 약관을 변경할 수 있으며, 변경 사항은 서비스 내 공지 등을 통해 안내합니다.',
  },
  { type: 'heading', text: '제8조 (기타)' },
  {
    type: 'paragraph',
    text: '본 약관에 명시되지 않은 사항은 관련 법령 및 일반적인 서비스 이용 관행에 따릅니다.',
  },
]

const PRIVACY_TERMS: TermsBlock[] = [
  { type: 'heading', text: '개인정보 수집 및 이용 동의' },
  {
    type: 'paragraph',
    text: 'TILLY는 서비스 제공을 위해 다음과 같이 개인정보를 수집 및 이용합니다.',
  },
  {
    type: 'table',
    head: ['항목', '내용'],
    rows: [
      [
        '수집 및 이용 목적',
        '회원 식별, 서비스 제공, 업무 기록 저장 및 조회, AI 기록 분석, 서비스 운영 및 개선',
      ],
      [
        '수집 항목',
        '이메일 주소 또는 로그인 식별정보, 이용자가 직접 입력한 업무 기록 및 회고 내용, 서비스 이용 과정에서 생성되는 기록',
      ],
      [
        '보유 및 이용 기간',
        '서비스 이용 종료 또는 회원 탈퇴 시까지. 단, 관련 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관',
      ],
    ],
  },
  { type: 'heading', text: '개인정보 처리 관련 안내' },
  {
    type: 'paragraph',
    text: '이용자는 개인정보 수집 및 이용에 대한 동의를 거부할 수 있습니다. 다만 필수 정보에 대한 동의를 거부하는 경우 서비스 이용이 제한될 수 있습니다.',
  },
  {
    type: 'paragraph',
    text: 'TILLY는 이용자가 입력한 정보의 안전한 처리를 위해 관련 법령에 따른 보호 조치를 적용하며, 개인정보 처리와 관련한 상세 내용은 별도의 개인정보 처리방침에서 확인할 수 있습니다.',
  },
]

const AI_TERMS: TermsBlock[] = [
  { type: 'heading', text: 'AI 기록 분석 및 데이터 활용 안내' },
  {
    type: 'paragraph',
    text: 'TILLY는 이용자가 작성한 업무 기록과 회고 내용을 바탕으로 AI 분석을 통해 경험 정리, 기록 보완 질문, 주간 인사이트 및 개선 방향을 제공합니다.',
  },
  {
    type: 'list',
    items: [
      '이용자가 작성한 기록은 AI 분석 기능 제공을 위해 처리될 수 있습니다.',
      'AI는 이용자가 작성한 기록을 기반으로 분석하며, 입력되지 않은 실제 업무 상황이나 성과를 정확하게 파악할 수 없습니다.',
      'AI가 생성한 분석 결과 및 제안에는 오류, 부정확성 또는 이용자의 실제 경험과 다른 내용이 포함될 수 있습니다.',
      '이용자는 AI 분석 결과를 참고 자료로 활용하며, 해당 결과를 확인하고 수정할 수 있습니다.',
      'AI 분석 과정에서의 데이터 처리 및 외부 AI 서비스 이용 여부에 관한 사항은 개인정보 처리방침에서 확인할 수 있습니다.',
    ],
  },
  {
    type: 'paragraph',
    text: 'TILLY는 이용자의 업무 경험 정리와 향후 개선을 돕기 위한 서비스이며, AI 분석 결과가 채용, 평가 또는 직무 적합성을 보장하는 것은 아닙니다.',
  },
]

const CONFIDENTIAL_TERMS: TermsBlock[] = [
  { type: 'heading', text: '업무 기록 시 기밀정보 및 개인정보 입력 금지 안내' },
  {
    type: 'paragraph',
    text: 'TILLY는 이용자의 업무 경험과 학습 내용을 기록하고 정리하는 서비스입니다. 안전한 서비스 이용을 위해 업무 기록 작성 시 다음 정보를 입력하지 않도록 주의해 주세요.',
  },
  { type: 'heading', text: '기록하지 말아야 할 정보' },
  {
    type: 'list',
    items: [
      '회사 또는 기관의 내부 기밀정보 및 영업비밀',
      '공개되지 않은 사업 계획, 전략, 재무 정보 및 내부 보고 자료',
      '고객, 거래처, 동료 및 제3자의 개인정보',
      '사내 시스템 계정, 비밀번호, 접근 권한, 인증정보',
      '외부 공개가 허용되지 않은 문서, 데이터, 소스코드 및 내부 자료',
      '회사 또는 기관의 보안 정책상 외부 서비스에 입력이 금지된 정보',
    ],
  },
  { type: 'heading', text: '안전한 기록 작성 방법' },
  {
    type: 'list',
    items: [
      '구체적인 회사명, 고객명, 프로젝트명 등 민감한 식별정보는 일반적인 표현으로 대체해 주세요.',
      '실제 내부 문서나 자료를 복사하여 붙여넣지 마세요.',
      '업무의 목적, 본인의 역할, 판단 과정, 문제 해결 방법, 배운 점 등 개인의 경험 중심으로 기록해 주세요.',
      '회사 또는 기관의 정보보안 및 개인정보 보호 규정을 우선적으로 준수해 주세요.',
    ],
  },
  { type: 'heading', text: '예시' },
  {
    type: 'example',
    tone: 'unsafe',
    label: '안전하지 않은 기록',
    text: '특정 고객사 A의 신규 사업 계약 금액과 내부 프로젝트 세부 일정, 고객 담당자 연락처를 기록하는 경우',
  },
  {
    type: 'example',
    tone: 'safe',
    label: '안전한 기록',
    text: '외부 파트너와의 협업 과정에서 일정 조율 및 자료 전달을 담당했으며, 일정 변경에 대응하기 위해 업무 진행 상황을 정리하고 협업 방식을 개선함.',
  },
  {
    type: 'paragraph',
    text: '이용자가 입력한 기록에 기밀정보, 개인정보 또는 외부 공개가 허용되지 않은 정보가 포함되지 않도록 주의해 주세요.',
  },
  {
    type: 'paragraph',
    text: 'TILLY는 이용자의 안전한 경험 기록을 위해 기밀정보 입력 금지 원칙을 안내하고 있으며, 이용자는 본인이 기록할 권한이 있는 정보만 입력해야 합니다.',
  },
]

export const TERMS: Term[] = [
  { id: 1, title: '[필수] TILLY 서비스 이용약관', required: true, content: SERVICE_TERMS },
  { id: 2, title: '[필수] 개인정보 수집 및 이용 동의', required: true, content: PRIVACY_TERMS },
  { id: 3, title: '[필수] AI 기록 분석 및 데이터 활용 안내', required: true, content: AI_TERMS },
  {
    id: 4,
    title: '[필수] 회사 내부 기밀 및 개인정보 입력 금지 안내',
    required: true,
    content: CONFIDENTIAL_TERMS,
  },
]
