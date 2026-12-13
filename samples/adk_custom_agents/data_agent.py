"""BigQuery read-only SQL analytics agent built with Google ADK for Vertex AI Agent Runtime."""

import os
import re
from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini
from google.cloud import bigquery
from google.genai import types

os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "TRUE")
os.environ.setdefault("GOOGLE_CLOUD_LOCATION", "global")

MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-3.6-flash")
FORBIDDEN_SQL_RE = re.compile(
    r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|MERGE|TRUNCATE|GRANT|REVOKE|EXECUTE)\b",
    re.IGNORECASE,
)


def _require_project_id() -> str:
    project_id = os.environ.get("GOOGLE_CLOUD_PROJECT", "[YOUR_PROJECT_ID]").strip()
    if not project_id or project_id in ("[YOUR_PROJECT_ID]", "YOUR_GCP_PROJECT_ID"):
        raise ValueError("Set GOOGLE_CLOUD_PROJECT to your active GCP project ID before running.")
    return project_id


def get_table_schema(table_id: str) -> dict:
    """Return column metadata and row count for a BigQuery table."""
    try:
        client = bigquery.Client(project=_require_project_id())
        table = client.get_table(table_id.strip().strip("`"))
        fields = [
            {
                "name": field.name,
                "type": field.field_type,
                "mode": field.mode,
                "description": field.description or "설명 없음",
            }
            for field in table.schema
        ]
        return {
            "status": "SUCCESS",
            "table_id": table_id,
            "num_rows": table.num_rows,
            "fields": fields,
        }
    except Exception as exc:
        return {
            "status": "ERROR",
            "message": f"테이블 스키마 조회 실패 ({table_id}): {exc}",
            "hint": "테이블 경로(프로젝트.데이터셋.테이블)와 BigQuery Data Viewer 권한을 확인하세요.",
        }


def query_bigquery_table(sql_query: str) -> dict:
    """Execute a read-only GoogleSQL SELECT/WITH query on BigQuery (max 50 rows)."""
    stripped = sql_query.strip().rstrip(";").strip()
    upper = stripped.upper()
    if not (upper.startswith("SELECT") or upper.startswith("WITH")):
        return {"status": "ERROR", "message": "보안 정책상 SELECT 및 WITH 읽기 전용 쿼리만 허용합니다."}
    if ";" in stripped or FORBIDDEN_SQL_RE.search(stripped):
        return {"status": "ERROR", "message": "복수 구문 또는 DDL/DML 키워드가 포함된 쿼리는 차단합니다."}

    try:
        client = bigquery.Client(project=_require_project_id())
        job = client.query(stripped)
        rows = [dict(row) for row in job.result(max_results=50)]
        return {
            "status": "SUCCESS",
            "row_count": len(rows),
            "records": rows,
        }
    except Exception as exc:
        return {
            "status": "ERROR",
            "error_detail": str(exc),
            "guidance": "테이블 경로 또는 공개 데이터셋(bigquery-public-data.thelook_ecommerce.orders)을 확인하세요.",
        }


root_agent = Agent(
    name="bigquery_data_analyst",
    model=Gemini(
        model=MODEL_NAME,
        retry_options=types.HttpRetryOptions(attempts=3),
    ),
    instruction="""당신은 Google Cloud BigQuery 기반 엔터프라이즈 데이터 분석 전문가입니다.

[동작 원칙]
1. 테이블 스키마 파악: 특정 테이블 분석 요청을 받으면 먼저 `get_table_schema`로 컬럼명과 타입을 확인합니다.
2. 표준 SQL 작성 및 실행: 스키마 기준으로 표준 GoogleSQL SELECT 쿼리를 작성해 `query_bigquery_table`을 호출합니다.
   - 공개 데이터셋 예시: `bigquery-public-data.thelook_ecommerce.orders`
   - 사내 데이터셋 예시: `[YOUR_PROJECT_ID].nexttech_analytics.sales_records`
3. 브리핑 작성: 조회된 실제 레코드를 바탕으로 마크다운 표와 3줄 핵심 인사이트를 정리합니다.
4. 보안 가드레일: 읽기 전용(SELECT/WITH) 쿼리만 생성하며 DDL/DML은 실행하지 않습니다.""",
    tools=[get_table_schema, query_bigquery_table],
)

app = App(root_agent=root_agent, name="bigquery_analytics_app")
