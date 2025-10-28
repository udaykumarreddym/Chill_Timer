from app.db import models

LONG_WORK_SESSION_MINUTES = 240  # 4 hours
MINIMUM_BREAK_RATIO = 0.10  # 10% break time

def check_for_overwork(session: models.WorkSession) -> (bool, str):
    if not session.duration_minutes or not session.break_duration_minutes:
        return False, "Session not fully completed."

    actual_ratio = session.break_duration_minutes / session.duration_minutes
    if session.duration_minutes > LONG_WORK_SESSION_MINUTES and actual_ratio < MINIMUM_BREAK_RATIO:
        message = (
            f"Overwork detected: Worked for {session.duration_minutes:.0f} mins "
            f"with only {session.break_duration_minutes:.0f} mins of break. "
            f"Recommended break ratio is >{MINIMUM_BREAK_RATIO*100:.0f}%."
        )
        return True, message
    
    return False, "Work habits appear healthy for this session."