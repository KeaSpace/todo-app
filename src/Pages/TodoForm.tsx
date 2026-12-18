import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import clsx from "clsx";
import { format } from "date-fns";
import { FiCalendar,FiClock } from "react-icons/fi";
import { useTodos } from "../useTodo";
import type { todoFormValues, todoFormErrors } from "../Type/Type";
import { useNavigate } from "react-router-dom";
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

const getCurrentLocalDateTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:mm"
};

export default function TodoForm() {
  const navigate = useNavigate();
  const [dataForm, setDataForm] = useState<todoFormValues>({
    name: "",
    category: "",
    priority: "",
    schedule: getCurrentLocalDateTime(),
    note: "",
  });
  const [errors, setErrors] = useState<todoFormErrors>({});
  const [statusMessage, setStatusMessage] = useState<string>("");

  const nameRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLButtonElement>(null);
  const priorityRef = useRef<HTMLButtonElement>(null);
  const scheduleRef = useRef<HTMLButtonElement>(null);

  const { name, category, priority, schedule, note } = dataForm;
  const { add, cats } = useTodos();

  // --- Helpers ---

  const setField = (field: keyof todoFormValues, value: string) => {
    setDataForm((prev) => ({ ...prev, [field]: value }));
  };

  const clearError = (field: keyof todoFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => {
        const { [field]: _, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setField(name as keyof todoFormValues, value);
  };

  const selectedDate = schedule ? new Date(schedule) : undefined;
  const selectedTime = schedule?.split("T")[1]?.slice(0, 5) ?? "09:00";

  const updateSchedule = (date: Date, time: string) => {
    const nextValue = `${format(date, "yyyy-MM-dd")}T${time}`;
    setField("schedule", nextValue);
    clearError("schedule");
  };

  // --- Validation ---

  function handleErrors(): todoFormErrors {
    const errs: todoFormErrors = {};
    const trimmed = name.trim();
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

    if (!category.trim()) errs.category = "Category is required";
    if (!priority.trim()) errs.priority = "Priority is required";
    if (!schedule.trim()) errs.schedule = "Schedule is required";

    return errs;
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errs = handleErrors();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);

      // Focus the first invalid field for keyboard & screen reader users
      if (errs.name) nameRef.current?.focus();
      else if (errs.category) categoryRef.current?.focus();
      else if (errs.priority) priorityRef.current?.focus();
      else if (errs.schedule) scheduleRef.current?.focus();
      return;
    }

    const createdTitle = dataForm.name.trim();
    setErrors({});
    add(dataForm);
    setDataForm({
      name: "",
      category: "",
      priority: "",
      schedule: getCurrentLocalDateTime(),
      note: "",
    });
    setStatusMessage(`Todo "${createdTitle}" created.`);
    nameRef.current?.focus();
    navigate("/TodoList");
  };

  // --- Styles ---

  const inputBaseClass =
    "border-2 rounded-md p-4 !h-[60px] dark:hover:!bg-slate-800 w-full dark:text-white text-gray-900 dark:bg-slate-600 bg-white hover:focus-visible:outline-2 focus-visible:outline-offset-2";
  const validBorderClass =
    "border-gray-300 dark:border-slate-700 focus-visible:outline-blue-600 dark:focus-visible:outline-white";
  const errorBorderClass = "border-red-600 focus-visible:outline-red-700";

  const minDay = new Date(`${getCurrentLocalDateTime().slice(0, 10)}T00:00:00`);

  return (
    <section className="lg:pl-32 md:pl-32 p-8 pt-24 pb-24 flex flex-col gap-8">
      {/* Screen-reader live region for successful creation */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <form
        aria-labelledby="todo-form-heading"
        noValidate
        onSubmit={handleSubmit}
        className="
        dark:md:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        dark:lg:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        flex flex-col w-full border border-gray-300 dark:border-slate-700 rounded-md gap-4 p-4 py-12 justify-center items-start"
      >
        <h1
          id="todo-form-heading"
          className="text-2xl md:text-3xl mb-8 font-bold flex justify-center w-full dark:text-white text-gray-900"
        >
          New Todo
        </h1>

        {/* Name */}
        <label
          htmlFor="name"
          className={clsx(
            "font-medium dark:text-white",
            errors?.name ? "text-red-700" : "text-gray-800"
          )}
        >
          Name
        </label>
        <input
          ref={nameRef}
          maxLength={64}
          autoFocus
          autoComplete="off"
          id="name"
          name="name"
          value={name}
          onChange={(e) => {
            handleChange(e);
            clearError("name");
          }}
          placeholder="Input todo name..."
          className={clsx(
            inputBaseClass,
            errors?.name ? errorBorderClass : validBorderClass
          )}
          required
          aria-required="true"
          aria-invalid={Boolean(errors?.name)}
          aria-describedby={errors?.name ? "name-error" : undefined}
        />
        {errors?.name && (
          <p
            id="name-error"
            role="alert"
            className="text-sm font-medium text-red-700"
          >
            {errors.name}
          </p>
        )}

        {/* Category */}
        <label
          htmlFor="category"
          className={clsx(
            "font-medium dark:text-white",
            errors?.category ? "text-red-700" : "text-gray-800"
          )}
        >
          Category
        </label>
        <Select
          name="category"
          value={category || undefined}
          onValueChange={(value) => {
            setField("category", value ?? "");
            clearError("category");
          }}
          required
        >
          <SelectTrigger
            ref={categoryRef}
            id="category"
            aria-required="true"
            aria-invalid={Boolean(errors?.category)}
            aria-describedby={errors?.category ? "category-error" : undefined}
            className={clsx(
              inputBaseClass,
              errors?.category ? errorBorderClass : validBorderClass,
              "[&_svg]:text-black [&_svg]:opacity-80 dark:[&_svg]:text-white"
            )}
          >
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>

          <SelectContent className="dark:bg-slate-800">
            {cats.map((cat) => (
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

        {errors?.category && (
          <p
            id="category-error"
            role="alert"
            className="text-sm font-medium text-red-700"
          >
            {errors.category}
          </p>
        )}

        {/* Priority */}
        <label
          htmlFor="priority"
          className={clsx(
            "font-medium dark:text-white",
            errors?.priority ? "text-red-700" : "text-gray-800"
          )}
        >
          Priority
        </label>
        <Select
          name="priority"
          value={priority || undefined}
          onValueChange={(value) => {
            setField("priority", value ?? "");
            clearError("priority");
          }}
          required
        >
          <SelectTrigger
            ref={priorityRef}
            id="priority"
            aria-required="true"
            aria-invalid={Boolean(errors?.priority)}
            aria-describedby={errors?.priority ? "priority-error" : undefined}
            className={clsx(
              inputBaseClass,
              errors?.priority ? errorBorderClass : validBorderClass,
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

        {errors?.priority && (
          <p
            id="priority-error"
            role="alert"
            className="text-sm font-medium text-red-700"
          >
            {errors.priority}
          </p>
        )}

        {/* Schedule */}
        <label
          htmlFor="schedule"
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
                id="schedule"
                aria-required="true"
                aria-invalid={Boolean(errors?.schedule)}
                aria-describedby={
                  errors?.schedule ? "schedule-error" : undefined
                }
                className={clsx(
                  inputBaseClass,
                  errors?.schedule ? errorBorderClass : validBorderClass,
                  "justify-start text-left font-normal !h-[60px] flex-1"
                )}
              >
                <FiCalendar
                  className="mr-2 h-4 w-4"
                  aria-hidden="true"
                />
                {selectedDate ? (
                  format(selectedDate, "PPP")
                ) : (
                  <span className="text-gray-500">Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0 dark:bg-slate-800"
              align="start"
            >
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

          {/* Time picker — native input */}
           <div className="relative w-40">
    <input
      type="time"
      id="schedule-time"
      aria-label="Schedule time"
      value={selectedTime}
      onChange={(e) => {
        const date = selectedDate ?? new Date();
        updateSchedule(date, e.target.value);
      }}
      className={clsx(
        inputBaseClass,
        errors?.schedule ? errorBorderClass : validBorderClass,
        "w-full  pr-10 [color-scheme:light] dark:[color-scheme:dark]",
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

        {errors?.schedule && (
          <p
            id="schedule-error"
            role="alert"
            className="text-sm font-medium text-red-700"
          >
            {errors.schedule}
          </p>
        )}

        {/* Note */}
        <label
          htmlFor="note"
          className="font-medium dark:text-white text-gray-800"
        >
          Note (optional)
        </label>
        <input
          maxLength={256}
          autoComplete="off"
          id="note"
          name="note"
          value={note}
          onChange={(e) => {
            handleChange(e);
          }}
          placeholder="Input todo note..."
          className={clsx(inputBaseClass, validBorderClass)}
        />

        <button
          type="submit"
          className="cursor-pointer border-2 border-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 text-white font-bold bg-blue-600 active:scale-95 hover:bg-blue-700 rounded-md p-4 w-full transition-colors"
        >
          Create
        </button>
      </form>
    </section>
  );
}