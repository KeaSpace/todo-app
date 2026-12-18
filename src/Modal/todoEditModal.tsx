import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { format } from "date-fns";
import { FiCalendar, FiClock } from "react-icons/fi";
import type { Todo, TodoChanges } from "../Type/Type";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Calendar } from "../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../components/ui/popover";

interface TodoEditModalProps {
  todo: Todo;
  categories: { id: string; category: string }[];
  onConfirm: (changes: TodoChanges) => void;
  onCancel: () => void;
}

interface FormState {
  name: string;
  category: string;
  priority: "low" | "medium" | "high";
  schedule: string;
  note: string;
}

interface FormErrors {
  name?: string;
  category?: string;
  priority?: string;
  schedule?: string;
}

const getCurrentLocalDateTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

export function TodoEditModal({
  todo,
  categories,
  onConfirm,
  onCancel,
}: TodoEditModalProps) {
  const [form, setForm] = useState<FormState>({
    name: todo.name,
    category: todo.category,
    priority: todo.priority,
    schedule: todo.schedule ?? getCurrentLocalDateTime(),
    note: todo.note ?? "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const modalRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLButtonElement>(null);
  const priorityRef = useRef<HTMLButtonElement>(null);
  const scheduleRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);

  // Keep latest onCancel in a ref (avoids stale closure)
  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  // Focus + Escape + focus return
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    firstFieldRef.current?.focus();
    firstFieldRef.current?.select();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancelRef.current();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      previouslyFocused?.focus();
    };
  }, []);

  // --- Helpers ---

  const setField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const selectedDate = form.schedule ? new Date(form.schedule) : undefined;
  const selectedTime = form.schedule?.split("T")[1]?.slice(0, 5) ?? "09:00";

  const updateSchedule = (date: Date, time: string) => {
    const nextValue = `${format(date, "yyyy-MM-dd")}T${time}`;
    setField("schedule", nextValue);
  };

  // --- Validation (same as TodoForm) ---

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    const trimmed = form.name.trim();
    const startsWithLetter = /^\p{L}/u.test(trimmed);
    const validChars = /^[\p{L}\p{N}\s-]+$/u.test(trimmed);
    const hasLetter = /\p{L}/u.test(trimmed);

    if (!trimmed) {
      errs.name = "Todo Name is required";
    } else if (!validChars) {
      errs.name = "Only letters, numbers, spaces, and hyphens are allowed";
    } else if (!hasLetter) {
      errs.name = "Name must contain at least one letter";
    } else if (!startsWithLetter) {
      errs.name = "Name must start with a letter";
    }

    if (!form.category) errs.category = "Category is required";
    if (!form.priority) errs.priority = "Priority is required";
    if (!form.schedule) errs.schedule = "Schedule is required";

    return errs;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      if (errs.name) firstFieldRef.current?.focus();
      else if (errs.category) categoryRef.current?.focus();
      else if (errs.priority) priorityRef.current?.focus();
      else if (errs.schedule) scheduleRef.current?.focus();
      return;
    }

    // Send only fields that actually changed
    const changes: TodoChanges = {};
    if (form.name.trim() !== todo.name) changes.name = form.name.trim();
    if (form.category !== todo.category) changes.category = form.category;
    if (form.priority !== todo.priority) changes.priority = form.priority;
    if (form.schedule !== todo.schedule) changes.schedule = form.schedule;
    if (form.note !== (todo.note ?? "")) changes.note = form.note;

    if (Object.keys(changes).length === 0) {
      onCancel();
      return;
    }

    onConfirm(changes);
  };

  // --- Styles (same as TodoForm) ---

  const inputBaseClass =
    "border-2 rounded-md p-4 !h-[60px] dark:hover:!bg-slate-800 w-full dark:text-white text-gray-900 dark:bg-slate-600 bg-white hover:focus-visible:outline-2 focus-visible:outline-offset-2";
  const validBorderClass =
    "border-gray-300 dark:border-slate-700 focus-visible:outline-blue-600 dark:focus-visible:outline-white";
  const errorBorderClass = "border-red-600 focus-visible:outline-red-700";

  const minDay = new Date(`${getCurrentLocalDateTime().slice(0, 10)}T00:00:00`);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-todo-title"
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg bg-white dark:bg-slate-800 p-6 shadow-xl dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="edit-todo-title"
          className="text-lg font-bold mb-4 dark:text-white text-gray-900"
        >
          Edit Todo
        </h3>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          {/* Name */}
          <div>
            <label
              htmlFor="edit-name"
              className={clsx(
                "font-medium dark:text-white",
                errors?.name ? "text-red-700" : "text-gray-800"
              )}
            >
              Name
            </label>
            <input
              ref={firstFieldRef}
              id="edit-name"
              name="name"
              type="text"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              maxLength={64}
              autoComplete="off"
              className={clsx(
                inputBaseClass,
                errors.name ? errorBorderClass : validBorderClass
              )}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "edit-name-error" : undefined}
            />
            {errors.name && (
              <p id="edit-name-error" role="alert" className="text-sm font-medium text-red-700 mt-1">
                {errors.name}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="edit-category"
              className={clsx(
                "font-medium dark:text-white",
                errors?.category ? "text-red-700" : "text-gray-800"
              )}
            >
              Category
            </label>
            <Select
              name="category"
              value={form.category || undefined}
              onValueChange={(value) => setField("category", value ?? "")}
              required
            >
              <SelectTrigger
                ref={categoryRef}
                id="edit-category"
                aria-required="true"
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "edit-category-error" : undefined}
                className={clsx(
                  inputBaseClass,
                  errors.category ? errorBorderClass : validBorderClass,
                  "[&_svg]:text-black [&_svg]:opacity-80 dark:[&_svg]:text-white"
                )}
              >
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="dark:bg-slate-800">
                {categories.map((cat) => (
                  <SelectItem
                    className="dark:hover:bg-slate-600"
                    key={cat.id}
                    value={cat.category}
                  >
                    {cat.category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p id="edit-category-error" role="alert" className="text-sm font-medium text-red-700 mt-1">
                {errors.category}
              </p>
            )}
          </div>

          {/* Priority */}
          <div>
            <label
              htmlFor="edit-priority"
              className={clsx(
                "font-medium dark:text-white",
                errors?.priority ? "text-red-700" : "text-gray-800"
              )}
            >
              Priority
            </label>
            <Select
              name="priority"
              value={form.priority || undefined}
              onValueChange={(value) =>
                setField("priority", value as FormState["priority"])
              }
              required
            >
              <SelectTrigger
                ref={priorityRef}
                id="edit-priority"
                aria-required="true"
                aria-invalid={Boolean(errors.priority)}
                aria-describedby={errors.priority ? "edit-priority-error" : undefined}
                className={clsx(
                  inputBaseClass,
                  errors.priority ? errorBorderClass : validBorderClass,
                  "[&_svg]:text-black [&_svg]:opacity-80 dark:[&_svg]:text-white"
                )}
              >
                <SelectValue placeholder="Select a Priority" />
              </SelectTrigger>
              <SelectContent className="dark:bg-slate-800">
                <SelectItem className="dark:hover:bg-slate-600" value="low">
                  Low
                </SelectItem>
                <SelectItem className="dark:hover:bg-slate-600" value="medium">
                  Medium
                </SelectItem>
                <SelectItem className="dark:hover:bg-slate-600" value="high">
                  High
                </SelectItem>
              </SelectContent>
            </Select>
            {errors.priority && (
              <p id="edit-priority-error" role="alert" className="text-sm font-medium text-red-700 mt-1">
                {errors.priority}
              </p>
            )}
          </div>

          {/* Schedule */}
          <div>
            <label
              htmlFor="edit-schedule"
              className={clsx(
                "font-medium dark:text-white",
                errors?.schedule ? "text-red-700" : "text-gray-800"
              )}
            >
              Schedule
            </label>

            <div className="flex gap-2 flex-col md:flex-row w-full">
              {/* Date picker — Popover + Calendar */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    ref={scheduleRef}
                    type="button"
                    variant="outline"
                    id="edit-schedule"
                    aria-required="true"
                    aria-invalid={Boolean(errors.schedule)}
                    aria-describedby={errors.schedule ? "edit-schedule-error" : undefined}
                    className={clsx(
                      inputBaseClass,
                      errors.schedule ? errorBorderClass : validBorderClass,
                      "justify-start text-left font-normal !h-[60px] flex-1"
                    )}
                  >
                    <FiCalendar className="mr-2 h-4 w-4" aria-hidden="true" />
                    {selectedDate ? (
                      format(selectedDate, "PPP")
                    ) : (
                      <span className="text-gray-500">Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 dark:bg-slate-800" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (!date) return;
                      updateSchedule(date, selectedTime);
                    }}
                    disabled={(date) => date < minDay}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>

              {/* Time picker — native input + custom icon */}
              <div className="relative w-40">
                <input
                  type="time"
                  id="edit-schedule-time"
                  aria-label="Schedule time"
                  value={selectedTime}
                  onChange={(e) => {
                    const date = selectedDate ?? new Date();
                    updateSchedule(date, e.target.value);
                  }}
                  className={clsx(
                    inputBaseClass,
                    errors.schedule ? errorBorderClass : validBorderClass,
                    "w-full pr-10 [color-scheme:light] dark:[color-scheme:dark]",
                    "[&::-webkit-calendar-picker-indicator]:opacity-0",
                    "[&::-webkit-calendar-picker-indicator]:absolute",
                    "[&::-webkit-calendar-picker-indicator]:inset-0",
                    "[&::-webkit-calendar-picker-indicator]:w-full",
                    "[&::-webkit-calendar-picker-indicator]:h-full",
                    "[&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  )}
                  required
                />
                <FiClock
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 pointer-events-none text-gray-600 dark:text-white"
                  aria-hidden="true"
                />
              </div>
            </div>

            {errors.schedule && (
              <p id="edit-schedule-error" role="alert" className="text-sm font-medium text-red-700 mt-1">
                {errors.schedule}
              </p>
            )}
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="edit-note"
              className="font-medium dark:text-white text-gray-800"
            >
              Note (optional)
            </label>
            <input
              id="edit-note"
              name="note"
              type="text"
              value={form.note}
              onChange={(e) => setField("note", e.target.value)}
              maxLength={256}
              autoComplete="off"
              className={clsx(inputBaseClass, validBorderClass)}
            />
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}