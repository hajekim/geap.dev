# Track 2+ Custom Agent Sample Kit (Google ADK & Agent Runtime)

Google ADK와 Gemini Enterprise Agent Platform(Vertex AI Agent Runtime)을 연결하는 실전 커스텀 에이전트 3종과 배포 스크립트 패키지입니다.

## 1. 엔터프라이즈 백엔드 연동 원리

- `GOOGLE_GENAI_USE_VERTEXAI="TRUE"`와 Google Cloud ADC(`gcloud auth application-default login`) 인증으로 `aiplatform.googleapis.com`을 호출합니다.
- 고객 입력 데이터 비학습, VPC Service Controls(VPC-SC), IAM 기반 권한 통제가 기본 적용됩니다.

## 2. 패키지 구성 파일

- `data_agent.py`: BigQuery 스키마 조회 및 읽기 전용 SQL 분석 에이전트
- `hitl_agent.py`: 부서 잔여 예산 확인 및 전결 기준(300만 원) 초과 시 HITL 결재 티켓 발급 에이전트
- `multi_agent.py`: 시장 조사·재무 CAGR 서브 에이전트를 총괄 디렉터가 조율하는 멀티 에이전트 파이프라인
- `deploy.sh`: `agents-cli` 기반 Agent Runtime 배포 및 Gemini Enterprise 등록 스크립트
- `pyproject.toml` / `requirements.txt`: Python 의존성 정의 파일

## 3. 사전 준비 및 환경 변수

```bash
gcloud auth login
gcloud auth application-default login
gcloud services enable aiplatform.googleapis.com discoveryengine.googleapis.com bigquery.googleapis.com
pip install -r requirements.txt

export GOOGLE_CLOUD_PROJECT="[YOUR_PROJECT_ID]"
export GOOGLE_CLOUD_REGION="us-central1"
export GOOGLE_GENAI_USE_VERTEXAI="TRUE"
export GOOGLE_CLOUD_LOCATION="global"
export GEMINI_ENTERPRISE_APP_ID="projects/[YOUR_PROJECT_NUMBER]/locations/global/collections/default_collection/engines/[YOUR_APP_ID]"
```

## 4. 로컬 검증 및 배포

```bash
# 로컬 ADK 웹 개발 UI로 에이전트 테스트
adk web .

# 클라우드 Agent Runtime 배포 및 Gemini Enterprise 등록
chmod +x deploy.sh
./deploy.sh
```
