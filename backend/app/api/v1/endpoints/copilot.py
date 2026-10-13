from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.ai.copilot import process_chat

router = APIRouter()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = None

@router.post("/")
def chat_with_copilot(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    history_dicts = [h.model_dump() for h in request.history] if request.history else None
    reply_text = process_chat(db, request.message, history_dicts)
    return {
        "reply": reply_text,
        "message": reply_text
    }
