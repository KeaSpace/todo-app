import { useEffect, useRef, useState } from "react";
import { FaBell } from "react-icons/fa";
import { useNotifications } from "../useNotifications";
import type { Todo } from "../Type/Type";

interface Props {
  todos: Todo[];
}

export function NotificationBell({ todos }: Props) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications(todos);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close on Escape or outside click
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleClick = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    window.addEventListener("mousedown", handleClick);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("mousedown", handleClick);
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative p-2 rounded-full hover:bg-gray-300 dark:hover:bg-slate-700"
      >
        <FaBell className="h-5 w-5 text-gray-600 dark:text-white" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center px-1">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Mobile backdrop */}
          <div
            className="fixed inset-0 bg-black/30 z-40 sm:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Panel */}
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Notifications"
            className="
              fixed inset-x-0 top-16 mx-4
              sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:mx-0
              w-auto sm:w-80
              max-h-96 overflow-y-auto
              bg-white dark:bg-slate-800 rounded-lg shadow-xl
              border dark:border-slate-700 z-50
            "
          >
            <div className="p-4 border-b dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-bold dark:text-white">Notifications</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm text-blue-600 hover:underline"
              >
                Close
              </button>
            </div>

            {notifications.length === 0 ? (
              <p className="p-4 text-sm text-gray-500 dark:text-gray-400">
                No notifications.
              </p>
            ) : (
              <ul>
                {notifications
                  .slice()
                  .sort((a, b) => b.createdAt - a.createdAt)
                  .map((n) => (
                    <li
                      key={n.id}
                      className={`p-3 border-b dark:border-slate-700 last:border-0 ${
                        !n.read ? "bg-blue-100 dark:bg-slate-700" : ""
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="font-medium text-sm dark:text-white">
                            {n.title}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markRead(n.id)}
                            className="text-xs dark:text-blue-100 hover:underline shrink-0"
                            aria-label={`Mark ${n.title} as read`}
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}