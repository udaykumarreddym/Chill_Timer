// --- CONSTANTS FOR ANALYSIS ---
const OVERWORK_THRESHOLD_MINUTES = 180; // 3 hours
const MINIMUM_BREAK_MINUTES = 5;

/**
 * Calculates the duration of a session in minutes.
 */
const getSessionDuration = (session) => {
  const start = new Date(session.startTime);
  const end = new Date(session.endTime);
  return (end - start) / (1000 * 60);
};

/**
 * Checks if a given date was today.
 */
const isToday = (someDate) => {
  const today = new Date();
  const d = new Date(someDate);
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

/**
 * The main analysis function.
 * Takes all sessions and returns a detailed report.
 */
export const analyzeWorkPatterns = (sessions) => {
  const completedToday = sessions.filter(
    (s) => s.status === "completed" && isToday(s.startTime)
  );

  if (completedToday.length === 0) {
    return {
      totalWorkTimeToday: 0,
      averageSessionLength: 0,
      sessionsCompletedToday: 0,
      isOverworking: false,
      totalRestTime: 0,
    };
  }

  // Sort sessions by start time to analyze gaps
  completedToday.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  let totalWorkTimeToday = 0;
  let totalRestTime = 0;

  // Calculate total work time
  completedToday.forEach((session) => {
    totalWorkTimeToday += getSessionDuration(session);
  });

  // Calculate rest time (gaps between sessions)
  for (let i = 1; i < completedToday.length; i++) {
    const prevSessionEnd = new Date(completedToday[i - 1].endTime);
    const currentSessionStart = new Date(completedToday[i].startTime);
    const restMinutes = (currentSessionStart - prevSessionEnd) / (1000 * 60);
    if (restMinutes > 0) {
      totalRestTime += restMinutes;
    }
  }

  // Detect Overwork Streaks
  // Simple definition: Total work time exceeds threshold
  const isOverworking = totalWorkTimeToday > OVERWORK_THRESHOLD_MINUTES;

  const averageSessionLength = totalWorkTimeToday / completedToday.length;

  return {
    totalWorkTimeToday: Math.round(totalWorkTimeToday),
    averageSessionLength: Math.round(averageSessionLength),
    sessionsCompletedToday: completedToday.length,
    isOverworking,
    totalRestTime: Math.round(totalRestTime),
  };
};
