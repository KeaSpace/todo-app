import { useState } from "react";
import { createPortal } from "react-dom";

// Reusable Portal Modal Component
export function NoteModal({
  todoName,
  todoNote,
  onCancel,
}: {
  todoName: string;
  todoNote: string;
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
        <h3 className="text-lg font-bold dark:text-white text-gray-900">Todo Note</h3>
        <p className="mt-2 border w-fit p-2 rounded-md px-4 dark:border-slate-700 border-gray-400 text-sm dark:text-gray-300 text-gray-600">
          {todoName}         
        </p>
           <p className="mt-8 text-sm dark:text-gray-300 text-gray-600">
          {todoNote}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer  dark:border-slate-700 dark:text-gray-300 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-900 "
          >
            Cancel
          </button>         
        </div>
      </div>
    </div>,
    document.body
  );
}
