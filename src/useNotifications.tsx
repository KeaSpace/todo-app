import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import {
  notificationReducer,
  initialNotificationState,
} from "./notificationReducer";

import { loadNotifications, saveNotifications } from "./Storage/Storage";
import { useNotificationQueue } from "./useNotificationQueue";
import type { NotificationState, Todo } from "./types";



export function useNotifications(todos: Todo[]) {
  const [state, dispatch] = useReducer(
    notificationReducer,initialNotificationState
  );


 // 1. Hydrate from localStorage once on mount
  useEffect(() => {
    dispatch({ type: "hydrate", payload: loadNotifications() });
  }, []);

  // Persist on every change
  useEffect(() => {
    if (!state.hydrated) return;
    saveNotifications(state.notifications);
  }, [state.notifications, state.hydrated]);

  // The scheduler
  useNotificationQueue({ todos, state, dispatch });

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const markRead = useCallback(
    (id: string) => dispatch({ type: "markRead", payload: id }),
    []
  );

  const markAllRead = useCallback(
    () => dispatch({ type: "markAllRead" }),
    []
  );

  const removeNotification = useCallback(
    (id: string) => dispatch({ type: "remove", payload: id }),
    []
  );

  return {
    notifications: state.notifications,
    hydrated: state.hydrated,
    unreadCount,
    markRead,
    markAllRead,
    removeNotification,
  };
}