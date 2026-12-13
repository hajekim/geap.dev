# Track 2+. Connectors & ADK Custom Agents

Google Drive, Google Cloud Storage(GCS), Custom MCP(BYO-MCP) 커넥터를 연결해 사내 문서를 검색하는 RAG 실습(Part A)과, **Google ADK**로 BigQuery SQL 분석·HITL ERP 결재·Multi-Agent 파이프라인을 구현해 **Agent Runtime**과 Gemini Enterprise에 배포·등록하는 프로코드 과정(Part B)을 **60분(핵심) ∼ 80분(전체)** 흐름으로 다룹니다.

> [!NOTE]
> **진행 범위 안내**: Part A(30분)는 Google Drive 커넥터가 활성화된 환경에서 참가자 전원이 직접 실습합니다. Part B(50분)는 개발자·인프라 담당자가 로컬 ADK 코드 확인·배포·3단계 검증을 수행하고, 비관리자 참가자는 4단계 등록 완료 에이전트 호출 체험에 집중합니다.

실습에 사용할 사내 문서 3종과 ADK 커스텀 에이전트 전체 패키지를 먼저 내려받습니다.

<p>
  <a class="download-btn" href="./samples/%5B%EA%B3%B5%ED%86%B5_%EB%82%B4%EA%B7%9C%5D_%EB%84%A5%EC%8A%A4%ED%8A%B8_%ED%85%8C%ED%81%AC%EB%86%80%EB%A1%9C%EC%A7%80%EC%8A%A4_%EC%9E%84%EC%A7%81%EC%9B%90_%EB%B3%B5%EB%A6%AC%ED%9B%84%EC%83%9D_%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.pdf" download>복리후생 가이드라인 (PDF)</a>
  <a class="download-btn" href="./samples/%5B%EB%A7%88%EC%BC%80%ED%8C%85_%EC%BA%A0%ED%8E%98%EC%9D%B8%5D_%EB%84%A5%EC%8A%A4%ED%8A%B8_%ED%85%8C%ED%81%AC%EB%86%80%EB%A1%9C%EC%A7%80%EC%8A%A4_%EC%82%AC%EB%82%B4_%EB%B8%8C%EB%9E%9C%EB%93%9C_%EC%95%B0%EB%B2%84%EC%84%9C%EB%8D%94_%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8_%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.pdf" download>앰버서더 프로그램 가이드라인 (PDF)</a>
  <a class="download-btn" href="./samples/track2_rag_policy.md" download>사내 AI 윤리 및 보안 규정 (MD)</a>
  <a class="download-btn" href="./samples/adk_custom_agents.zip" download>ADK 커스텀 에이전트 전체 패키지 (ZIP)</a>
</p>

## Part A. 엔터프라이즈 커넥터 실습 (30분)

### A.1. Google Drive 및 Workspace 권한 승인 (10분)

Google Drive, Calendar, Gmail 문서를 검색하거나 작업을 실행하려면 사용자가 최초 1회 OAuth 권한을 승인해야 합니다.

> [!NOTE]
> Drive 커넥터는 관리자가 조직 단위로 활성화한 경우에만 표시됩니다. 커넥터 목록에 **Enable actions** 버튼이 보이지 않으면 강사에게 확인하세요.

1. 채팅 입력창 도구 영역의 **커넥터 아이콘**을 눌러 목록을 열고, **Drive** 항목에서 **Enable actions**를 클릭합니다.

   ![커넥터 목록에서 Drive Enable actions 클릭](./img/auth_01.webp)

2. Google 계정 선택 팝업이 뜨면 실습용 계정을 선택합니다.

   ![Google 계정 선택 팝업](./img/auth_02.webp)

3. 권한 요청 화면에서 Drive 접근 권한을 확인한 뒤 **Allow**를 클릭합니다.

   ![OAuth 권한 동의 화면](./img/auth_03.webp)

4. Drive 버튼이 **Disable actions**로 바뀌면 연동이 끝납니다.

   ![Drive 연동 완료 후 Disable actions 상태](./img/auth_04.webp)

> [!TIP]
> 계정 선택 팝업이 뜨지 않고 화면이 멈추면 Chrome 주소창 오른쪽 끝의 팝업 차단 아이콘을 눌러 **항상 허용**으로 바꾼 뒤 새로고침하세요.

### A.2. 사내 문서 검색 및 클라우드 RAG 실습 (20분)

