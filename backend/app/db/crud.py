from sqlalchemy.orm import Session
from app.db import models, schemas
from app.core.security import get_password_hash
from datetime import datetime, timezone # <-- Make sure timezone is imported
from datetime import datetime, timezone

# --- User CRUD ---
# This section is correct and remains unchanged.
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        name=user.name,
        email=user.email,
        hashed_password=hashed_password,
        occupation=user.occupation
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- Work Session CRUD ---
# This section is updated with the new function for analytics.

def get_session_by_id_and_owner(db: Session, session_id: int, owner_id: int):
    """Fetches a single session by its ID, ensuring it belongs to the owner."""
    return db.query(models.WorkSession).filter(
        models.WorkSession.id == session_id,
        models.WorkSession.owner_id == owner_id
    ).first()

def get_active_and_upcoming_sessions_by_owner(db: Session, owner_id: int):
    """Fetches all sessions for a user that have not yet ended (for ActiveTimers page)."""
    now_utc = datetime.now(timezone.utc)
    return db.query(models.WorkSession).filter(
        models.WorkSession.owner_id == owner_id,
        models.WorkSession.end_time > now_utc
    ).order_by(models.WorkSession.start_time).all()

# NEW: This function is required for the Analytics Dashboard page.
def get_completed_sessions_today_by_owner(db: Session, owner_id: int):
    """Fetches all sessions for a user that ended today (for analytics)."""
    today_start_utc = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    now_utc = datetime.now(timezone.utc)
    
    # The new, simpler criteria:
    # 1. Belongs to the user.
    # 2. The session's end time is in the past.
    # 3. The session's end time was on or after the start of today.
    return db.query(models.WorkSession).filter(
        models.WorkSession.owner_id == owner_id,
        models.WorkSession.end_time <= now_utc,
        models.WorkSession.end_time >= today_start_utc
    ).all()

def create_work_session(db: Session, owner_id: int, session: schemas.SessionCreate):
    """Creates a new work session in the database."""
    db_session = models.WorkSession(
        **session.dict(),
        owner_id=owner_id
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

def update_session(db: Session, db_session: models.WorkSession, update_data: dict):
    """Updates an existing session with new data."""
    for key, value in update_data.items():
        setattr(db_session, key, value)
    db.commit()
    db.refresh(db_session)
    return db_session

def get_all_sessions_by_owner(db: Session, owner_id: int):
    """Fetches all sessions for a user, past and future."""
    return db.query(models.WorkSession).filter(
        models.WorkSession.owner_id == owner_id
    ).order_by(models.WorkSession.start_time.desc()).all()

def calculate_user_metrics(db: Session, user: models.User, new_mood_rating: int, time_of_day: int):
    """Calculates aggregate metrics for a user to be used as ML model input."""
    
    # 1. Get all previously completed sessions with feedback
    completed_sessions = db.query(models.WorkSession).filter(
        models.WorkSession.owner_id == user.id,
        models.WorkSession.prompt_feedback_rating != None
    ).all()

    # 2. Calculate aggregate metrics
    if completed_sessions:
        avg_feedback = sum(s.prompt_feedback_rating for s in completed_sessions) / len(completed_sessions)
        avg_task_length = sum(s.duration_minutes for s in completed_sessions) / len(completed_sessions)
        num_tasks_completed = len(completed_sessions)
    else:
        # Provide sensible defaults for a new user
        avg_feedback = 3.0 # Assume neutral feedback initially
        avg_task_length = 25.0 # Assume a 25-min task length
        num_tasks_completed = 0

    # For break_duration, since it's removed, we must use a default or estimate.
    # A good practice would be to ask the user this in a settings page. For now, we'll use a constant.
    break_duration = 10.0 # Assuming a standard 10-minute break

    return {
        "occupation": user.occupation,
        "mood_rating": new_mood_rating,
        "average_feedback": avg_feedback,
        "break_duration_minutes": break_duration,
        "number_of_tasks_completed": num_tasks_completed + 1, # Include the current task
        "time_of_the_day": time_of_day,
        "average_task_length_minutes": avg_task_length,
    }