import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import type { Category, CategoryChanges } from "./types";

interface CatEditModalProps {
  cat: Category;
  onConfirm: (changes: CategoryChanges) => void;
  onCancel: () => void;
}

interface FormState {
  category: string;
}

interface FormErrors {
  category?: string;
}

export function CatEditModal({
  cat,
  onConfirm,
  onCancel,
}: CatEditModalProps) {
  const [form, setForm] = useState<FormState>({
    category: cat.category,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const modalRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!form.category.trim()) errs.category = "Name is required";
    return errs;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    // Send only fields that actually changed
    const changes: CategoryChanges = {};
    if (form.category.trim() !== cat.category) changes.category = form.category.trim();

    if (Object.keys(changes).length === 0) {
      onCancel(); // nothing changed
      return;
    }

    onConfirm(changes);
  };

  const inputBase = "border rounded-md p-2 dark:bg-slate-700 dark:text-white w-full";
  const errBorder = "border-red-500";
  const okBorder = "border-gray-300 dark:border-slate-600";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-Category-title"
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg bg-white dark:bg-slate-800 p-6 shadow-xl dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="edit-todo-title"
          className="text-lg font-bold mb-4 dark:text-white text-gray-900"
        >
          Edit Category
        </h3>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          {/* Name */}
          <div>
            <label htmlFor="edit-category" className="font-medium dark:text-white text-gray-800">
              Category
            </label>
            <input
              ref={firstFieldRef}
              id="edit-category"
              name="category"
              type="text"
              value={form.category}
              onChange={handleChange}
              maxLength={64}
              autoComplete="off"
              className={clsx(inputBase, errors.category ? errBorder : okBorder)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.category ? "edit-name-error" : undefined}
            />
            {errors.category && (
              <p id="edit-name-error" role="alert" className="text-sm text-red-600 mt-1">
                {errors.category}
              </p>
            )}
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