사내 Drive나 GCS에 올려 둔 문서를 근거로 답변과 출처를 함께 받는 RAG(Retrieval-Augmented Generation) 실습입니다. A.1에서 Drive 권한 승인을 마친 상태에서 진행합니다.

원본 문서는 PDF와 Markdown 두 가지 형식으로 제공합니다. 업로드할 환경에 맞춰 내려받으세요.

- Google Drive 실습용: <a href="./samples/%5B%EA%B3%B5%ED%86%B5_%EB%82%B4%EA%B7%9C%5D_%EB%84%A5%EC%8A%A4%ED%8A%B8_%ED%85%8C%ED%81%AC%EB%86%80%EB%A1%9C%EC%A7%80%EC%8A%A4_%EC%9E%84%EC%A7%81%EC%9B%90_%EB%B3%B5%EB%A6%AC%ED%9B%84%EC%83%9D_%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.pdf" download>임직원 복리후생 가이드라인.pdf</a> / <a href="./samples/%5B%EA%B3%B5%ED%86%B5_%EB%82%B4%EA%B7%9C%5D_%EB%84%A5%EC%8A%A4%ED%8A%B8_%ED%85%8C%ED%81%AC%EB%86%80%EB%A1%9C%EC%A7%80%EC%8A%A4_%EC%9E%84%EC%A7%81%EC%9B%90_%EB%B3%B5%EB%A6%AC%ED%9B%84%EC%83%9D_%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.md" download>임직원 복리후생 가이드라인.md</a>
- GCS 실습용: <a href="./samples/%5B%EB%A7%88%EC%BC%80%ED%8C%85_%EC%BA%A0%ED%8E%98%EC%9D%B8%5D_%EB%84%A5%EC%8A%A4%ED%8A%B8_%ED%85%8C%ED%81%AC%EB%86%80%EB%A1%9C%EC%A7%80%EC%8A%A4_%EC%82%AC%EB%82%B4_%EB%B8%8C%EB%9E%9C%EB%93%9C_%EC%95%B0%EB%B2%84%EC%84%9C%EB%8D%94_%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8_%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.pdf" download>사내 브랜드 앰버서더 가이드라인.pdf</a> / <a href="./samples/%5B%EB%A7%88%EC%BC%80%ED%8C%85_%EC%BA%A0%ED%8E%98%EC%9D%B8%5D_%EB%84%A5%EC%8A%A4%ED%8A%B8_%ED%85%8C%ED%81%AC%EB%86%80%EB%A1%9C%EC%A7%80%EC%8A%A4_%EC%82%AC%EB%82%B4_%EB%B8%8C%EB%9E%9C%EB%93%9C_%EC%95%B0%EB%B2%84%EC%84%9C%EB%8D%94_%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8_%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.md" download>사내 브랜드 앰버서더 가이드라인.md</a>
- 추가 Drive 정책 검색용: <a href="./samples/track2_rag_policy.md" download>사내 AI 윤리 및 클라우드 데이터 보안 규정.md</a>

#### 실습 1: Google Drive 내부 규정 검색

내려받은 복리후생 가이드라인과 `track2_rag_policy.md`를 본인의 Google Drive에 업로드합니다. 새 파일을 올린 직후에는 검색 색인 반영까지 1분에서 5분 정도 걸릴 수 있습니다. 채팅 입력창 도구 영역의 커넥터 메뉴에서 **Google 검색**은 끄고 **Drive**만 켜 두세요. Google 검색이 켜져 있으면 사내 문서 대신 웹을 검색할 수 있습니다.

```prompt
내 드라이브에 있는 "복리후생" 문서를 기반으로 자녀 학자금 지원 한도가 재직 기간에 따라 어떻게 다른지 알려줘.
```

![Drive 커넥터를 활성화하고 복리후생 문서를 질의하는 화면](./img/image2.webp)

Drive를 처음 호출할 때 아래와 같은 승인 안내가 나타나면 계정을 선택해 허용합니다.

![Drive 커넥터 승인 안내 화면](./img/connect01.webp)

![계정 승인 선택 화면](./img/connect02.webp)

답변이 나오면 오른쪽 출처 패널을 열어 원본 문서의 해당 조항이 정확히 인용되었는지 확인합니다.

![복리후생 문서 기반 학자금 지원 한도 검색 결과](./img/image20.webp)

