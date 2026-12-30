import { loadData } from "./storage.js";

const DEFAULT_GOALS = {
  tasks: 5,
  studyMinutes: 120
};

export function getDailyProgress(data = loadData()) {
  const today = new Date().toISOString().slice(0, 10);

  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const completedTasks = tasks.filter(task =>
    task.completed === true || task.status === "completed"
  );

  const todayTasks = tasks.filter(task =>
    String(task.date || task.dueDate || "").slice(0, 10) === today
  );

  const sessions = Array.isArray(data.timerHistory)
    ? data.timerHistory
    : [];

  const todaySessions = sessions.filter(session =>
    String(session.date || "").slice(0, 10) === today
  );

  const studyMinutes = todaySessions.reduce((sum, session) => {
    return sum + Math.max(0, Number(session.minutes) || 0);
  }, 0);

  return {
    today,
    totalTasks: todayTasks.length,
    completedTasks: todayTasks.filter(task =>
      task.completed === true || task.status === "completed"
    ).length,
    studyMinutes,
    goals: { ...DEFAULT_GOALS },
    taskProgress: Math.min(
      100,
      Math.round(
        todayTasks.length
          ? todayTasks.filter(task =>
              task.completed === true || task.status === "completed"
            ).length / todayTasks.length * 100
          : 0
      )
    ),
    studyProgress: Math.min(
      100,
      Math.round(studyMinutes / DEFAULT_GOALS.studyMinutes * 100)
    )
  };
}
