# -*- coding: utf-8 -*-
# FinRecon AI
"""main.py – FinRecon AI FastAPI Application
==========================================
Autonomous AI Finance Controller backend.

Endpoints:
    GET  /health          - Liveness probe
    POST /generate-data   - Automatically generate synthetic CSV files
    POST /reconcile       - Run full reconciliation engine & save results
    GET  /summary         - Return cached reconciliation metrics & summary
    GET  /results         - Return complete reconciliation report
    GET  /exceptions      - Return only exceptions requiring review
    POST /ask             - Natural-language financial question answering
"""
import os
import json
import time
from typing import List
from pydantic import BaseModel, Field

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from auth import (
    MAX_CREDENTIAL_LENGTH,
    REMEMBERED_SESSION_SECONDS,
    SESSION_SECONDS,
    authenticate,
    clear_session_cookie,
    create_session_token,
    require_session,
    set_session_cookie,
    validate_request_origin,
)
from models import (
    ReconciliationResult,
    ExceptionRecord,
    MetricsResponse,
    ReconcileResponse,
    SummaryResponse,
    GenerateDataResponse,
    AskRequest,
    AskResponse,
)

load_dotenv(dotenv_path=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

# Initialize FastAPI app
app = FastAPI(
    title="FinRecon AI – Autonomous AI Finance Controller",
    description="Intelligent multi-source financial transaction reconciliation system.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=MAX_CREDENTIAL_LENGTH)
    password: str = Field(min_length=1, max_length=MAX_CREDENTIAL_LENGTH)
    remember_me: bool = False


DEFAULT_ALLOWED_ORIGINS = [
    "https://finrecon-ai-beryl.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


def _get_allowed_origins() -> List[str]:
    """Build normalized CORS allowlist from env vars plus production & local defaults."""
    raw_origins = os.getenv("ALLOWED_ORIGINS", "")
    frontend_url = os.getenv("FRONTEND_URL", "")
    origins: List[str] = []
    for item in [*(raw_origins.split(",") if raw_origins else []), frontend_url]:
        cleaned = item.strip().rstrip("/")
        if cleaned and cleaned not in origins:
            origins.append(cleaned)
    for default_origin in DEFAULT_ALLOWED_ORIGINS:
        if default_origin not in origins:
            origins.append(default_origin)
    return origins


# Enable CORS for production Vercel frontend and local Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)








BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RESULTS_DIR = os.path.join(BASE_DIR, "results")
RESULTS_JSON = os.path.join(RESULTS_DIR, "reconciliation_results.json")
EXCEPTIONS_JSON = os.path.join(RESULTS_DIR, "exceptions.json")


@app.on_event("startup")
def startup_event():
    """Ensure data files and initial reconciliation results exist on server boot."""
    try:
        from data_generator import generate_data
        from reconciliation import run_reconciliation
        if not os.path.exists(RESULTS_JSON):
            generate_data()
            run_reconciliation()
            print("[Startup] Initial synthetic data & reconciliation results ready.")
    except Exception as e:
        print(f"[Startup Warning] Could not pre-generate data: {e}")


@app.get("/", tags=["System"])
def root():
    """Root status endpoint for direct browser visits."""
    return {
        "status": "ok",
        "service": "FinRecon Backend",
        "docs": "/docs",
        "health": "/health",
        "summary": "/summary",
    }


@app.get("/health", tags=["System"])
def health_check():
    """Liveness health check endpoint."""
    return {"status": "ok", "message": "FinRecon AI backend is running"}


@app.post("/auth/login", tags=["Authentication"])
def login_endpoint(
    payload: LoginRequest, request: Request, response: Response
):
    """Validate configured credentials and issue an HttpOnly signed session cookie."""
    validate_request_origin(request)
    username, secret = authenticate(payload.username, payload.password)
    lifetime = REMEMBERED_SESSION_SECONDS if payload.remember_me else SESSION_SECONDS
    expires_at = int(time.time()) + lifetime
    token = create_session_token(username, expires_at, secret)
    set_session_cookie(response, token, payload.remember_me)
    response.headers["Cache-Control"] = "no-store"
    return {"username": username}


@app.get("/auth/me", tags=["Authentication"])
def current_user_endpoint(
    response: Response, username: str = Depends(require_session)
):
    """Return the identity associated with the active session cookie."""
    response.headers["Cache-Control"] = "no-store"
    return {"username": username}


@app.post("/auth/logout", tags=["Authentication"])
def logout_endpoint(request: Request, response: Response):
    """Expire the browser's session cookie."""
    validate_request_origin(request)
    clear_session_cookie(response)
    response.headers["Cache-Control"] = "no-store"
    return {"message": "Logged out."}


@app.post("/generate-data", response_model=GenerateDataResponse, tags=["Data Generation"])
def generate_data_endpoint(_: str = Depends(require_session)):
    """
    Automatically generate synthetic financial data:
    - internal_ledger.csv (~60 records)
    - bank_statement.csv (~58-62 records)
    - payment_gateway.csv (~55-60 records)
    """
    try:
        from data_generator import generate_data
        counts = generate_data()
        return GenerateDataResponse(
            message="Synthetic financial data generated successfully.",
            ledger_records=counts["ledger"],
            bank_records=counts["bank"],
            gateway_records=counts["gateway"],
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Data generation failed: {exc}")


@app.post("/reconcile", response_model=ReconcileResponse, tags=["Reconciliation"])
def reconcile_endpoint(_: str = Depends(require_session)):
    """
    Run multi-level reconciliation engine across Ledger, Bank, and Gateway.
    Saves results and exceptions to the results/ directory.
    """
    try:
        from reconciliation import run_reconciliation
        output = run_reconciliation()
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail=f"Financial data files not found ({exc}). Please invoke /generate-data first."
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Reconciliation process failed: {exc}")

    metrics_obj = MetricsResponse(**output["metrics"])
    return ReconcileResponse(
        message="Reconciliation batch processed successfully.",
        metrics=metrics_obj,
        summary=metrics_obj,
        results_saved_to=RESULTS_JSON,
        exceptions_saved_to=EXCEPTIONS_JSON,
    )


@app.get("/summary", response_model=SummaryResponse, tags=["Reconciliation"])
def get_summary_endpoint(_: str = Depends(require_session)):
    """Return cached reconciliation metrics and summary from reconciliation_results.json."""
    if not os.path.exists(RESULTS_JSON):
        raise HTTPException(
            status_code=404,
            detail="Reconciliation results not found. Please call /reconcile first."
        )
    try:
        from reconciliation import compute_metrics
        with open(RESULTS_JSON, "r", encoding="utf-8") as f:
            results = json.load(f)
        metrics_obj = MetricsResponse(**compute_metrics(results))
        return SummaryResponse(
            message="Cached reconciliation summary loaded.",
            metrics=metrics_obj,
            summary=metrics_obj,
            cached=True,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed computing summary: {exc}")


@app.get("/results", response_model=List[ReconciliationResult], tags=["Reconciliation"])
def get_results_endpoint(_: str = Depends(require_session)):
    """Return all reconciled transaction records with confidence scores and details."""
    if not os.path.exists(RESULTS_JSON):
        raise HTTPException(
            status_code=404,
            detail="Reconciliation results not found. Please call /reconcile first."
        )
    try:
        with open(RESULTS_JSON, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed reading results: {exc}")


@app.get("/exceptions", response_model=List[ExceptionRecord], tags=["Reconciliation"])
def get_exceptions_endpoint(_: str = Depends(require_session)):
    """
    Return unresolved transaction exceptions:
    - AMOUNT_MISMATCH
    - DATE_MISMATCH
    - MISSING_BANK_RECORD
    - DUPLICATE
    - UNRESOLVED
    """
    if not os.path.exists(EXCEPTIONS_JSON):
        raise HTTPException(
            status_code=404,
            detail="Exceptions record file not found. Please call /reconcile first."
        )
    try:
        with open(EXCEPTIONS_JSON, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed reading exceptions: {exc}")


@app.post("/ask", response_model=AskResponse, tags=["AI Analysis"])
def ask_endpoint(request: AskRequest, _: str = Depends(require_session)):
    """Ask natural-language questions to the Autonomous AI Finance Controller."""
    try:
        from ai_agent import ask_ai
        res = ask_ai(request.question)
        return AskResponse(**res)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"AI query failed: {exc}")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("APP_PORT", 8000))
    print(f"==================================================")
    print(f" Starting FinRecon AI on http://localhost:{port}")
    print(f" Swagger API Docs: http://localhost:{port}/docs")
    print(f"==================================================")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        reload_excludes=["venv/*", "venv/**", "data/*", "results/*", "__pycache__/*"],
    )
