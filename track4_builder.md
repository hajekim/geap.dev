# Track 4. Antigravity Builder (선택)

개발자와 파워유저가 **Gemini Enterprise 라이선스에 기본 포함된(Standard $10 / Plus $15 번들) Google Antigravity**를 활용해 브랜드 웹 슬라이드, 실시간 환율·뉴스 대시보드, 920행 CSV 기반 데이터 파이프라인과 AI 심층 분석, 신규 세션 90점 품질 감사까지 하나의 웹 포털로 누적 구축하는 **120분(핵심 실습 기준)** 선택 트랙입니다.

| 구분 | Gemini Enterprise 웹 포털 (Track 1∼3) | Google Antigravity (Track 4) |
| :--- | :--- | :--- |
| 실행 환경 | 브라우저 기반 전사 SaaS 웹 포털 | 로컬 PC·클라우드 개발 환경용 에이전트 IDE |
| 주요 용도 | 사내 검색(RAG), 문서 요약, 노코드 워크플로우 | 웹 대시보드, Python ETL·ML 앱, 코드·테스트 자동화 |
| 스킬 저장 방식 | 웹 포털 **Skills** UI 등록 (`/exec-briefing`) | 프로젝트 폴더 `.agents/skills/<name>/SKILL.md` |

![Track 4 5단계 누적 빌드업 로드맵](./img/slide_02_ui_1.webp)

<p>
  <a class="download-btn" href="./samples/workshop_builder_kit.zip" download>Track 4 실습 키트 전체 다운로드 (ZIP)</a>
</p>

> [!NOTE]
> 이 트랙은 고객사 환경에 Antigravity 앱과 로컬 `python3`가 설치되어 있는 경우 진행합니다. 일부 슬래시 명령어(`/learn`, `/schedule`, `/boost`, `/teamwork`, `/generative_ui`)와 로그인 화면 문구는 배포 버전에 따라 다를 수 있습니다.

## 4.0. 사전 설정 및 실습 키트 준비 (10분)

1. Antigravity 앱을 실행하고 **Use Business Account > Continue with Google Cloud** 순서로 로그인합니다.

   ![Antigravity 로그인 1단계: Use Business Account 선택](./img/agy_login_step1_business.webp)

   ![Antigravity 로그인 2단계: Continue with Google Cloud 선택](./img/agy_login_step2_gcloud.webp)

2. **Settings > General**에서 실행 권한 정책을 확인합니다. Business(Google Cloud) 계정은 `Command Auto Execution (Enterprise)`(`Require Review`·`Proceed in Sandbox`·`Always Proceed`), `Outside of Folders`, `Artifact Review Policy`가 표시되며, 개인 계정은 `Permission Preset`과 하단 실행 모드(`Turbo` 등)로 표시됩니다.

   ![Settings General 상단 권한 설정 확인](./img/slide_11_ui_1.webp)

   ![Settings General 하단 브라우저 실행 권한 확인](./img/slide_11_ui_2.webp)

   ![채팅 입력창 우측 하단 실행 모드 선택기](./img/turbo_mode_selector.webp)

3. 로컬에 빈 작업 폴더 `next-work-portal`을 만들고, 상단에서 받은 `workshop_builder_kit.zip`의 압축을 이 폴더 안에 풀어 둡니다. 터미널에서 `python3 --version`이 정상 출력되는지 확인한 뒤, 브라우저 CORS 차단 없이 로컬 JSON을 불러올 수 있도록 **로컬 정적 서버**를 미리 띄워 둡니다.

```bash
cd next-work-portal
python3 -m http.server 8000
```

> [!IMPORTANT]
> **로컬 HTTP 서버 필수 안내**: `index.html`을 탐색기에서 더블클릭(`file://`)으로 열면 4.2와 4.3 단계의 `fetch()` JSON 요청이 Chrome CORS 정책으로 차단됩니다. 실습 내내 `http://localhost:8000` 주소로 열어 확인하세요.

<details>
<summary>실습 키트 6개 파일 목록 확인</summary>

