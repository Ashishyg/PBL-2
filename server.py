"""
server.py — FastAPI Backend for AI Lead Intelligence System
Wraps existing Python modules into REST API endpoints with JWT authentication.
"""

import os
from datetime import datetime, timedelta
from typing import Optional

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from jose import JWTError, jwt
from dotenv import load_dotenv

from main import analyze_lead
from database import (
    register_user, authenticate_user,
    get_all_leads, get_lead_count,
    get_user_tier, upgrade_user, get_user_analysis_count_today,
    get_analytics, track_company, untrack_company, get_tracked_companies, is_tracked
)
from premium_features import discover_contacts, generate_outreach_email, generate_smart_recommendations

load_dotenv()

# ─── JWT Configuration ───
SECRET_KEY = os.getenv("JWT_SECRET", "lead-intel-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# ─── App Setup ───
app = FastAPI(title="AI Lead Intelligence API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# ─── Pydantic Models ───

class RegisterRequest(BaseModel):
    username: str
    password: str
    full_name: str = ""

class LoginRequest(BaseModel):
    username: str
    password: str

class AnalyzeRequest(BaseModel):
    company_name: str
    save_to_db: bool = True

class BulkAnalyzeRequest(BaseModel):
    companies: list[str]
    save_to_db: bool = True

class OutreachRequest(BaseModel):
    company_name: str
    analysis: dict

class TrackRequest(BaseModel):
    company_name: str

# ─── JWT Helpers ───

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Override token tier with latest tier from database to prevent stale token bugs
        latest_tier = get_user_tier(username)
        
        return {
            "username": username,
            "full_name": payload.get("full_name", username),
            "tier": latest_tier
        }
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# ─── Auth Endpoints ───

@app.post("/api/auth/register")
def register(req: RegisterRequest):
    try:
        result = register_user(req.username, req.password, req.full_name)
        if not result["success"]:
            raise HTTPException(status_code=400, detail=result["message"])
        return {"message": result["message"]}
    except ConnectionError as e:
        raise HTTPException(status_code=503, detail=str(e))

@app.post("/api/auth/login")
def login(req: LoginRequest):
    try:
        result = authenticate_user(req.username, req.password)
        if not result["success"]:
            raise HTTPException(status_code=401, detail=result["message"])

        token = create_access_token({
            "sub": result["user"]["username"],
            "full_name": result["user"].get("full_name", ""),
            "tier": result["user"].get("tier", "free")
        })

        return {
            "token": token,
            "user": result["user"]
        }
    except ConnectionError as e:
        raise HTTPException(status_code=503, detail=str(e))

@app.get("/api/user/profile")
def get_profile(user=Depends(get_current_user)):
    tier = get_user_tier(user["username"])
    return {"username": user["username"], "full_name": user["full_name"], "tier": tier}

@app.post("/api/user/upgrade")
def upgrade_to_premium(user=Depends(get_current_user)):
    success = upgrade_user(user["username"])
    if success:
        return {"message": "Upgraded to Premium successfully."}
    raise HTTPException(status_code=400, detail="Failed to upgrade user.")

# ─── Lead Endpoints (Base & Premium) ───

@app.post("/api/analyze")
def analyze(req: AnalyzeRequest, user=Depends(get_current_user)):
    if not req.company_name.strip():
        raise HTTPException(status_code=400, detail="Company name is required")

    tier = user.get("tier", "free")
    if tier == "free":
        count = get_user_analysis_count_today(user["username"])
        if count >= 3:
            raise HTTPException(status_code=403, detail="Free tier limit reached (3/day). Upgrade to Premium for unlimited analysis.")

    try:
        result = analyze_lead(
            company_name=req.company_name.strip(),
            save_to_db=req.save_to_db,
            username=user["username"]
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/api/analyze/bulk")
def analyze_bulk(req: BulkAnalyzeRequest, user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Bulk analysis is a Premium feature.")
    
    results = []
    for company in req.companies:
        if company.strip():
            try:
                res = analyze_lead(company_name=company.strip(), save_to_db=req.save_to_db, username=user["username"])
                results.append(res)
            except Exception as e:
                results.append({"company": company, "error": str(e)})
    return {"results": results}

@app.get("/api/leads")
def leads(limit: int = Query(default=20, le=100), user=Depends(get_current_user)):
    try:
        data = get_all_leads(limit=limit, username=user["username"])
        for lead in data:
            if isinstance(lead.get("timestamp"), datetime):
                lead["timestamp"] = lead["timestamp"].strftime("%Y-%m-%d %H:%M")
        return {"leads": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/leads/count")
def lead_count(user=Depends(get_current_user)):
    try:
        count = get_lead_count(username=user["username"])
        
        limit_data = None
        if user.get("tier") == "free":
            today_count = get_user_analysis_count_today(user["username"])
            limit_data = {"used": today_count, "total": 3}
            
        return {"count": count, "limit_data": limit_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── Premium Endpoints ───

@app.get("/api/premium/contacts")
def get_contacts(company: str = Query(...), user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Contact discovery is a Premium feature.")
    return discover_contacts(company)

@app.post("/api/premium/outreach")
def generate_outreach(req: OutreachRequest, user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Outreach generation is a Premium feature.")
    return generate_outreach_email(req.company_name, req.analysis)

@app.post("/api/premium/recommendations")
def get_recommendations(req: OutreachRequest, user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Smart recommendations is a Premium feature.")
    return generate_smart_recommendations(req.company_name, req.analysis)

@app.get("/api/analytics")
def get_dashboard_analytics(user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Analytics is a Premium feature.")
    return get_analytics(user["username"])

@app.post("/api/track")
def track(req: TrackRequest, user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Lead monitoring is a Premium feature.")
    track_company(user["username"], req.company_name)
    return {"message": f"Now tracking {req.company_name}"}

@app.delete("/api/track")
def untrack(company: str = Query(...), user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Lead monitoring is a Premium feature.")
    untrack_company(user["username"], company)
    return {"message": f"Stopped tracking {company}"}

@app.get("/api/track")
def get_tracked(user=Depends(get_current_user)):
    if user.get("tier") != "premium":
        raise HTTPException(status_code=403, detail="Lead monitoring is a Premium feature.")
    companies = get_tracked_companies(user["username"])
    return {"tracked_companies": companies}

# ─── Health Check ───

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "AI Lead Intelligence API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
