from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone # <-- Added timezone for consistency
from typing import List

from app.db import crud, models, schemas
from app.core.database import get_db
from app.core.security import get_current_user
from .services import performance_service
from .services import analytics # Use the new service

router = APIRouter(
    prefix="/work-sessions",
    tags=["Work Sessions"],
    dependencies=[Depends(get_current_user)]
)

# Endpoint for ActiveTimers page
@router.get("/", response_model=List[schemas.Session])
def get_sessions(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return crud.get_active_and_upcoming_sessions_by_owner(db=db, owner_id=current_user.id)

# Endpoint for SessionHistory and Feedback pages
@router.get("/all", response_model=List[schemas.Session])
def get_all_user_sessions(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return crud.get_all_sessions_by_owner(db=db, owner_id=current_user.id)

@router.get("/analytics", response_model=schemas.AnalyticsReport)
def get_analytics_report(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generates and returns a productivity analytics report for the
    current user based on sessions completed today.
    """
    # 1. Fetch the raw data using the CRUD function
    sessions_today = crud.get_completed_sessions_today_by_owner(db=db, owner_id=current_user.id)
    
    # 2. Process the data using the analytics service
    report = analytics.generate_analytics_report(sessions=sessions_today)
    
    # 3. Return the generated report
    return report

# Endpoint for LogForm component
@router.post("/", response_model=schemas.Session, status_code=status.HTTP_201_CREATED)
def create_session(
    session_data: schemas.SessionCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if session_data.end_time <= session_data.start_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End time must be after start time."
        )
    return crud.create_work_session(db=db, owner_id=current_user.id, session=session_data)

# Endpoint for submitting mood and getting a prompt
@router.put("/{session_id}/mood", response_model=schemas.CooldownPromptResponse)
def submit_mood_and_get_prompt(
    session_id: int,
    mood_data: schemas.SessionSubmitMood,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_session = crud.get_session_by_id_and_owner(db, session_id=session_id, owner_id=current_user.id)
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    if db_session.mood_rating is not None:
        raise HTTPException(status_code=400, detail="Mood has already been rated for this session.")

    crud.update_session(db, db_session=db_session, update_data={"mood_rating": mood_data.mood_rating})
    metrics = crud.calculate_user_metrics(
        db, user=current_user, 
        new_mood_rating=mood_data.mood_rating,
        time_of_day=db_session.end_time.hour
    )
    score = performance_service.predict_performance_score(metrics)
    prompt = performance_service.generate_prompt(score)
    crud.update_session(db, db_session=db_session, update_data={"cooldown_prompt": prompt})
    return schemas.CooldownPromptResponse(cooldown_prompt=prompt)

# Endpoint for submitting feedback on the prompt
@router.put("/{session_id}/prompt-feedback", status_code=status.HTTP_204_NO_CONTENT)
def submit_prompt_feedback(
    session_id: int,
    feedback_data: schemas.SessionSubmitPromptFeedback,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_session = crud.get_session_by_id_and_owner(db, session_id=session_id, owner_id=current_user.id)
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    update_data = {"prompt_feedback_rating": feedback_data.prompt_feedback_rating}
    crud.update_session(db, db_session=db_session, update_data=update_data)
    return