| 파일명 | 용도 |
| :--- | :--- |
| `01_ge_workflow_weekly_report_template.txt` / `.md` | Track 1·2 주간 보고서 템플릿 |
| `01_ge_skill_executive_briefing_SKILL.md` | Track 1 임원 브리핑 스킬 |
| `02_agy_brand_slides_SKILL.md` | Track 4.1 넥스트 테크놀로지스 브랜드 슬라이드 컬러(`#0F766E`) 스킬 |
| `03_agy_fetch_live_market.py` | Track 4.2 실시간 환율(`USD/KRW`, `EUR/KRW`, `JPY(100)/KRW`)·Google News RSS 수집 스크립트(`--offline` 지원) |
| `04_agy_nexttech_business_data.csv` | Track 4.3·4.4 실습용 2026년 연간 920행 매출·구독·만족도 CSV (결측 23건·파일럿 18건 포함) |

</details>

## 4.1. 4-Loop 워크플로우와 브랜드 웹 슬라이드 (20분)

바로 코드를 짜지 않고 `/grill-me`(요구사항 역질문) → `Implementation Plan`(설계 승인) → 구현 → 스킬 고정 순서로 첫 웹 슬라이드(`index.html`)를 만듭니다.

1. 채팅창에 `/grill-me`를 입력하고 Tab으로 확정한 뒤 뒷문장을 복사해 실행합니다.

```prompt
/grill-me 넥스트 테크놀로지스 스마트 스페이스 AIoT 트렌드 보고서를 3장 분량의 발표용 단일 웹페이지(index.html)로 만들어줘.
```

2. 에이전트가 객관식 질문 카드를 띄우면 원하는 항목을 골라 제출하고, `Implementation Plan`이 나오면 **Proceed**를 눌러 `index.html`을 생성합니다.

   ![grill-me 첫 번째 역질문 선택 카드 (예시 화면)](./img/slide_12_ui_1.webp)

   ![grill-me 두 번째 역질문 선택 카드](./img/slide_12_ui_3.webp)

   ![Implementation Plan 생성 및 Proceed 승인 화면](./img/slide_12_ui_2.webp)

3. 브라우저에서 `http://localhost:8000`으로 접속해 스킬 적용 전 기본 생성 스타일(예: 다크 블루 톤)을 확인합니다. AI가 생성한 레이아웃은 아래 예시와 조금 다를 수 있습니다.

   ![브랜드 스킬 적용 전 랜덤 다크 테마 웹 슬라이드 2페이지](./img/slide_13_ui_2.webp)

   ![브랜드 스킬 적용 전 랜덤 다크 테마 웹 슬라이드 3페이지](./img/slide_13_ui_1.webp)

4. `/plan`으로 주요 국가별 비교 슬라이드를 1장 추가합니다. (페이지 번호와 키보드 방향키 규칙은 다음 단계의 브랜드 스킬 파일에 이미 포함되어 있습니다.)

```prompt
/plan 주요 국가별 스마트 빌딩 투자 성장률 비교 슬라이드를 1장 추가하고, 하단에 페이지 번호와 키보드 좌우 방향키 안내를 넣어줘.
```

![plan 명령으로 슬라이드 구성을 확장하는 화면 (예시 화면)](./img/slide_14_ui_1.webp)

5. 이제 `02_agy_brand_slides_SKILL.md`를 워크스페이스 프로젝트 스킬(`.agents/skills/next-brand-slides/SKILL.md`, 구 `.agent/skills/` 경로도 하위 호환)로 등록한 뒤 `/next-brand-slides`를 호출해 넥스트 테크놀로지스 브랜드 컬러(`#0F766E` Teal + `#FFFFFF` 화이트)로 고정합니다.

```prompt
@02_agy_brand_slides_SKILL.md 이 파일을 .agents/skills/next-brand-slides/SKILL.md 로 등록하고, 방금 만든 index.html 전체에 /next-brand-slides 규칙을 적용해 다시 그려줘.
```

