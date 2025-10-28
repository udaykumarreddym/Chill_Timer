from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# --- User Schemas ---
# This section is correct and complete.
class UserBase(BaseModel):
    name: str
    email: EmailStr
    occupation: str

class UserCreate(UserBase):
    password: str = Field(
        ...,
        min_length=8,
        max_length=72
    )

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

# --- Token Schemas ---
# This section is correct and complete.
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- Work Session Schemas ---
# THIS SECTION HAS BEEN UPDATED TO MATCH THE NEW FEATURES.

# Schema for the data required to CREATE a new session (from LogForm.jsx)
class SessionSubmitMood(BaseModel):
    mood_rating: int = Field(..., ge=1, le=5) # Ensures rating is between 1 and 5

class CooldownPromptResponse(BaseModel):
    cooldown_prompt: str

class SessionSubmitPromptFeedback(BaseModel):
    prompt_feedback_rating: int = Field(..., ge=1, le=5)

# --- Work Session Schemas (Updated) ---
class SessionCreate(BaseModel):
    task_name: str
    start_time: datetime
    end_time: datetime

class Session(BaseModel):
    id: int
    task_name: str
    status: str
    start_time: datetime
    end_time: datetime
    duration_minutes: Optional[float] = None
    
    # Updated fields
    mood_rating: Optional[int] = None
    cooldown_prompt: Optional[str] = None
    prompt_feedback_rating: Optional[int] = None
    
    owner_id: int
    
    class Config:
        from_attributes = True

class AnalyticsReport(BaseModel):
    total_work_time_today: float
    sessions_completed_today: int
    average_session_length: float
    is_overworking: bool