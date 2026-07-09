import math
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from datetime import date

# Import models, connection, schemas, and services
from app.database.connection import engine, Base, get_db
from app.models.models import HealthcareProfessional, Interaction, Product, User
from app.schemas.schemas import (
    UserCreate, UserResponse, Token, HCPResponse, HCPCreate, 
    InteractionCreate, InteractionResponse, ProductResponse, 
    ChatRequest, ChatResponse, ExtractedEntities
)
from app.services.auth import get_current_user, get_password_hash, verify_password, create_access_token
from app.services.db_seeder import seed_database
from app.langgraph.graph import graph_app
from langchain_core.messages import HumanMessage, AIMessage

# Create all tables in the database
Base.metadata.create_all(bind=engine)

# Run database seeder on application startup
db = next(get_db())
try:
    seed_database(db)
finally:
    db.close()

app = FastAPI(
    title="Healthcare CRM API",
    description="Backend API for Healthcare Professionals (HCP) CRM with LangGraph Agent",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify front-end domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- AUTH ENPOINTS ---

@app.post("/api/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user_data.email).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password=hashed_password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/login", response_model=Token)
def login(user_data: UserCreate, db: Session = Depends(get_db)):
    # Note: UserCreate schema is reused here for convenience (email & password)
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

# --- HCP ENDPOINTS ---

@app.get("/api/hcp", response_model=List[HCPResponse])
def get_hcp_list(
    search: Optional[str] = None, 
    specialization: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(HealthcareProfessional)
    
    if search:
        query = query.filter(
            (HealthcareProfessional.name.ilike(f"%{search}%")) |
            (HealthcareProfessional.hospital.ilike(f"%{search}%")) |
            (HealthcareProfessional.city.ilike(f"%{search}%"))
        )
    if specialization:
        query = query.filter(HealthcareProfessional.specialization == specialization)
        
    return query.all()

@app.post("/api/hcp", response_model=HCPResponse, status_code=status.HTTP_201_CREATED)
def create_hcp(
    hcp_data: HCPCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_hcp = HealthcareProfessional(**hcp_data.dict())
    db.add(new_hcp)
    db.commit()
    db.refresh(new_hcp)
    return new_hcp

# --- INTERACTIONS ENDPOINTS ---

@app.post("/api/interactions", response_model=InteractionResponse, status_code=status.HTTP_201_CREATED)
def create_interaction(
    interaction_data: InteractionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify HCP exists
    hcp = db.query(HealthcareProfessional).filter(HealthcareProfessional.id == interaction_data.hcp_id).first()
    if not hcp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Healthcare Professional with ID {interaction_data.hcp_id} not found"
        )
        
    new_interaction = Interaction(**interaction_data.dict())
    db.add(new_interaction)
    db.commit()
    db.refresh(new_interaction)
    
    # Return interaction with HCP relation populated
    new_interaction.hcp = hcp
    return new_interaction

@app.get("/api/interactions")
def get_interactions(
    page: int = 1,
    limit: int = 10,
    hcp_id: Optional[int] = None,
    sentiment: Optional[str] = None,
    interaction_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Interaction)
    
    if hcp_id:
        query = query.filter(Interaction.hcp_id == hcp_id)
    if sentiment:
        query = query.filter(Interaction.sentiment.ilike(sentiment))
    if interaction_type:
        query = query.filter(Interaction.interaction_type.ilike(interaction_type))
        
    # Total count
    total = query.count()
    
    # Pagination
    offset = (page - 1) * limit
    items = query.order_by(desc(Interaction.date), desc(Interaction.time)).offset(offset).limit(limit).all()
    
    # Populate hcp relationship manually if needed
    for item in items:
        item.hcp = db.query(HealthcareProfessional).filter(HealthcareProfessional.id == item.hcp_id).first()
        
    total_pages = math.ceil(total / limit)
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages
    }

@app.get("/api/interaction/{id}", response_model=InteractionResponse)
def get_interaction(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    interaction = db.query(Interaction).filter(Interaction.id == id).first()
    if not interaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interaction not found"
        )
    interaction.hcp = db.query(HealthcareProfessional).filter(HealthcareProfessional.id == interaction.hcp_id).first()
    return interaction

@app.put("/api/interaction/{id}", response_model=InteractionResponse)
def update_interaction(
    id: int,
    updates: InteractionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    interaction = db.query(Interaction).filter(Interaction.id == id).first()
    if not interaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interaction not found"
        )
        
    for key, value in updates.dict().items():
        setattr(interaction, key, value)
        
    db.commit()
    db.refresh(interaction)
    interaction.hcp = db.query(HealthcareProfessional).filter(HealthcareProfessional.id == interaction.hcp_id).first()
    return interaction

@app.delete("/api/interaction/{id}")
def delete_interaction(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    interaction = db.query(Interaction).filter(Interaction.id == id).first()
    if not interaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interaction not found"
        )
    db.delete(interaction)
    db.commit()
    return {"message": "Interaction deleted successfully"}

# --- PRODUCTS ENDPOINTS ---

@app.get("/api/products", response_model=List[ProductResponse])
def get_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Product).all()

# --- AI AGENT ENDPOINTS ---

@app.post("/api/chat", response_model=ChatResponse)
def chat_with_agent(
    chat_request: ChatRequest,
    current_user: User = Depends(get_current_user)
):
    try:
        # Re-build langchain message history from chat_history
        message_history = []
        for msg in chat_request.chat_history:
            if msg.get("role") == "user":
                message_history.append(HumanMessage(content=msg.get("content")))
            else:
                message_history.append(AIMessage(content=msg.get("content")))
                
        # Append latest message
        message_history.append(HumanMessage(content=chat_request.message))
        
        # Invoke LangGraph application
        initial_state = {
            "messages": message_history,
            "extracted_entities": {},
            "confidence_score": 0.0,
            "intent": "general_chat",
            "selected_tool": None,
            "tool_output": None,
            "db_response": None,
            "hcp_id": chat_request.hcp_id
        }
        
        result_state = graph_app.invoke(initial_state)
        
        # Format response
        reply = ""
        if result_state.get("messages"):
            reply = result_state["messages"][-1].content
            
        extracted = ExtractedEntities(**result_state.get("extracted_entities", {}))
        
        return ChatResponse(
            reply=reply,
            extracted_entities=extracted if result_state.get("extracted_entities") else None,
            confidence_score=result_state.get("confidence_score", 0.0),
            intent=result_state.get("intent", "general_chat")
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LangGraph execution error: {str(e)}"
        )

@app.post("/api/voice")
def transcribe_voice(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    # Simulated Voice Transcriber. In a real environment, we'd call Groq Whisper API.
    # To demonstrate this dynamically, we will return a simulated transcript based on typical dictations.
    filename = file.filename.lower()
    
    # Dynamic mock transcripts based on file descriptions
    mock_transcript = "I met Dr. John Watson today at St. Jude Hospital. We discussed Lipitor. He liked the efficacy data we shared. He requested pricing details. I need to follow up in two weeks."
    
    return {
        "filename": file.filename,
        "transcript": mock_transcript,
        "message": "Voice file uploaded and transcribed successfully (simulated)."
    }
