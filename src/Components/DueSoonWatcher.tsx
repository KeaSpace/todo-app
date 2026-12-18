import { useEffect, useRef, useState } from "react";
import { useTodos } from "../useTodo";
import { SoonAlertModal } from "../Modal/notificationAlertModal";

const ONE_HOUR_MS = 60 * 60 * 1000;

export function DueSoonWatcher() {
  const { todos, popup } = useTodos();
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Track which todo ids we've already fired for (in-memory, per session)
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const tick = () => {
      const now = Date.now();

      for (const todo of todos) {
        if (todo.done) continue;
        if (!todo.schedule) continue;
        if (todo.popUp) continue;                    // already fired & persisted

        const scheduledAt = new Date(todo.schedule).getTime();
        if (Number.isNaN(scheduledAt)) continue;

        const diff = scheduledAt - now;

        // Due soon: 0 < diff <= 1h
        if (diff > 0 && diff <= ONE_HOUR_MS) {
          if (firedRef.current.has(todo.id)) continue;   // already fired this session
          firedRef.current.add(todo.id);

          popup(todo.id);                                 // persist popUp: true

          const minutes = Math.round(diff / 60000);
          setAlertMessage(
            `"${todo.name}" is due in ${minutes} minute${minutes !== 1 ? "s" : ""}`
          );
        }

        // Due now: diff <= 0 and not yet fired
        if (diff <= 0 && !firedRef.current.has(todo.id)) {
          firedRef.current.add(todo.id);
          popup(todo.id);
          setAlertMessage(`"${todo.name}" is due now`);
        }
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [todos, popup]);

  return (
    <>
      {alertMessage && (
        <SoonAlertModal
          message={alertMessage}
          onDismiss={() => setAlertMessage(null)}
        />
      )}
    </>
  );
}