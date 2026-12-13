/**
 * Multi-purpose customer workshop single source of truth.
 * Edit this file to adapt branding, active tracks, and agenda presets for a new customer.
 */
const WORKSHOP_CONFIG = {
  workshopId: 'ge-workshop-nexttech-v2',
  brand: {
    orgName: '넥스트 테크놀로지스',
    orgNameEn: 'Next Technologies',
    portalTitle: 'Gemini Enterprise Workshop',
    badgeText: 'ENTERPRISE AI WORKSHOP',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#f0fdfa',
    accentBorder: '#99f6e4',
  },
  showInstructorGuide: false,
  tracks: [
    {
      id: 'track1_day1_value',
      file: 'track1_day1_value.md',
      label: 'Track 1. Day 1 Value',
      short: 'T1',
      duration: '90분 (핵심)',
      minutes: 90,
      audience: '전 임직원',
      summary: '개인화·메모리, Projects·Knowledge, Skills 연쇄 호출, 웹 검색·멀티모델 비교, 이미지·영상, 문서 분석, Canvas, 프롬프트 작성법',
      checkpointSelector: 'h2',
      checkpoints: 9,
      enabled: true,
    },
    {
      id: 'track2_advanced',
      file: 'track2_advanced.md',
      label: 'Track 2. Advanced',
      short: 'T2',
      duration: '90분 (핵심)',
      minutes: 90,
      audience: '파워유저·기획·분석',
      summary: 'Gemini Notebook for business 핵심 실습, Deep Research, Workflow Builder(구 Agent Designer), HITL 승인·Skills 연동 자동화',
      checkpointSelector: 'h2',
      checkpoints: 4,
      enabled: true,
    },
    {
      id: 'track2plus',
      file: 'track2plus.md',
      label: 'Track 2+. Connectors & ADK',
      short: 'T2+',
      duration: '60∼80분',
      minutes: 60,
      audience: 'IT·개발자',
      summary: 'Google Drive·GCS·Custom MCP 커넥터 RAG와 ADK 실전 에이전트 3종(BigQuery·HITL·Multi-Agent)·Agent Runtime 배포',
      checkpointSelector: 'h3',
      checkpoints: 4,
      enabled: true,
    },
    {
      id: 'track3_admin',
      file: 'track3_admin.md',
      label: 'Track 3. Admin & Governance',
      short: 'T3',
      duration: '60분',
      minutes: 60,
      audience: '관리자·보안',
      summary: '이중 인스턴스·DRZ 설계, Cloud Identity·WIF 인증, 에디션·Antigravity 제어, 필수 설정 20선, Model Armor·SDP, ROI 산출',
      checkpointSelector: 'h2',
      checkpoints: 8,
      enabled: true,
    },
    {
      id: 'track4_builder',
      file: 'track4_builder.md',
      label: 'Track 4. Antigravity Builder (선택)',
      short: 'T4',
      duration: '120분 (핵심)',
      minutes: 120,
      audience: '개발자·빌더',
      summary: 'GE 번들 Antigravity 4-Loop 브랜드 슬라이드, 실시간 시장·뉴스 Python 스킬, 920행 CSV ETL·BI·ML 분석, 90점 품질 게이트',
      checkpointSelector: 'h2',
      checkpoints: 7,
      enabled: true,
    },
  ],
  agendas: [
    {
      id: 'half-day',
      name: '반일 입문 과정 (3시간 15분)',
      duration: '180분 + 휴식 15분',
      description: '비즈니스 실무자 대상 GE 핵심 활용(Track 1)과 워크플로우 자동화(Track 2) 집중 과정',
      trackIds: ['track1_day1_value', 'track2_advanced'],
    },
    {
      id: 'ge-builder',
      name: 'GE + 빌더 집중 과정 (4시간)',
      duration: '210분 + 휴식 30분',
      description: 'GE 기본기(Track 1)와 GE 번들 Antigravity 웹·데이터·ML 구축(Track 4)을 하루에 연결하는 과정',
      trackIds: ['track1_day1_value', 'track4_builder'],
    },
    {
      id: 'full-day',
      name: '전일 종합 과정 (6시간)',
      duration: '300분 + 휴식 60분',
      description: '현업 실습부터 커넥터·ADK 연동과 보안 거버넌스까지 GE 전 영역을 다루는 종합 과정',
      trackIds: ['track1_day1_value', 'track2_advanced', 'track2plus', 'track3_admin'],
    },
  ],
};

globalThis.WORKSHOP_CONFIG = WORKSHOP_CONFIG;
if (typeof module !== 'undefined' && module.exports) {
  module.exports = WORKSHOP_CONFIG;
}
