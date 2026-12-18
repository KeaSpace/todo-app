import { useEffect, useRef } from "react";
import type { Todo, NotificationAction, NotificationState } from "./Type/Type";

const REMINDER_WINDOW_MS = 24 * 60 * 60 * 1000;   // 24h
const TICK_MS = 5 * 1000;                         // 5sec


interface UseNotificationQueueParams {
  todos: Todo[];
  state: NotificationState;
  dispatch: React.Dispatch<NotificationAction>;
}

export function useNotificationQueue({
  todos,
  state,
  dispatch,
}: UseNotificationQueueParams): void {
  // Keep latest values in refs so the interval closure is never stale
  const todosRef = useRef(todos);
  const stateRef = useRef(state);




  useEffect(() => {
    todosRef.current = todos;
  }, [todos]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if(!state.hydrated) return;
    const tick = () => {
      const now = Date.now();
      const currentTodos = todosRef.current ?? [];


      // 1. Prune expired notifications
      dispatch({ type: "pruneExpired", payload: now });



for (const notification of stateRef.current.notifications) {
        if (notification.kind !== "reminder") continue;
        if (!notification.todoId) continue; // skip legacy notifications without todoId

        const todo = currentTodos.find((t) => t.id === notification.todoId);

        // Todo deleted → remove notification
        if (!todo) {
          dispatch({ type: "remove", payload: notification.id });
          continue;
        }

        // Todo renamed → remove (will re-enqueue with new title)
        if (todo.name !== notification.title) {
          dispatch({ type: "remove", payload: notification.id });
        }
      }



      // 2. Enqueue reminders for todos within the window
      for (const todo of todosRef.current) {
        if (todo.done) continue;
        if (!todo.schedule) continue;

        const scheduledAt = new Date(todo.schedule).getTime();
        if (Number.isNaN(scheduledAt)) continue;

        const diff = scheduledAt - now;
        // Window: 0 <= diff <= 24h
        if (diff < 0 || diff > REMINDER_WINDOW_MS) continue;

        // Stable id: dedupe by todo id + scheduledAt
        const id = `reminder::${todo.id}::${scheduledAt}`;
        
        // Skip if already in queue (check latest state via ref)
        if (stateRef.current.notifications.some((n) => n.id === id)) continue;

        dispatch({
          type: "enqueue",
          payload: {
            id,
            kind: "reminder",
            todoId: todo.id,
            title: todo.name,
            message: `Due ${new Date(scheduledAt).toLocaleString()}`,
            scheduledAt,
            expiresAt: scheduledAt,      // expires when the todo's time passes
            read: false,
            createdAt: now,
          },
        });
      }

      // 3. Weekly digest — end of week (Sunday 23:59)
      maybeEnqueueWeekly(now, todosRef.current, stateRef.current, dispatch);
    };

    tick();                              // run immediately on mount
    const interval = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(interval);
  }, [state.hydrated, dispatch]);                        // interval created once
}

function maybeEnqueueWeekly(
  now: number,
  todos: Todo[],
  state: NotificationState,
  dispatch: React.Dispatch<NotificationAction>
): void {
  const today = new Date(now);

  if (today.getDay() !== 0) return;
  if (today.getHours() !== 23) return;

  const weekKey = getIsoWeekKey(today);
  const id = `weekly-${weekKey}`;

  const start = now;
  const end = now + 7 * 24 * 60 * 60 * 1000;

  const upcoming = todos.filter((t) => {
    if (t.done || !t.schedule) return false;
    const at = new Date(t.schedule).getTime();
    return at >= start && at <= end;
  });

  const message = `${upcoming.length} todo${upcoming.length > 1 ? "s" : ""} upcoming next week`;

  // If weekly already exists → sync its message
  const existing = state.notifications.find((n) => n.id === id);
  if (existing) {
    if (existing.message !== message) {
      dispatch({ type: "syncWeekly", payload: { id, message } });
    }
    return;
  }

  if (upcoming.length === 0) return;

  dispatch({
    type: "enqueue",
    payload: {
      id,
      kind: "weekly",
      title: "Weekly summary",
      message,
      scheduledAt: now,
      expiresAt: end,
      read: false,
      createdAt: now,
    },
  });
}


// ISO week key: e.g. "2025-W49"
function getIsoWeekKey(d: Date): string {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  const weekNum =
    1 +
    Math.round(
      ((date.getTime() - week1.getTime()) / 86400000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7
    );
  return `${date.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}