![출처 패널에서 원본 복리후생 문서를 확인하는 화면](./img/image24.webp)

이어서 함께 올린 `track2_rag_policy.md`를 대상으로 사내 보안 규정 질의를 한 번 더 검증합니다.

```prompt
내 드라이브의 "사내 AI 윤리 및 클라우드 데이터 보안 규정" 기준으로 1급 기밀 데이터 입력 통제 규칙과 에이전트 배포 전 필수 승인 절차를 요약해줘.
```

#### 실습 2: GCS 사설 데이터스토어 RAG 검색

사내 GCS 버킷을 Gemini Enterprise Agent Platform(Vertex AI Search) 데이터스토어로 연결해 둔 환경에서 마케팅 캠페인 문서를 질의합니다.

> [!IMPORTANT]
> 관리자 사전 설정이 완료되어 있어야 GCS 검색이 동작합니다. GCS 버킷 적재, 데이터스토어 연결, Gemini Enterprise 관리자 콘솔 GCS 커넥터 활성화, Service Account의 `roles/discoveryengine.viewer` 권한, 참가자 IAM 권한이 필요합니다. GCS 환경이 없다면 같은 PDF를 Google Drive에 올려 동일하게 테스트할 수 있습니다.

```prompt
넥스트 테크놀로지스의 사내 브랜드 앰버서더 지원 혜택과 2027년 1월 머천다이즈 수령 일정을 부서별로 정리해줘.
```

![GCS 데이터스토어에서 앰버서더 가이드를 검색한 결과 (예시 화면)](./img/image1.webp)

![답변 하단 출처 목록 확인 화면](./img/image77.webp)

이어서 구체적인 사내 행사 일정을 확인합니다.

```prompt
넥스트월드 토크콘서트 개최 일시, 장소, 현장 접수 시작일, 참석자 특전을 표로 정확하게 정리해줘.
```

![GCS 데이터스토어 토크콘서트 일정 질의 결과 (예시 화면)](./img/image21.webp)

> [!TIP]
> **Custom MCP (BYO-MCP) 커넥터 확장**: Google 기본 제공 커넥터 외에 사내 ERP·티켓·DB 시스템은 **Custom MCP 서버(BYO-MCP)**로 직접 연결할 수 있습니다. 조직 정책(`Disable custom MCP server connector for Gemini`)과 VPC-SC FQDN Allowlist로 허용 엔드포인트를 통제합니다.
>
> **RAG 문서 품질 3원칙**: 첫째, 차트나 다이어그램 아래에 핵심 수치를 텍스트 표로 함께 적어 둡니다. 둘째, H1·H2·H3 제목 계층을 분명히 나눠 문서 분할(Chunking) 품질을 높입니다. 셋째, 구버전 문서는 아카이브 폴더로 옮겨 최신 문서만 색인되게 관리합니다.

## Part B. High-Code ADK 커스텀 에이전트 개발 및 배포 (50분)