![브랜드 스킬 적용 후 넥스트 틸(#0F766E) 테마 슬라이드 1페이지](./img/slide_15_ui_1.webp)

![브랜드 스킬 적용 후 넥스트 틸(#0F766E) 테마 슬라이드 2페이지](./img/slide_15_ui_2.webp)

<details>
<summary>빠른 완료자용 심화 미션: 에너지 절감 시뮬레이터 및 발표자 Q&A 드로어 추가</summary>

```prompt
index.html의 3번 슬라이드에 [근무 모드 / 회의 집중 모드 / 야간 절전 모드] 버튼으로 NextAir HVAC와 NextView Display 예상 전력 절감량(kWh)을 계산해 주는 인터랙티브 시뮬레이터를 추가하고, 키보드 N 키를 누르면 열리는 발표자 Q&A 노트를 만들어줘.
```

</details>

## 4.2. 멀티탭 포털과 실시간 환율·뉴스 Python 스킬 (25분)

단일 슬라이드 페이지를 좌측 사이드바 기반의 업무 포털로 확장하고, 실시간 환율과 최신 엔터프라이즈 AI 뉴스를 수집하는 Python 스킬을 연결합니다.

> [!NOTE]
> `03_agy_fetch_live_market.py`는 `api.frankfurter.dev` 환율 API와 `news.google.com` RSS를 HTTPS 전용·표준 TLS 검증으로 호출하며 `usd_krw`, `eur_krw`, `jpy100_krw`와 최신 뉴스 5건을 JSON으로 반환합니다. 사내 프록시 환경에서 외부 호출이 차단되면 자동으로 내장 폴백 JSON을 반환하며, `--offline` 플래그로 오프라인 테스트도 가능합니다.

1. 기존 `index.html`을 좌측 사이드바 포털로 전환합니다.

```prompt
index.html을 좌측 사이드바가 있는 멀티탭 업무 포털로 개편해줘. 1번 탭 이름은 '시장 트렌드 리포트'로 두고 기존 브랜드 슬라이드를 그대로 넣어줘.
```

![좌측 사이드바 1번 탭에 시장 트렌드 리포트가 배치된 포털 화면](./img/slide_17_ui_1.webp)

2. `03_agy_fetch_live_market.py`를 `/python-market-trend` 스킬로 등록하고 실행 결과를 저장한 뒤 2번 탭(`실시간 시장·뉴스 LIVE`)에 연결합니다.

```prompt
@03_agy_fetch_live_market.py 이 스크립트를 /python-market-trend 스킬로 등록하고, 실행 결과를 live_market.json으로 저장해 불러오는 2번 탭 '실시간 시장·뉴스 LIVE'를 만들어줘. USD/KRW·EUR/KRW·JPY(100)/KRW 환율 카드와 최신 뉴스 5건을 표시해줘.
```

![2번 탭 실시간 환율 및 엔터프라이즈 AI 뉴스 연동 화면 (예시 화면)](./img/slide_18_ui_1.webp)

3. 우측 상단에 수동 갱신 버튼 `[오늘의 트렌드 & 뉴스 Pull]`을 추가하고, `/schedule`로 매일 오전 9시 자동 갱신 일정을 등록합니다.

```prompt
2번 탭 우측 상단에 '오늘의 트렌드 & 뉴스 Pull' 버튼을 추가해 live_market.json을 다시 불러오게 연결해줘.
```

![우측 상단 Pull 갱신 버튼이 추가된 LIVE 탭 화면](./img/slide_19_ui_2.webp)

```prompt
/schedule 매일 오전 9시에 03_agy_fetch_live_market.py를 실행해 대시보드 최신 환율과 엔터프라이즈 AI 뉴스 데이터를 갱신하는 일정을 등록해줘.
```

![schedule 매일 오전 9시 자동 갱신 등록 화면](./img/slide_19_ui_1.webp)

<details>
<summary>심화 미션: 뉴스 토픽 필터·신호등 배지·환율 전환·다크 모드 추가</summary>

```prompt
2번 탭 뉴스 목록 상단에 [전체 AIoT / 자율로봇 AMR / 빌딩 공조 HVAC / 솔루션 구독 DaaS] 필터 버튼과 검색창을 넣고, 기사마다 전략 영향도 배지(긍정·중립·주의)를 표시해줘. 헤더에는 KRW/USD 전환과 라이트/다크 토글을 추가하고 localStorage에 저장해줘.
```

</details>

## 4.3. 결측·이상치 포함 CSV 탐색, Python ETL, BI 대시보드 (25분)

실무 데이터에는 결측치와 테스트용 0원 행이 섞여 있습니다. 바로 차트를 그리지 않고 먼저 데이터를 진단한 뒤, Python ETL 스크립트로 정확한 집계를 생성합니다.

1. `04_agy_nexttech_business_data.csv`의 컬럼 구조와 데이터 품질 이슈를 먼저 탐색합니다.

```prompt
@04_agy_nexttech_business_data.csv 코드를 작성하기 전에 이 CSV의 행 수, 컬럼 구조, 결측치, 매출이 0원인 이상 행을 먼저 분석해 표로 보고해줘.
```

![04_agy_nexttech_business_data.csv 스키마 확인 화면 (예시 화면)](./img/slide_21_ui_1.webp)

![NextBot AMR 만족도 결측 23건 및 파일럿 18건 진단 표 (예시 화면)](./img/slide_22_ui_1.webp)

확인 포인트: 전체 **920행**(2026년 1월∼12월) 중 `NextBot AMR`의 `nextos_satisfaction_score` 결측 **23건**, `NextTwin & Care` 파일럿 시제품 매출 `0원` **18건**이 잡히는지 확인합니다.

2. LLM이 숫자를 직접 암산하지 않도록 Python 집계 스크립트(`build_analytics_json.py`)를 작성해 `analytics_summary.json`을 생성한 뒤, 3번 탭(`사업 실적·구독 분석`)을 붙입니다.

```prompt
@04_agy_nexttech_business_data.csv 이 데이터를 집계하는 build_analytics_json.py를 작성해 analytics_summary.json을 생성하고, http://localhost:8000에서 이를 불러오는 3번 탭 '사업 실적·구독 분석'을 만들어줘. 상단 KPI 카드 4개, 파일럿 18건 포함/제외 토글, 제품군별 매출·마진 차트, 권역×제품군 수익성 히트맵과 상세 지표 테이블을 넣어줘.
```

![3번 탭 사업 실적·구독 분석 상단 KPI 및 차트 화면](./img/slide_26_ui_1.webp)

![3번 탭 하단 수익성 히트맵 및 상세 경영 지표 테이블](./img/slide_23_ui_1.webp)

<details>
<summary>심화 미션: 3축 CFO What-if 손익 시뮬레이터 및 임원 보고서 빌더(4번 탭)</summary>

```prompt
3번 탭 하단에 환율, 구독 전환율, 원가 변동률 슬라이더로 예상 영업이익을 실시간 계산하는 What-if 시뮬레이터를 추가하고, 1번부터 3번 탭 핵심 지표를 모아 .md와 .csv로 내려받는 4번 탭 '임원 보고서 빌더'를 만들어줘.
```

</details>

## 4.4. AI 심층 분석(ML 핵심 2단계 + 선택 3단계) (20분 핵심)

3번 탭 옆에 `AI 심층 분석` 탭을 추가합니다. 120분 표준 과정에서는 **1단계(결측치 복원)**와 **2단계(2027년 1분기 매출 전망·XAI)**를 핵심으로 완성하고, 3∼5단계는 180분 심화 과정이나 자습 과제로 진행합니다.

1. **1단계 (핵심): 결측치 회귀 복원**

```prompt
@04_agy_nexttech_business_data.csv 'AI 심층 분석' 탭을 만들고, 비어 있는 NextBot AMR의 nextos_satisfaction_score 23건을 회귀 분석으로 추정해 보정 전후 비교 막대 차트와 가중치 슬라이더를 구현해줘.
```

![AI 심층 분석 1단계: 결측 만족도 회귀 복원 및 슬라이더](./img/ml_step1_imputation.webp)

2. **2단계 (핵심): 2027년 1분기 매출 전망 및 핵심 영향 요인(XAI)**

```prompt
2026년 연간 데이터를 기반으로 시계열 회귀 2027년 1분기 매출 전망 선 그래프와 주요 영향 변수 중요도 막대 차트를 같은 탭에 추가해줘.
```

![AI 심층 분석 2단계: 차기 분기 매출 예측 및 변수 중요도](./img/ml_step4_forecast_xai.webp)

3. **3단계 (선택·심화): K-Means 클러스터링**

```prompt
같은 탭에 제품군과 권역별 매출·구독률·만족도를 K-Means로 자동 군집화한 산점도와 군집 수 조절 슬라이더를 추가해줘.
```

![AI 심층 분석 3단계: 제품·권역 클러스터링 산점도](./img/ml_step2_clustering.webp)

4. **4단계 (선택·심화): 의사결정나무 고수익 조건 규칙**

```prompt
고마진 계약을 가르는 의사결정나무 분기 조건(만족도, 구독 전환율 기준)을 시각 다이어그램과 임계값 슬라이더로 추가해줘.
```

![AI 심층 분석 4단계: 의사결정나무 고수익 규칙 차트](./img/ml_step3_decision_tree.webp)

5. **5단계 (선택·심화): Excel(`.xlsx`) 및 PowerPoint(`.pptx`) 원클릭 내보내기**

```prompt
AI 심층 분석 결과를 브라우저에서 바로 Next_AI_Growth_ML_Report.xlsx와 Next_Executive_ML_Briefing.pptx 파일로 추출하는 원클릭 버튼을 추가해줘.
```

![AI 심층 분석 5단계: Excel 및 PowerPoint 원클릭 추출 화면](./img/ml_step5_office_export.webp)

## 4.5. 신규 세션 90점 품질 게이트와 규칙 내재화 (10분)

코드를 작성한 대화방은 맥락 편향이 남기 쉽습니다. **+ New Conversation**으로 깨끗한 새 세션을 열어 객관적인 품질 감사를 수행합니다.

```prompt
@index.html 너는 엄격한 프론트엔드·데이터 품질 감사관이야. 기능 동작, 데이터 수치 정합성, 반응형 레이아웃, 브랜드 컬러 일관성, 콘솔 에러 여부를 100점 만점으로 채점해줘. 90점 미만이면 원인을 자동 수정하고 재채점해 90점 이상 통과 결과를 표로 보고해줘.
```

![새 세션 품질 감사 90점 게이트 통과 및 규칙 저장 화면](./img/slide_25_ui_1.webp)

감사를 통과하면 `/learn`으로 90점 품질 기준을 팀 규칙으로 저장합니다.

```prompt
/learn 앞으로 이 프로젝트의 웹 대시보드를 수정할 때는 데이터 집계 검증, 브랜드 컬러(#0F766E) 준수, 90점 품질 체크리스트 통과를 기본 규칙으로 기억해줘.
```

## 4.6. 파워 팁 및 멀티에이전트 활용 가이드 (10분)

### `@` 멘션과 슬래시 명령어 요약

채팅 입력창에서 `@conversation:`을 입력하면 이전 대화방의 결정 사항을 새 세션으로 바로 불러올 수 있습니다.

![채팅 입력창에서 @conversation으로 이전 대화 참조](./img/mention_conversation.webp)

```prompt
@conversation 이전 대화에서 확정한 넥스트 테크놀로지스 대시보드 핵심 지표 3가지를 요약해줘.
```

### 인터랙티브 미니 앱과 Generative UI

한 줄 프롬프트로 물리 시뮬레이션이나 채팅 내 인터랙티브 계산기 위젯을 띄워 볼 수 있습니다.

```prompt
단일 HTML 파일로 젤리처럼 탄력 있게 움직이는 자율주행 오피스 로봇(NextBot Jelly) 물리 시뮬레이션 데모를 만들어줘.
```

![단일 HTML NextBot Jelly 물리 시뮬레이션 결과](./img/nextbot_jelly_demo.webp)

```prompt
/generative_ui 넥스트 테크놀로지스 솔루션 구독(DaaS) 3년 대비 5년 총소유비용(TCO)과 환율 계산기를 채팅창 안에 인터랙티브 위젯으로 띄워줘.
```

![채팅창 안에 생성된 인터랙티브 계산기 위젯](./img/generative_ui_calculator.webp)

<details>
<summary>고급 참고: /boost(심층 추론·해법 탐색) vs /teamwork(병렬 분업) 선택 기준</summary>

작업 성격이 난이도 높은 단일 문제 해결인지, 여러 독립 모듈로 나눌 수 있는지에 따라 모드를 선택합니다.

- **`/boost` (심층 추론·병렬 해법 탐색)**: 복잡한 버그 루트코즈 추적, 아키텍처 트레이드오프 분석처럼 깊은 추론과 여러 대안 탐색이 필요한 고난도 문제에 적합합니다.
- **`/teamwork` (병렬 분업)**: 여러 모듈을 동시에 개발하거나 대형 문서를 여러 관점으로 병렬 감사할 때 적합합니다.

![멀티에이전트 /boost 대비 /teamwork 아키텍처 선택 도표](./img/boost_vs_teamwork_architecture.webp)

![멀티에이전트 실행 화면 예시](./img/multiagent_boost_teamwork.webp)

```prompt
/boost @04_agy_nexttech_business_data.csv 집계 파이프라인과 대시보드 차트 간 합계 불일치 원인을 추적하고 수정해줘.
```

</details>
