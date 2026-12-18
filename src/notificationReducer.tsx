import type { AppNotification, NotificatioState, NotificationAction } from "./types";


export const initialNotificationState: NotificationState = { notifications: [] ,hydrated:false };


export function notificationReducer(
  state: NotificationState,
  action: NotificationAction
): NotificationState {

  switch (action.type) {
    case "hydrate":
      return { notifications: action.payload, hydrated:true };

    case "enqueue": {
      // Deduplicate: if same id already exists, skip
      if (state.notifications.some((n) => n.id === action.payload.id)) {
        return state;
      }
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };
    }

    case "markRead":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };

    case "markAllRead":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.read ? n : { ...n, read: true }
        ),
      };

    case "remove":
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      };

    case "pruneExpired":
      return {
       ...state,
        notifications: state.notifications.filter(
          (n) => n.expiresAt > action.payload
        ),
      };

case "syncWeekly":
  return {
    ...state,
    notifications: state.notifications.map((n) =>
      n.id === action.payload.id && n.message !== action.payload.message
        ? { ...n, message: action.payload.message }   // update message only
        : n
    ),
  };

    default: {
      const _exhaustive: never = action;
      return state;
    }
  }
}