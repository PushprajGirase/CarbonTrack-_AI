from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import declarative_base, relationship
import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    wallet_balance = Column(Float, default=0.0)
    role = Column(String, default="individual")  # individual, company, admin
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    activities = relationship("Activity", back_populates="user")
    listings = relationship("CreditListing", back_populates="seller")

class Activity(Base):
    __tablename__ = "activities"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    activity_type = Column(String)
    value = Column(Float)
    co2_saved_kg = Column(Float)
    credits_earned = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    is_verified = Column(Boolean, default=True)
    is_flagged = Column(Boolean, default=False)
    flag_reason = Column(String, nullable=True)
    review_status = Column(String, default="approved")  # approved, pending, rejected

    user = relationship("User", back_populates="activities")

class CreditListing(Base):
    __tablename__ = "marketplace"
    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("users.id"))
    seller_name = Column(String)
    amount = Column(Float)
    price_per_credit = Column(Float)
    is_active = Column(Boolean, default=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    seller = relationship("User", back_populates="listings")

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    buyer_id = Column(Integer, ForeignKey("users.id"))
    seller_id = Column(Integer, ForeignKey("users.id"))
    listing_id = Column(Integer, ForeignKey("marketplace.id"))
    amount = Column(Float)
    total_price = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
