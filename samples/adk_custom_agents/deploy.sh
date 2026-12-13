#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${GOOGLE_CLOUD_PROJECT:-[YOUR_PROJECT_ID]}"
REGION="${GOOGLE_CLOUD_REGION:-${REGION:-us-central1}}"
GE_APP_ID="${GEMINI_ENTERPRISE_APP_ID:-${GE_APP_ID:-projects/[YOUR_PROJECT_NUMBER]/locations/global/collections/default_collection/engines/[YOUR_APP_ID]}}"
SERVICE_NAME="${SERVICE_NAME:-nexttech-custom-agent}"

if [[ "${PROJECT_ID}" == "[YOUR_PROJECT_ID]" || "${PROJECT_ID}" == "YOUR_GCP_PROJECT_ID" ]]; then
  echo "Error: set GOOGLE_CLOUD_PROJECT before deploying." >&2
  echo "Example: export GOOGLE_CLOUD_PROJECT=\"my-gcp-project\"" >&2
  exit 1
fi

if [[ "${GE_APP_ID}" == *"[YOUR_"* || "${GE_APP_ID}" == *"YOUR_"* ]]; then
  echo "Error: set GEMINI_ENTERPRISE_APP_ID (or GE_APP_ID) before publishing." >&2
  exit 1
fi

echo "1. Configuring GCP project=${PROJECT_ID}, region=${REGION}"
gcloud config set project "${PROJECT_ID}" --quiet
export GOOGLE_CLOUD_PROJECT="${PROJECT_ID}"
export GOOGLE_CLOUD_LOCATION="global"
export GOOGLE_GENAI_USE_VERTEXAI="TRUE"

echo "2. Deploying ADK agent to Agent Runtime (${SERVICE_NAME})"
agents-cli deploy \
  --project="${PROJECT_ID}" \
  --region="${REGION}" \
  --deployment-target=agent_runtime \
  --service-name="${SERVICE_NAME}" \
  --no-confirm-project

echo "3. Publishing custom agent to Gemini Enterprise (${GE_APP_ID})"
agents-cli publish gemini-enterprise \
  --gemini-enterprise-app-id="${GE_APP_ID}" \
  --display-name="NextTech Custom Agent" \
  --description="BigQuery 분석, HITL ERP 결재, Multi-Agent 협업 커스텀 에이전트" \
  --tool-description="BigQuery 데이터 분석, ERP 지출 결재 승인, CAGR 성장률 계산" \
  --registration-type=adk

echo "Done: verify in Cloud Console > Gemini Enterprise > Agents."
