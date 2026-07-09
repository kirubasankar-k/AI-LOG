from pydantic import BaseModel, EmailStr, Field
from datetime import date, time, datetime
from typing import List, Optional

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Product Schemas
class ProductBase(BaseModel):
    name: str
    category: str
    description: str

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# HealthcareProfessional (HCP) Schemas
class HCPBase(BaseModel):
    name: str
    hospital: str
    specialization: str
    city: str
    phone: str

class HCPCreate(HCPBase):
    pass

class HCPResponse(HCPBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Interaction Schemas
class InteractionBase(BaseModel):
    hcp_id: int
    date: date
    time: time
    interaction_type: str
    topics: str
    summary: Optional[str] = None
    sentiment: str
    materials: Optional[str] = None
    samples: Optional[str] = None
    outcome: str
    follow_up: Optional[str] = None
    voice_url: Optional[str] = None
    attachments: Optional[str] = None

class InteractionCreate(InteractionBase):
    pass

class InteractionResponse(InteractionBase):
    id: int
    created_at: datetime
    hcp: Optional[HCPResponse] = None

    class Config:
        from_attributes = True

# AI Chat Schemas
class ChatRequest(BaseModel):
    message: str
    hcp_id: Optional[int] = None  # To provide context on the current doctor, if selected
    chat_history: Optional[List[dict]] = []

class ExtractedEntities(BaseModel):
    hcp_name: Optional[str] = Field(None, description="Extracted doctor name")
    date: Optional[str] = Field(None, description="Extracted meeting date, e.g. YYYY-MM-DD")
    interaction_type: Optional[str] = Field(None, description="Meeting type: Meeting, Phone, Email, Video, Seminar")
    topics: Optional[str] = Field(None, description="Topics/products discussed")
    sentiment: Optional[str] = Field(None, description="Positive, Neutral, or Negative")
    materials: Optional[str] = Field(None, description="Materials shared")
    samples: Optional[str] = Field(None, description="Samples distributed")
    outcome: Optional[str] = Field(None, description="Outcome of the discussion")
    follow_up: Optional[str] = Field(None, description="Follow-up tasks")
    summary: Optional[str] = Field(None, description="Generated professional CRM summary")

class ChatResponse(BaseModel):
    reply: str
    extracted_entities: Optional[ExtractedEntities] = None
    confidence_score: float = Field(0.0, description="Confidence score of AI extraction between 0 and 1")
    intent: str = Field("unknown", description="Detected user intent, e.g., log_interaction, search_hcp")

# Settings Schema
class SettingsSchema(BaseModel):
    theme: str
    notifications_enabled: bool
