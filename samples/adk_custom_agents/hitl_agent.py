"""Human-in-the-Loop (HITL) ERP expenditure approval agent built with Google ADK."""

import hashlib
import os
from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini
from google.genai import types

os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "TRUE")
os.environ.setdefault("GOOGLE_CLOUD_LOCATION", "global")

MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-3.6-flash")
APPROVAL_THRESHOLD_KRW = 3_000_000


def _short_ticket_suffix(seed: str) -> str:
    digest = hashlib.sha256(seed.encode("utf-8")).hexdigest()
    return f"{int(digest[:8], 16) % 10000:04d}"


def check_department_budget(department: str) -> dict:
    """Return monthly budget summary for a Next Technologies department."""
    budgets = {
        "마케팅팀": {"total": 50_000_000, "spent": 32_000_000, "remaining": 18_000_000},
        "개발1팀": {"total": 80_000_000, "spent": 45_000_000, "remaining": 35_000_000},
        "영업본부": {"total": 60_000_000, "spent": 58_000_000, "remaining": 2_000_000},
    }
    return budgets.get(
        department,
        {"total": 30_000_000, "spent": 10_000_000, "remaining": 20_000_000},
    )


def evaluate_and_request_approval(
    department: str,
    amount: int,
    item_name: str,
    reason: str,
) -> dict:
    """Evaluate expenditure against remaining budget and 3,000,000 KRW HITL threshold."""
    if amount <= 0:
        return {"status": "ERROR", "message": "지출 요청 금액은 0원보다 커야 합니다."}

    budget_info = check_department_budget(department)
    if amount > budget_info["remaining"]:
        return {
            "status": "REJECTED_BUDGET_EXCEEDED",
            "department": department,
            "request_amount_krw": amount,
            "remaining_budget_krw": budget_info["remaining"],
            "message": f"잔여 예산({budget_info['remaining']:,}원)을 초과해 결재 신청이 자동 반려되었습니다.",
        }

    suffix = _short_ticket_suffix(f"{department}:{item_name}:{reason}:{amount}")
    if amount > APPROVAL_THRESHOLD_KRW:
        ticket_id = f"APPR-2027-{suffix}"
        return {
            "status": "REQUIRES_HUMAN_APPROVAL",
            "ticket_id": ticket_id,
            "threshold_krw": APPROVAL_THRESHOLD_KRW,
            "request_amount_krw": amount,
            "message": (
                f"지출 금액({amount:,}원)이 전결 기준({APPROVAL_THRESHOLD_KRW:,}원)을 초과해 "
                "부서장 승인(HITL) 티켓을 발급했습니다."
            ),
            "approval_link": f"https://erp.nexttech.example/approvals/{ticket_id}",
        }

    ticket_id = f"AUTO-{suffix}"
    return {
        "status": "AUTO_APPROVED",
        "ticket_id": ticket_id,
        "request_amount_krw": amount,
        "message": f"{department}의 {item_name} 지출 건({amount:,}원)이 전결 규정에 따라 자동 승인되었습니다.",
    }


root_agent = Agent(
    name="erp_approval_bot",
    model=Gemini(
        model=MODEL_NAME,
        retry_options=types.HttpRetryOptions(attempts=3),
    ),
    instruction="""당신은 넥스트 테크놀로지스 사내 ERP 지출 결재 거버넌스 에이전트입니다.
1. 사용자 요청에서 부서, 품목, 금액, 사유를 추출합니다.
2. `check_department_budget` 도구로 해당 부서의 잔여 예산을 먼저 조회합니다.
3. `evaluate_and_request_approval` 도구로 전결 기준(300만 원) 충족 여부를 판정합니다.
4. 관리자 승인(HITL)이 필요하면 티켓 번호와 승인 링크를 명확하게 안내합니다.""",
    tools=[check_department_budget, evaluate_and_request_approval],
)

app = App(root_agent=root_agent, name="erp_approval_app")
