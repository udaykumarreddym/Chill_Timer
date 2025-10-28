from typing import List
from app.db import models

def generate_analytics_report(sessions: List[models.WorkSession]) -> dict:
    """
    Analyzes a list of work sessions and returns a productivity report.
    """
    if not sessions:
        return {
            "total_work_time_today": 0,
            "sessions_completed_today": 0,
            "average_session_length": 0,
            "is_overworking": False,
        }

    # 'duration_minutes' is a calculated property, so we can rely on it.
    total_minutes = sum(s.duration_minutes for s in sessions)
    sessions_completed = len(sessions)
    average_length = total_minutes / sessions_completed if sessions_completed > 0 else 0
    
    # Since 'overwork_flag' is removed, we will set this to False for now.
    # In the future, this could be calculated based on mood ratings or performance scores.
    is_overworking = False 

    return {
        "total_work_time_today": round(total_minutes, 1),
        "sessions_completed_today": sessions_completed,
        "average_session_length": round(average_length, 1),
        "is_overworking": is_overworking,
    }