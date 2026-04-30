"""
database.py — MongoDB Database Operations
Handles storing and retrieving lead analysis results and user authentication.
"""

import os
import hashlib
import secrets
from datetime import datetime
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
from dotenv import load_dotenv

load_dotenv()


def _get_client():
    """Get MongoDB client."""
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    try:
        client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        client.admin.command("ping")
        return client
    except ConnectionFailure:
        raise ConnectionError(
            "Could not connect to MongoDB. "
            "Make sure MongoDB is running and MONGODB_URI is correct in .env"
        )


def _get_collection():
    """Get leads collection."""
    client = _get_client()
    db = client["lead_intelligence"]
    return db["leads"]


def _get_users_collection():
    """Get users collection."""
    client = _get_client()
    db = client["lead_intelligence"]
    return db["users"]


# ─── Password Hashing ───

def _hash_password(password: str, salt: str = None) -> tuple:
    """Hash a password with a salt using SHA-256."""
    if salt is None:
        salt = secrets.token_hex(16)
    hashed = hashlib.sha256((salt + password).encode()).hexdigest()
    return hashed, salt


# ─── User Authentication ───

def register_user(username: str, password: str, full_name: str = "") -> dict:
    """
    Register a new user.
    
    Returns:
        dict with success status and message.
    """
    collection = _get_users_collection()

    # Check if username already exists
    existing = collection.find_one({"username": username.lower()})
    if existing:
        return {"success": False, "message": "Username already exists."}

    hashed_pw, salt = _hash_password(password)

    user_doc = {
        "username": username.lower(),
        "password_hash": hashed_pw,
        "salt": salt,
        "full_name": full_name,
        "tier": "free",
        "created_at": datetime.utcnow(),
        "last_login": None
    }

    collection.insert_one(user_doc)
    return {"success": True, "message": "Registration successful!"}

def get_user_tier(username: str) -> str:
    user = _get_users_collection().find_one({"username": username.lower()})
    return user.get("tier", "free") if user else "free"

def upgrade_user(username: str) -> bool:
    result = _get_users_collection().update_one(
        {"username": username.lower()},
        {"$set": {"tier": "premium"}}
    )
    return result.modified_count > 0


def authenticate_user(username: str, password: str) -> dict:
    """
    Authenticate a user.
    
    Returns:
        dict with success status, message, and user info if successful.
    """
    collection = _get_users_collection()

    user = collection.find_one({"username": username.lower()})
    if not user:
        return {"success": False, "message": "Invalid username or password."}

    hashed_pw, _ = _hash_password(password, user["salt"])
    if hashed_pw != user["password_hash"]:
        return {"success": False, "message": "Invalid username or password."}

    # Update last login
    collection.update_one(
        {"username": username.lower()},
        {"$set": {"last_login": datetime.utcnow()}}
    )

    return {
        "success": True,
        "message": "Login successful!",
        "user": {
            "username": user["username"],
            "full_name": user.get("full_name", ""),
            "tier": user.get("tier", "free"),
            "created_at": user["created_at"]
        }
    }


# ─── Lead Operations ───

def save_lead(company: str, analysis: dict, score: int, category: str, username: str = None) -> str:
    """
    Save a lead analysis result to MongoDB.
    """
    collection = _get_collection()

    document = {
        "company": company,
        "analysis": analysis,
        "score": score,
        "category": category,
        "analyzed_by": username,
        "timestamp": datetime.utcnow()
    }

    result = collection.insert_one(document)
    return str(result.inserted_id)


def get_all_leads(limit: int = 20, username: str = None) -> list:
    """
    Retrieve all leads, sorted by most recent first.
    Optionally filter by username.
    """
    collection = _get_collection()

    query = {}
    if username:
        query["analyzed_by"] = username

    leads = list(
        collection.find(query, {"_id": 0})
        .sort("timestamp", -1)
        .limit(limit)
    )
    return leads


def get_lead_by_company(company: str) -> dict:
    """
    Retrieve the most recent lead analysis for a specific company.
    """
    collection = _get_collection()

    lead = collection.find_one(
        {"company": {"$regex": company, "$options": "i"}},
        {"_id": 0},
        sort=[("timestamp", -1)]
    )
    return lead


def delete_leads_by_company(company: str, username: str = None) -> int:
    """Delete all previous lead analyses for a specific company (case-insensitive)."""
    collection = _get_collection()
    query = {"company": {"$regex": f"^{company}$", "$options": "i"}}
    if username:
        query["analyzed_by"] = username
    result = collection.delete_many(query)
    return result.deleted_count


def get_lead_count(username: str = None) -> int:
    """Get total number of leads in the database."""
    collection = _get_collection()
    query = {}
    if username:
        query["analyzed_by"] = username
    return collection.count_documents(query)

def get_user_analysis_count_today(username: str) -> int:
    collection = _get_collection()
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    return collection.count_documents({
        "analyzed_by": username,
        "timestamp": {"$gte": today}
    })

def get_analytics(username: str) -> dict:
    collection = _get_collection()
    leads = list(collection.find({"analyzed_by": username}))
    total_leads = len(leads)
    
    distribution = {"High Value Lead": 0, "Medium Lead": 0, "Low Lead": 0}
    scores = []
    
    for lead in leads:
        cat = lead.get("category", "Low Lead")
        if cat in distribution:
            distribution[cat] += 1
        scores.append({
            "company": lead.get("company"),
            "score": lead.get("score")
        })
        
    # Get top 10 by score
    scores = sorted(scores, key=lambda x: x["score"], reverse=True)[:10]
    
    return {
        "total_leads": total_leads,
        "category_distribution": distribution,
        "top_scores": scores
    }

def get_tracked_companies_collection():
    client = _get_client()
    return client["lead_intelligence"]["tracked_companies"]

def track_company(username: str, company: str) -> bool:
    coll = get_tracked_companies_collection()
    coll.update_one(
        {"username": username, "company": company},
        {"$set": {"tracked_at": datetime.utcnow()}},
        upsert=True
    )
    return True

def untrack_company(username: str, company: str) -> bool:
    coll = get_tracked_companies_collection()
    res = coll.delete_one({"username": username, "company": company})
    return res.deleted_count > 0

def get_tracked_companies(username: str) -> list:
    coll = get_tracked_companies_collection()
    return [doc["company"] for doc in coll.find({"username": username})]

def is_tracked(username: str, company: str) -> bool:
    coll = get_tracked_companies_collection()
    return coll.count_documents({"username": username, "company": company}) > 0


if __name__ == "__main__":
    try:
        count = get_lead_count()
        print(f"Total leads in database: {count}")
    except ConnectionError as e:
        print(f"Database error: {e}")
