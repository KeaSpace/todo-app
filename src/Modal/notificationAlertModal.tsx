import { useEffect,useRef,useState } from "react";
import { createPortal } from "react-dom";

interface SoonAlertModalProps {
  message: string;
  onDismiss: () => void;
  /** Auto-dismiss after this many milliseconds. 0 = never auto-dismiss. */
  autoDismissMs?: number;
  sound?: boolean;
}

export function SoonAlertModal({
  message,
  onDismiss,
 sound = true,
  autoDismissMs = 15000,
}: SoonAlertModalProps) {
  // Auto-dismiss
  useEffect(() => {
    if (autoDismissMs <= 0) return;
    const timer = window.setTimeout(onDismiss, autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, autoDismissMs]);

  // Escape dismisses (nice touch, though not strictly required for a toast)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onDismiss]);


  const [isLeaving, setIsLeaving] = useState(false);
 const audioRef = useRef<HTMLAudioElement>(null);
 const playedRef = useRef(false);

useEffect(() => {
    if (!sound || playedRef.current) return;
    playedRef.current = true;

    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    audio.volume = 0.5;
    audio.play().catch(() => {
      // Blocked — user hasn't interacted
    });
  }, [sound]);


 // ⏱️ Auto-dismiss — starts the leave animation
  useEffect(() => {
    if (autoDismissMs <= 0) return;
    const timer = window.setTimeout(() => setIsLeaving(true), autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [autoDismissMs]);

  // 🎬 After leave animation finishes → call onDismiss
  useEffect(() => {
    if (!isLeaving) return;
    const timer = window.setTimeout(onDismiss, 200); // match CSS duration
    return () => window.clearTimeout(timer);
  }, [isLeaving, onDismiss]);

  // ⌨️ Escape dismisses
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLeaving(true);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handleClose = () => setIsLeaving(true);


  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`
        fixed bottom-4 right-4 z-[60] w-full md:w-[40%] lg:w-[40%] 
        max-w-sm rounded-lg bg-blue-600 text-white shadow-2xl
        p-4 flex items-start flex flex-col gap-3
        
       ${isLeaving ? "animate-slide-out" : "animate-slide-in"}
      `}
    >
      <audio ref={audioRef} src="/notification.wav" preload="auto" />
      <div class="flex w-full justify-between items-center">
       <span className="text-md leading-none" aria-hidden="true">
        ⏰ Notification
      </span>

       <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="
          text-white/80 hover:text-white text-sm font-bold
          shrink-0 leading-none p-1 -m-1 rounded
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
        "
      >
        ✕
      </button>
      </div>
       
      <p className="text-sm font-medium flex-1 leading-snug">{message}</p>

      {autoDismissMs > 0 && !isLeaving && (
        <div
          className="absolute bottom-0 left-0 h-1 bg-white/40 rounded-b-lg animate-progress"
          style={{ animationDuration: `${autoDismissMs}ms` }}
        />
      )}

    </div>,
    document.body
  );
}