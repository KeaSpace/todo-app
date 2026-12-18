import { useState } from "react";
import { createPortal } from "react-dom";

// Reusable Portal Modal Component
export function ConfirmDeleteModal({
  todoName,
  kind,
  onConfirm,
  onCancel,
}: {
  todoName: string;
  kind: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-lg bg-white dark:bg-slate-800 p-6 shadow-xl
           dark:md:shadow-[0px_8px_12px_rgba(255,255,255,0.2)] 
        dark:lg:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        dark:border-slate-700"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside box
      >
        <h3 className="text-lg font-bold dark:text-white text-gray-900">{kind==="todo" ? "Delete Todo?" : "Delete Category"}</h3>
        <p className="mt-2 text-sm dark:text-gray-300 text-gray-600">
          Are you sure you want to delete{" "}
          <span className="dark:text-gray-300 font-semibold text-gray-900">"{todoName}"</span>? This
          action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer  dark:border-slate-700 dark:text-gray-300 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-900 "
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 "
          >
            Delete
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
