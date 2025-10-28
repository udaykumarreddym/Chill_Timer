from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship, column_property
import sqlalchemy

from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    occupation = Column(String, index=True)
    sessions = relationship("WorkSession", back_populates="owner")

class WorkSession(Base):
    __tablename__ = "work_sessions"

    id = Column(Integer, primary_key=True, index=True)
    task_name = Column(String, index=True, nullable=False)
    status = Column(String, default="upcoming", nullable=False)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)

    # This calculated property remains, as it's needed for analytics.
    duration_minutes = column_property(
        (sqlalchemy.func.julianday(end_time) - sqlalchemy.func.julianday(start_time)) * 24 * 60
    )
    
    # --- MODIFIED/NEW COLUMNS ---
    mood_rating = Column(Integer, nullable=True) # User rates their mood (1-5) after the task.
    cooldown_prompt = Column(String, nullable=True) # The ML-generated prompt is stored here.
    prompt_feedback_rating = Column(Integer, nullable=True) # User rates the prompt's helpfulness (1-5).
    # ----------------------------

    # Foreign key relationship
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="sessions")