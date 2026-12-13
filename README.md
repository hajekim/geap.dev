# Gemini Enterprise 실전 핸즈온 워크샵

<span data-workshop-org>넥스트 테크놀로지스</span> 실무자와 IT 관리자, 개발자가 Gemini Enterprise 웹 포털과 번들 개발 도구(Antigravity)를 실제 업무 흐름에 바로 적용해 보는 실습 포털입니다.

<p>
  <a class="download-btn" href="./slide.html" target="_blank" rel="noopener">오프닝 키노트 슬라이드 열기</a>
  <a class="download-btn" href="./samples/workshop_builder_kit.zip" download data-requires-track="track4_builder">공통·빌더 실습 키트 ZIP 다운로드</a>
</p>

## 권장 워크샵 시간표 프리셋

고객사 참석 대상과 확보된 시간에 따라 아래 프리셋 중 하나를 선택해 운영합니다. 설정 파일(`workshop.config.js`)에서 비활성화한 트랙이 포함된 프리셋은 자동으로 숨겨집니다.

<div data-workshop-agendas></div>

## 실습 트랙 구성

각 트랙 카드를 클릭하면 상세 실습 가이드로 이동합니다. 트랙마다 완료 체크박스를 누르면 현재 트랙 진도율과 전체 진도율이 브라우저에 자동 저장됩니다.

<div data-workshop-tracks></div>

## 워크샵 사전 준비 체크리스트

원활한 실습 진행을 위해 시작 전 아래 다섯 가지를 먼저 확인합니다.

| 점검 항목 | 확인 방법 | 비고 |
| :--- | :--- | :--- |
| 접속 계정 및 권한 | 안내받은 워크샵 계정으로 Gemini Enterprise 웹 포털 로그인 | 사내 SSO 또는 임시 실습 계정 |
| 브라우저 팝업 허용 | Chrome 설정에서 Gemini Enterprise 도메인 팝업 차단 해제 | Track 2 및 Track 2+ 커넥터 OAuth 인증 시 필요 |
| 공유 계정 모델 쿼터 | 멀티모델 비교 실습 후 기본 고속 모델(`Auto` 또는 `Flash`)로 복귀 | 공유 계정 사용 시 고급 모델 일일 한도 소진 방지 |
| 외부 CDN 및 샘플 접근 | jsDelivr(`cdn.jsdelivr.net`) 렌더링 및 트랙 상단 샘플 다운로드 확인 | 사내 방화벽 환경에서 포털 렌더링 확인 |
| 로컬 개발 환경 (Track 4) | Antigravity 앱 로그인 및 로컬 `python3` 실행 가능 여부 확인 | Track 4 선택 참여자만 해당 |

## 실습 기준 시나리오: 넥스트 테크놀로지스 (Next Technologies)

모든 실습은 가상의 스마트 스페이스 AIoT 기업 `넥스트 테크놀로지스(Next Technologies)`를 공통 배경으로 삼습니다.

- 스페이스솔루션사업부: `NextView Display` (스마트 사이니지 및 회의 디스플레이)
- 스마트디바이스사업부: `NextBot AMR` (자율주행 오피스·물류 로봇), `NextSense Hub` (환경·보안 IoT 센서 허브)
- 에너지인프라사업부: `NextAir HVAC` (AI 빌딩 공조 및 에너지 제어)
- 클라우드구독랩: `NextTwin & Care` (3D 디지털트윈 및 매니지드 구독 플랫폼 `NextOS`)

> [!TIP]
> 워크샵에서는 제공된 프롬프트를 그대로 복사해 먼저 동작을 확인한 뒤, 회사명과 제품명만 자사 도메인으로 바꿔 한 번 더 실행해 보는 편을 권장합니다.
