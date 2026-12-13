"""Multi-agent orchestration pipeline (Market Researcher + Financial Analyst -> Strategy Director)."""

import os
from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini
from google.genai import types

os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "TRUE")
os.environ.setdefault("GOOGLE_CLOUD_LOCATION", "global")

MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-3.6-flash")


def calculate_cagr(start_val: float, end_val: float, years: int) -> float:
    """Compute Compound Annual Growth Rate (%) rounded to two decimal places."""
    if start_val <= 0 or end_val <= 0 or years <= 0:
        return 0.0
    cagr = ((end_val / start_val) ** (1.0 / years) - 1.0) * 100.0
    return round(cagr, 2)


researcher = Agent(
    name="market_researcher",
    model=Gemini(model=MODEL_NAME),
    instruction="""당신은 글로벌 AIoT·클라우드 시장 조사 전문 애널리스트입니다.
산업별 도입 동향, 경쟁 구도, 기회 요인을 구조화해 요약합니다.""",
    description="글로벌 시장 및 기술 트렌드 조사를 전담하는 서브 에이전트",
)

financial_analyst = Agent(
    name="financial_analyst",
    model=Gemini(model=MODEL_NAME),
    instruction="""당신은 기업 재무 및 신사업 타당성 분석 전문가입니다.
시장 규모 데이터와 `calculate_cagr` 도구를 사용해 연평균 성장률(CAGR)과 핵심 재무 지표를 계산합니다.""",
    tools=[calculate_cagr],
    description="재무 지표와 CAGR 계산을 전담하는 서브 에이전트",
)

strategy_director = Agent(
    name="strategy_director",
    model=Gemini(
        model=MODEL_NAME,
        retry_options=types.HttpRetryOptions(attempts=3),
    ),
    instruction="""당신은 넥스트 테크놀로지스 신사업 전략 기획 총괄 디렉터입니다.
신사업 전략 보고서 요청을 받으면 아래 순서로 협업합니다.
1. `market_researcher` 서브 에이전트로 시장 기회와 경쟁 구도를 정리합니다.
2. `financial_analyst` 서브 에이전트로 성장률(CAGR)과 핵심 수치를 계산합니다.
3. 두 결과를 종합해 경영진 보고용 1페이지 전략 브리핑 표와 실행 로드맵을 작성합니다.""",
    sub_agents=[researcher, financial_analyst],
)

app = App(root_agent=strategy_director, name="strategy_orchestrator_app")