사내 BigQuery 분석, ERP 지출 결재(HITL), 멀티 에이전트 협업처럼 코드 제어가 필요한 에이전트는 [Google ADK(Agent Development Kit)](https://adk.dev/)로 작성해 **Agent Runtime(Reasoning Engine)** 또는 Cloud Run에 배포하고, Gemini Enterprise에 등록합니다.

![ADK 커스텀 에이전트 4계층 엔터프라이즈 아키텍처](./img/adk_architecture_overview.webp)

| 계층 | 구성 요소 | 핵심 보안 및 동작 역할 |
| :--- | :--- | :--- |
| 1. User & Client | Chrome · Cloud Identity · Context-Aware Access | SAML/OIDC SSO 인증 및 단말·IP 접근 통제 |
| 2. GE Platform | Web App · Agent Registry · Discovery Engine | `@멘션` 의도 라우팅 및 에이전트 카탈로그 관리 |
| 3. Security Perimeter | VPC-SC · `:streamQuery` IAM · Agent Identity | 사설 백본 TLS 1.3 통신 및 A2A 3-Legged OAuth 위임 |
| 4. Customer GCP Project | Agent Runtime · BigQuery · ERP · Audit Logs | ADK 실행, 읽기 전용 SQL 가드레일, SIEM 감사 적재 |

개별 소스 파일 링크:
- <a href="./samples/adk_custom_agents/data_agent.py" download>data_agent.py (BigQuery SQL 분석)</a>
- <a href="./samples/adk_custom_agents/hitl_agent.py" download>hitl_agent.py (ERP 300만 원 HITL 결재)</a>
- <a href="./samples/adk_custom_agents/multi_agent.py" download>multi_agent.py (Multi-Agent CAGR 파이프라인)</a>
- <a href="./samples/adk_custom_agents/deploy.sh" download>deploy.sh (Agent Runtime 원클릭 배포)</a>

### B.1. ADK 실전 커스텀 에이전트 3종 구현 (30분)

상단에서 받은 `adk_custom_agents.zip`의 압축을 풀고, Vertex AI 엔터프라이즈 백엔드(`GOOGLE_GENAI_USE_VERTEXAI="TRUE"`) 환경 변수를 설정합니다.

```bash
unzip adk_custom_agents.zip -d adk_custom_agents && cd adk_custom_agents
pip install -r requirements.txt

export GOOGLE_CLOUD_PROJECT="[YOUR_PROJECT_ID]"
export GOOGLE_CLOUD_REGION="us-central1"
export GOOGLE_GENAI_USE_VERTEXAI="TRUE"
export GOOGLE_CLOUD_LOCATION="global"
```

#### 1) BigQuery 읽기 전용 SQL 분석 에이전트 (`data_agent.py`)

`get_table_schema`로 컬럼 메타데이터를 먼저 파악한 뒤, `SELECT`/`WITH` 전용 보안 가드레일(DDL/DML 및 복수 구문 `;` 차단, 최대 50행 상한)을 통과한 쿼리만 실행합니다. (기본 모델 `gemini-3.6-flash`는 `GEMINI_MODEL` 환경 변수로 `gemini-3.8-flash`나 `gemini-4-hydrogen` 등으로 교체할 수 있습니다.)

```python
root_agent = Agent(
    name="bigquery_data_analyst",
    model=Gemini(model=MODEL_NAME, retry_options=types.HttpRetryOptions(attempts=3)),
    instruction="스키마 확인(get_table_schema) → 읽기 전용 SQL 실행(query_bigquery_table) → 표와 3줄 인사이트 작성",
    tools=[get_table_schema, query_bigquery_table],
)
app = App(root_agent=root_agent, name="bigquery_analytics_app")
```

```prompt
@NextTech Custom Agent bigquery-public-data.thelook_ecommerce.orders 테이블의 스키마를 확인하고 주문 상태(status)별 건수 상위 5개를 표와 3줄 핵심 인사이트로 브리핑해줘.
```

![ADK BigQuery SQL 분석 에이전트 실행 결과 (예시 화면)](./img/adk_bq_result.webp)

#### 2) Human-in-the-Loop (HITL) ERP 지출 결재 에이전트 (`hitl_agent.py`)

`check_department_budget`으로 부서 잔여 예산을 먼저 확인한 뒤, 전결 기준(300만 원) 이하 요청은 자동 승인(`AUTO_APPROVED`)하고 초과 요청은 부서장 승인 티켓(`REQUIRES_HUMAN_APPROVAL`, `APPR-2027-...`)과 승인 링크를 발급합니다.

```prompt
@NextTech Custom Agent 개발1팀에서 온디바이스 AI 경량화 테스트용 워크스테이션 구매로 750만 원 지출 승인을 요청해줘.
```

![ADK HITL ERP 지출 결재 에이전트 실행 결과 (예시 화면)](./img/adk_hitl_result.webp)

#### 3) Multi-Agent 협업 파이프라인 (`multi_agent.py`, 선택)

총괄 디렉터(`strategy_director`)가 `market_researcher`와 `financial_analyst`(`calculate_cagr` Python 도구 포함) 서브 에이전트를 순차 조율해 수치 오류 없이 1페이지 전략 브리핑을 합성합니다.

```prompt
@NextTech Custom Agent 2027년 글로벌 엔터프라이즈 AI 솔루션 진출 1페이지 전략 기획서를 작성해줘. 2024년 400억 달러에서 2028년 1,300억 달러 성장 기준 CAGR과 실행 로드맵을 포함해줘.
```

![ADK 멀티 에이전트 파이프라인 실행 결과 (예시 화면)](./img/adk_multiagent_result.webp)

로컬에서 에이전트를 먼저 대화형으로 확인하려면 ADK 개발 웹 UI를 실행합니다.

```bash
adk web .
```

### B.2. Agent Runtime 배포, 3단계 검증 및 관리자 콘솔 등록 (20분)

> [!NOTE]
> **Agent Identity & 3-Legged OAuth (2026.11 GA)**: Agent Runtime에 배포된 ADK A2A 에이전트는 **Agent Identity** 인증 관리자를 통해 로그인한 GE 사용자의 권한으로 하위 MCP 서버·GCP·외부 API를 호출(3-Legged OAuth)할 수 있습니다. 콘솔 등록(1∼3단계)은 관리자 권한이 필요하므로 비관리자 참가자는 4∼5단계 호출 체험에 집중합니다.

#### 1) Agent Runtime 원클릭 배포 (`deploy.sh`) 및 Cloud Run A2A 대안

관리형 런타임(Agent Runtime) 배포에는 `deploy.sh`를 실행합니다.

```bash
export GEMINI_ENTERPRISE_APP_ID="projects/[YOUR_PROJECT_NUMBER]/locations/global/collections/default_collection/engines/[YOUR_APP_ID]"
chmod +x deploy.sh
./deploy.sh
```

<details>
<summary>Cloud Run A2A 배포 방식 참고 (`to_a2a` 및 `adk deploy cloud_run --a2a`)</summary>

자체 Cloud Run 서비스로 A2A 서버를 운영할 때는 아래처럼 래핑하거나 CLI로 배포합니다.

```python
from google.adk.a2a.utils.agent_to_a2a import to_a2a

# uvicorn 또는 Dockerfile 직접 서빙 시: <URL>/.well-known/agent-card.json
a2a_app = to_a2a(root_agent)
```

```bash
# CLI 배포 시 경로: <Cloud Run URL>/a2a/<agent_name>/.well-known/agent-card.json
adk deploy cloud_run \
  --service_name=nexttech-ops-agent \
  --project="$GOOGLE_CLOUD_PROJECT" \
  --region="$GOOGLE_CLOUD_REGION" \
  --a2a adk_custom_agents/
```

</details>

#### 2) 3단계 계층형 배포 검증 (3-Tier Inspection)

1. **Layer 1 (런타임 상태 확인)**:
   ```bash
   gcloud ai reasoning-engines list --region="${GOOGLE_CLOUD_REGION}" --format="table(name,displayName,createTime,state)"
   ```
2. **Layer 2 (A2A Agent Card 메타데이터 프로브)**:
   ```bash
   curl -s -H "Authorization: Bearer $(gcloud auth print-access-token)" \
     "https://${GOOGLE_CLOUD_REGION}-aiplatform.googleapis.com/reasoningEngines/v1/projects/${GOOGLE_CLOUD_PROJECT}/locations/${GOOGLE_CLOUD_REGION}/reasoningEngines/${REASONING_ENGINE_ID}/api/a2a/app/.well-known/agent-card.json" | jq .
   ```
3. **Layer 3 (관리자 콘솔 등록 확인)**: Cloud Console > Gemini Enterprise > **Agents** 목록에서 등록 상태를 확인합니다.

#### 3) Gemini Enterprise 관리자 콘솔 등록 및 호출 체험

1. Google Cloud 콘솔의 Gemini Enterprise 앱에서 **Agents > Add agent**를 클릭합니다.

   ![Agents 목록에서 Add agent 버튼 클릭](./img/customagent-001.webp)

2. 등록 유형에서 **Custom agent via Agent Runtime** 또는 **Custom agent via A2A**를 선택합니다.

   ![Custom agent 등록 유형 선택 화면](./img/customagent-002.webp)

3. 배포된 에이전트의 Agent Card JSON 정보를 입력하고 **Preview Agent Details**로 메타데이터를 확인합니다.

   ![Agent Card JSON 입력 및 미리보기 화면](./img/customagent-003.webp)

4. 등록이 끝나면 사용자 채팅 화면의 에이전트 목록에서 새 커스텀 에이전트를 선택해 프롬프트를 입력합니다.

   ![등록 완료된 커스텀 에이전트 호출 화면](./img/customagent-004.webp)

5. 에이전트가 외부 도구를 실행해 반환한 결과물을 채팅창에서 바로 확인합니다.

   ![커스텀 에이전트 응답 화면](./img/customagent-005.webp)

   ![커스텀 에이전트가 생성한 결과 화면](./img/customagent-006.webp)
