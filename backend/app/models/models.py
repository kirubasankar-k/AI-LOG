from sqlalchemy import Column, Integer, String, Text, Date, Time, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.connection import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class HealthcareProfessional(Base):
    __tablename__ = "healthcareprofessionals"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    hospital = Column(String(150), nullable=False)
    specialization = Column(String(100), nullable=False, index=True)
    city = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    interactions = relationship("Interaction", back_populates="hcp", cascade="all, delete-orphan")

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("healthcareprofessionals.id", ondelete="CASCADE"), nullable=False)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=False)
    interaction_type = Column(String(50), nullable=False)  # e.g., Meeting, Email, Phone, Video, Seminar
    topics = Column(Text, nullable=False)                  # Commas or JSON list of topics discussed
    summary = Column(Text, nullable=True)                  # AI generated summary or user notes
    sentiment = Column(String(20), nullable=False)        # Positive, Neutral, Negative
    materials = Column(Text, nullable=True)                # Shared materials
    samples = Column(Text, nullable=True)                  # Distributed samples
    outcome = Column(Text, nullable=False)
    follow_up = Column(Text, nullable=True)                # Follow up actions
    voice_url = Column(String(255), nullable=True)         # Voice transcript path
    attachments = Column(String(255), nullable=True)       # Document attachments path
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    hcp = relationship("HealthcareProfessional", back_populates="interactions")
