import os
import hashlib
import datetime
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, func
from sqlalchemy.orm import Session, sessionmaker
from ai_engine import AICarbonEngine
from models import Base, User, Activity, CreditListing, Transaction

# ── App ──────────────────────────────────────────────────────────────
app = FastAPI(title="CarbonTrack AI API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Database ─────────────────────────────────────────────────────────
DB_PATH = "./carbon_credit.db"
SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_PATH}"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Remove old DB on startup so schema is always fresh (demo app)
if os.path.exists(DB_PATH):
    os.remove(DB_PATH)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def _hash(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

# ── Pydantic Schemas ─────────────────────────────────────────────────
class RegisterReq(BaseModel):
    username: str
    email: str
    password: str
    role: str = "individual"

class LoginReq(BaseModel):
    username: str
    password: str

class LogActivityReq(BaseModel):
    username: str
    activity_type: str
    value: float

class SellReq(BaseModel):
    username: str
    amount: float
    price: float

class BuyReq(BaseModel):
    listing_id: int
    buyer_username: str

class ReviewReq(BaseModel):
    activity_id: int
    action: str  # "approve" | "reject"

# ── Seed Demo Data ───────────────────────────────────────────────────
def seed_demo_data():
    db = SessionLocal()
    if db.query(User).count() > 0:
        db.close()
        return

    # Users
    demo_user = User(username="alex", email="alex@example.com", password_hash=_hash("password"), wallet_balance=1.25, role="individual")
    company_user = User(username="ecocorp", email="contact@ecocorp.com", password_hash=_hash("password"), wallet_balance=5.0, role="company")
    admin_user = User(username="admin", email="admin@carbonai.com", password_hash=_hash("admin"), wallet_balance=0.0, role="admin")
    db.add_all([demo_user, company_user, admin_user])
    db.commit()
    db.refresh(demo_user)
    db.refresh(company_user)
    db.refresh(admin_user)

    # Activities for alex
    activities_data = [
        ("cycling", 15, 3.15, 0.00315, False, None, "approved"),
        ("solar_energy", 10, 5.0, 0.005, False, None, "approved"),
        ("waste_recycling", 5, 2.5, 0.0025, False, None, "approved"),
        ("walking", 8, 2.0, 0.002, False, None, "approved"),
        ("electricity_saved", 20, 18.4, 0.0184, False, None, "approved"),
        ("cycling", 450, 94.5, 0.0945, True, "Value exceeds daily threshold (200 km)", "pending"),
    ]
    for atype, val, co2, credits, flagged, reason, status in activities_data:
        db.add(Activity(
            user_id=demo_user.id, activity_type=atype, value=val,
            co2_saved_kg=co2, credits_earned=credits,
            is_flagged=flagged, flag_reason=reason, review_status=status,
            timestamp=datetime.datetime.utcnow() - datetime.timedelta(hours=len(activities_data))
        ))

    # Activity for another user (flagged)
    db.add(Activity(
        user_id=company_user.id, activity_type="solar_energy", value=5000,
        co2_saved_kg=2500.0, credits_earned=2.5,
        is_flagged=True, flag_reason="Unrealistic surge detected (5000 kWh)", review_status="pending",
        timestamp=datetime.datetime.utcnow() - datetime.timedelta(hours=2)
    ))

    # Marketplace Listings
    db.add_all([
        CreditListing(seller_id=company_user.id, seller_name="EcoCorp", amount=300, price_per_credit=22.90),
        CreditListing(seller_id=demo_user.id, seller_name="GreenLife Solutions", amount=150, price_per_credit=24.50),
        CreditListing(seller_id=company_user.id, seller_name="Renewable Dynamics", amount=50, price_per_credit=26.00),
    ])

    # Transactions (company bought from individual)
    db.add(Transaction(
        buyer_id=company_user.id, seller_id=demo_user.id, listing_id=1,
        amount=10, total_price=245.0,
        timestamp=datetime.datetime.utcnow() - datetime.timedelta(days=2)
    ))

    db.commit()
    db.close()

seed_demo_data()

# ══════════════════════════════════════════════════════════════════════
# ROUTES
# ══════════════════════════════════════════════════════════════════════

@app.get("/")
def root():
    return {"message": "CarbonTrack AI API — online"}

# ── Auth ─────────────────────────────────────────────────────────────
@app.post("/auth/register")
def register(req: RegisterReq, db: Session = Depends(get_db)):
    if db.query(User).filter(User.username == req.username).first():
        raise HTTPException(400, "Username already exists")
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(400, "Email already exists")
    user = User(
        username=req.username, email=req.email,
        password_hash=_hash(req.password), role=req.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {
        "status": "success",
        "user": {"id": user.id, "username": user.username, "email": user.email, "role": user.role, "wallet_balance": user.wallet_balance}
    }

@app.post("/auth/login")
def login(req: LoginReq, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user or user.password_hash != _hash(req.password):
        raise HTTPException(401, "Invalid username or password")
    return {
        "status": "success",
        "user": {"id": user.id, "username": user.username, "email": user.email, "role": user.role, "wallet_balance": user.wallet_balance}
    }

# ── Dashboard ────────────────────────────────────────────────────────
@app.get("/dashboard/{username}")
def get_dashboard(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(404, "User not found")

    activities = db.query(Activity).filter(Activity.user_id == user.id).order_by(Activity.timestamp.desc()).all()
    total_co2 = sum(a.co2_saved_kg for a in activities if a.review_status == "approved")
    total_credits = sum(a.credits_earned for a in activities if a.review_status == "approved")

    return {
        "username": user.username,
        "wallet_balance": round(user.wallet_balance, 6),
        "total_co2_saved_kg": round(total_co2, 2),
        "total_credits": round(total_credits, 6),
        "recent_activities": [
            {
                "id": a.id, "activity_type": a.activity_type, "value": a.value,
                "co2_saved_kg": a.co2_saved_kg, "credits_earned": a.credits_earned,
                "timestamp": a.timestamp.isoformat(), "is_verified": a.is_verified,
                "is_flagged": a.is_flagged, "review_status": a.review_status
            }
            for a in activities[:10]
        ]
    }

# ── Activities ───────────────────────────────────────────────────────
@app.post("/activities/log")
def log_activity(req: LogActivityReq, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user:
        raise HTTPException(404, "User not found")

    impact = AICarbonEngine.calculate_co2_reduction(req.activity_type, req.value)
    if "error" in impact:
        raise HTTPException(400, impact["error"])

    is_flagged = impact.get("is_suspicious", False)
    flag_reason = None
    review_status = "approved"
    if is_flagged:
        flag_reason = f"Value exceeds threshold for {req.activity_type} ({req.value})"
        review_status = "pending"

    activity = Activity(
        user_id=user.id, activity_type=req.activity_type, value=req.value,
        co2_saved_kg=impact["co2_saved_kg"], credits_earned=impact["credits_earned"],
        is_flagged=is_flagged, flag_reason=flag_reason, review_status=review_status
    )
    db.add(activity)

    if not is_flagged:
        user.wallet_balance += impact["credits_earned"]

    db.commit()
    db.refresh(activity)

    return {
        "status": "success",
        "activity": {
            "id": activity.id, "activity_type": activity.activity_type,
            "value": activity.value, "co2_saved_kg": activity.co2_saved_kg,
            "credits_earned": activity.credits_earned, "is_flagged": activity.is_flagged,
            "review_status": activity.review_status
        },
        "impact": impact,
        "new_balance": round(user.wallet_balance, 6)
    }

# ── Marketplace ──────────────────────────────────────────────────────
@app.get("/marketplace/listings")
def list_credits(db: Session = Depends(get_db)):
    listings = db.query(CreditListing).filter(CreditListing.is_active == True).order_by(CreditListing.timestamp.desc()).all()
    return [
        {
            "id": l.id, "seller_name": l.seller_name, "amount": l.amount,
            "price_per_credit": l.price_per_credit, "is_active": l.is_active,
            "timestamp": l.timestamp.isoformat()
        }
        for l in listings
    ]

@app.post("/marketplace/sell")
def sell_credits(req: SellReq, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user:
        raise HTTPException(404, "User not found")
    if user.wallet_balance < req.amount:
        raise HTTPException(400, f"Insufficient credits. You have {round(user.wallet_balance, 6)} credits.")

    user.wallet_balance -= req.amount
    listing = CreditListing(
        seller_id=user.id, seller_name=user.username,
        amount=req.amount, price_per_credit=req.price
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return {
        "status": "success",
        "listing": {"id": listing.id, "amount": listing.amount, "price_per_credit": listing.price_per_credit},
        "new_balance": round(user.wallet_balance, 6)
    }

@app.post("/marketplace/buy")
def buy_credits(req: BuyReq, db: Session = Depends(get_db)):
    buyer = db.query(User).filter(User.username == req.buyer_username).first()
    if not buyer:
        raise HTTPException(404, "Buyer not found")

    listing = db.query(CreditListing).filter(CreditListing.id == req.listing_id, CreditListing.is_active == True).first()
    if not listing:
        raise HTTPException(404, "Listing not found or already sold")

    total_price = listing.amount * listing.price_per_credit
    buyer.wallet_balance += listing.amount
    listing.is_active = False

    tx = Transaction(
        buyer_id=buyer.id, seller_id=listing.seller_id, listing_id=listing.id,
        amount=listing.amount, total_price=total_price
    )
    db.add(tx)
    db.commit()
    return {
        "status": "success",
        "transaction": {"amount": listing.amount, "total_price": round(total_price, 2)},
        "new_balance": round(buyer.wallet_balance, 6)
    }

# ── Admin ────────────────────────────────────────────────────────────
@app.get("/admin/stats")
def admin_stats(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_co2 = db.query(func.sum(Activity.co2_saved_kg)).filter(Activity.review_status == "approved").scalar() or 0
    total_credits = db.query(func.sum(Activity.credits_earned)).filter(Activity.review_status == "approved").scalar() or 0
    total_listings = db.query(CreditListing).filter(CreditListing.is_active == True).count()
    total_transactions = db.query(Transaction).count()
    flagged_count = db.query(Activity).filter(Activity.is_flagged == True, Activity.review_status == "pending").count()
    return {
        "total_users": total_users,
        "total_co2_saved": round(total_co2, 2),
        "total_credits_issued": round(total_credits, 6),
        "total_listings": total_listings,
        "total_transactions": total_transactions,
        "flagged_count": flagged_count
    }

@app.get("/admin/flagged")
def admin_flagged(db: Session = Depends(get_db)):
    flagged = db.query(Activity).filter(Activity.is_flagged == True).order_by(Activity.timestamp.desc()).all()
    result = []
    for a in flagged:
        user = db.query(User).filter(User.id == a.user_id).first()
        result.append({
            "id": a.id, "username": user.username if user else "Unknown",
            "activity_type": a.activity_type, "value": a.value,
            "co2_saved_kg": a.co2_saved_kg, "credits_earned": a.credits_earned,
            "flag_reason": a.flag_reason, "review_status": a.review_status,
            "timestamp": a.timestamp.isoformat()
        })
    return result

@app.post("/admin/review")
def admin_review(req: ReviewReq, db: Session = Depends(get_db)):
    activity = db.query(Activity).filter(Activity.id == req.activity_id).first()
    if not activity:
        raise HTTPException(404, "Activity not found")

    if req.action == "approve":
        activity.review_status = "approved"
        user = db.query(User).filter(User.id == activity.user_id).first()
        if user:
            user.wallet_balance += activity.credits_earned
    elif req.action == "reject":
        activity.review_status = "rejected"
    else:
        raise HTTPException(400, "Action must be 'approve' or 'reject'")

    db.commit()
    return {"status": "success", "review_status": activity.review_status}

# ── Company ──────────────────────────────────────────────────────────
@app.get("/company/{username}/stats")
def company_stats(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(404, "User not found")

    purchases = db.query(Transaction).filter(Transaction.buyer_id == user.id).order_by(Transaction.timestamp.desc()).all()
    total_offset = sum(t.amount for t in purchases)
    total_spent = sum(t.total_price for t in purchases)

    purchase_list = []
    for t in purchases:
        seller = db.query(User).filter(User.id == t.seller_id).first()
        purchase_list.append({
            "id": t.id, "seller": seller.username if seller else "Unknown",
            "amount": t.amount, "total_price": round(t.total_price, 2),
            "timestamp": t.timestamp.isoformat()
        })

    return {
        "username": user.username,
        "wallet_balance": round(user.wallet_balance, 6),
        "total_offset": round(total_offset, 2),
        "total_spent": round(total_spent, 2),
        "credits_held": round(user.wallet_balance, 6),
        "recent_purchases": purchase_list
    }
