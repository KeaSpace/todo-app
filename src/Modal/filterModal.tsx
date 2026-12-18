import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import type {TodoStatus, FilterCriteria } from "../Type/Type"


interface FilterModalProps {
  currentFilters: FilterCriteria;
  onApply: (filters: FilterCriteria) => void;
  onCancel: () => void;
}

const PRIORITIES = ["Low", "Medium", "High"];
const SCHEDULES = ["Outdated", "Today", "Nexts"];


export function FilterModal({
  currentFilters,
  onApply,
  onCancel,
}: FilterModalProps) {
  const [selectedPriority, setSelectedPriority] = useState<string | null>(
    currentFilters.priority
  );
  const [selectedSchedule, setSelectedSchedule] = useState<string | null>(
    currentFilters.schedule
  );

const [selectedStatus, setSelectedStatus] = useState<TodoStatus>(
  currentFilters.status
);

  const modalRef = useRef<HTMLDivElement>(null);

  const handleApply = useCallback(() => {
    onApply({
      priority: selectedPriority,
      schedule: selectedSchedule,
    status: selectedStatus,
    });
    onCancel();
  }, [onApply, onCancel, selectedPriority, selectedSchedule, selectedStatus]);

  const handleReset = () => {
    setSelectedPriority(null);
    setSelectedSchedule(null);
  setSelectedStatus(null); 
    onApply({ priority: null, schedule: null,status:null });
    onCancel();
  };

  // Focus management & Keyboard handling (Escape, Enter, Tab trap)
  useEffect(() => {
    const previousFocusedElement = document.activeElement as HTMLElement | null;

    // Focus the first focusable element inside the modal when it opens
    const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusableElements?.[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
        return;
      }

      if (e.key === "Enter") {
        // Trigger Search on Enter unless user is pressing Enter on Cancel/Reset
        const activeTag = document.activeElement as HTMLElement | null;
        const isCancelOrReset =
          activeTag?.dataset.action === "cancel" ||
          activeTag?.dataset.action === "reset";

        if (!isCancelOrReset) {
          e.preventDefault();
          handleApply();
        }
        return;
      }

      // Trap Tab focus inside the modal
      if (e.key === "Tab" && focusableElements && focusableElements.length > 0) {
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus back to the filter button that opened the modal
      previousFocusedElement?.focus();
    };
  }, [handleApply, onCancel]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-modal-title"
        className="w-full max-w-sm rounded-lg bg-white dark:bg-slate-800 p-6 shadow-xl
       dark:md:shadow-[0px_8px_12px_rgba(255,255,255,0.2)] 
        dark:lg:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="filter-modal-title" className="text-lg font-bold dark:text-white text-gray-900">
          Search Filter
        </h3>

        {/* Priority Selection */}
        <div role="group" aria-labelledby="priority-group-label">
          <p id="priority-group-label" className="mb-2 mt-6 text-sm text-gray-600 dark:text-white">
            Priority
          </p>
          <div className="flex flex-wrap gap-3">
            {PRIORITIES.map((prio) => {
              const isSelected = selectedPriority === prio;
              return (
                <button
                  key={prio}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPriority(isSelected ? null : prio)}
                  className={`cursor-pointer border rounded-xl py-1 px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-blue-600 ${
                    isSelected
                      ? "bg-blue-500 text-white border-blue-500"
                      : "border-gray-300 dark:border-slate-700 dark:text-gray-300 text-gray-700 hover:bg-blue-500 hover:text-white"
                  }`}
                >
                  {prio}
                </button>
              );
            })}
          </div>
        </div>

        {/* Schedule Selection */}
        <div role="group" aria-labelledby="schedule-group-label">
          <p id="schedule-group-label" className="mb-2 mt-6 text-sm text-gray-600 dark:text-white">
            Schedule
          </p>
          <div className="flex flex-wrap gap-3">
            {SCHEDULES.map((sched) => {
              const isSelected = selectedSchedule === sched;
              return (
                <button
                  key={sched}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSchedule(isSelected ? null : sched)}
                  className={`cursor-pointer border rounded-xl py-1 px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-white ${
                    isSelected
                      ? "bg-blue-500 text-white border-blue-500"
                      : "border-gray-300 dark:text-gray-300 dark:border-slate-700 text-gray-700 hover:bg-blue-500 hover:text-white"
                  }`}
                >
                  {sched}
                </button>
              );
            })}
          </div>
        </div>


{/* Done/undone Selection */}
        <div role="group" aria-labelledby="status-group-label">
          <p id="status-group-label" className="mb-2 mt-6 text-sm text-gray-600 dark:text-white">
            Status
          </p>
<div className="flex flex-wrap gap-3">
    {(["active", "done"] as const).map((status) => {
      const isSelected = selectedStatus === status;
      const label = status === "active" ? "Active(s)" : "Done(s)";
      return (
        <button
          key={status}
          type="button"
          aria-pressed={isSelected}
          onClick={() => setSelectedStatus(isSelected ? null : status)}
          className={`cursor-pointer border rounded-xl py-1 px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-white ${
            isSelected
              ? "bg-blue-500 text-white border-blue-500"
              : "border-gray-300 dark:text-gray-300 dark:border-slate-700 text-gray-700 hover:bg-blue-500 hover:text-white"
          }`}
        >
          {label}
        </button>
      );
    })}
  </div>
</div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-between items-center">
          <button
            type="button"
            data-action="reset"
            onClick={handleReset}
            className="cursor-pointer text-sm dark:text-white text-gray-500 dark:hover:text-gray-300 hover:text-gray-800 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Reset
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              data-action="cancel"
              onClick={onCancel}
              className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium dark:text-gray-300 dark:border-slate-700 text-gray-700 dark:hover:bg-slate-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:focus-visible:outline-white focus-visible:outline-gray-500"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}