import { useState, useMemo, useRef } from "react";
import clsx from "clsx";
import { useTodos } from "../useTodo";
import type { FilterCriteria, Todo } from "../Type/Type";
import { timeAgo, getRelativeDayLabel } from "../Utils/date";
import { ConfirmDeleteModal } from "../Modal/deleteModal";
import { TodoEditModal } from "../Modal/todoEditModal";
import { NoteModal } from "../Modal/noteModal";
import { FilterModal } from "../Modal/filterModal";
import { FiSearch, FiFilter} from "react-icons/fi";
import { PiNotePencil  } from "react-icons/pi";
import { FaEdit, FaTrash } from 'react-icons/fa';

import {useNavigate} from "react-router-dom";

function prioClass(prio: string) {
  if (prio === "low") return "text-orange-700 dark:text-orange-300 font-medium";
  if (prio === "medium") return "text-green-700 dark:text-green-400 font-medium";
  if (prio === "high") return "text-red-700 dark:text-red-400 font-medium";
  return "text-gray-700";
}

function scheduleClass(sc: string) {
  if (sc === "Today") return "p-1 px-2 w-fit rounded-md text-white bg-red-700 font-medium";
  if (sc === "Next days") return "p-1 px-2 w-fit rounded-md text-white bg-green-700 font-medium";
  if (sc === "Tomorrow") return "p-1 px-2 w-fit rounded-md text-white bg-emerald-700 font-medium";
  return "p-1 px-2 w-fit rounded-md text-gray-800 bg-gray-300 font-medium";
}

export default function TodoList() {
  const { todos, stats,remove,clearCompleted, getFilteredTodos, cats,toggle, edit} = useTodos();

const navigate = useNavigate();

  const [todoToDelete, setTodoToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [todoToEdit, setTodoToEdit] = useState<Todo | null>(null);


  const [todoNote, setTodoNote] = useState<{
    id: string;
    name: string;
    note: string;
  } | null>(null);


  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterCriteria>({
    priority: null,
    schedule: null,
    status: null,
  });
  const [statusMessage, setStatusMessage] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  const hasActiveFilters = Boolean(
    activeFilters.priority || activeFilters.schedule || activeFilters.status
  );

  const handleConfirmDelete = () => {
    if (!todoToDelete) return;
    const deletedName = todoToDelete.name;
    remove(todoToDelete.id);
    setTodoToDelete(null);
    setStatusMessage(`Todo "${deletedName}" deleted.`);
    searchInputRef.current?.focus();
  };

  const handleEditTodo = () => {
    if (!todoToEdit) return;
    const todoName = todoToEdit.name;
    //remove(todoToDelete.id);
    setTodoToEdit(null);
    setStatusMessage(`Todo "${todoName}" Edited.`);
    searchInputRef.current?.focus();
  };


  const displayedTodos = useMemo(
    () => getFilteredTodos(searchQuery, activeFilters),
    [getFilteredTodos, searchQuery, activeFilters]
  );

  return (
    <section className="lg:pl-32 md:pl-32 p-8 pt-24 pb-24 flex flex-col gap-8">
      <h1 className="sr-only">Todo List</h1>

      {/* Polite live region for delete and filter announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      {/* Search & Filter Controls */}
      <section aria-label="Search and filter todos" className="flex flex-row items-center justify-between gap-4 w-full">
        <div className="relative w-full">
          <label htmlFor="todo-search" className="sr-only">
            Search todos
          </label>
          <input
            ref={searchInputRef}
            id="todo-search"
            type="search"
            maxLength={128}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-gray-300 dark:border-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-white border-2 rounded-md p-4 pr-12 w-full text-gray-900 dark:text-white dark:bg-slate-700"
            autoFocus
            placeholder="Search todo..."
          />
          <FiSearch
            aria-hidden="true"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
            size={24}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsFilterOpen(true)}
          aria-label={
            hasActiveFilters
              ? "Filter todos (filters active)"
              : "Filter todos"
          }
          aria-haspopup="dialog"
          aria-expanded={isFilterOpen}
          className={clsx(
            "cursor-pointer p-3 rounded-md border-2 dark:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:focus-visible:outline-white focus-visible:outline-blue-600",
            hasActiveFilters
              ? "text-blue-700 dark:text-white dark:border-blue-700 dark:bg-blue-600 border-blue-600 bg-blue-50"
              : "text-gray-600 dark:text-slate-700 border-gray-300 hover:text-gray-900 hover:text-slate-600 hover:border-gray-400 hover:border-slate-600"
          )}
        >
          <FiFilter aria-hidden="true" size={24} />
        </button>
      </section>

      {/* Todo Results */}
      <section aria-label="Todo items">
        {displayedTodos.length === 0 ? (
          <>
          <p role="status" className="dark:text-gray-300 text-gray-700 text-base">
             {todos.length === 0 ? "No todos found." : "No todos match your search or filters."}
          </p>
           {todos.length === 0 && (
      <button
        type="button"
        onClick={() => navigate("/Add")}
        aria-label="Create new ToDo"
        className="mt-4 p-2 px-8 bg-blue-600 select-none cursor-pointer border-2 border-blue-700 rounded-md text-white font-medium hover:bg-blue-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
      >
        Create New Todo
      </button>
    )}
         </>
        ) : (
          <div className="flex flex-col gap-12">
  {/* ===== DESKTOP TABLE — hidden below md (768px) ===== */}
  <ul className="hidden md:grid grid-cols-1 w-full">
    <li className="text-sm grid grid-cols-7 justify-between items-center border-b-2 py-3 border-gray-300 dark:border-slate-700 dark:text-white text-gray-900">
      <p className="text-sm font-bold">Name</p>
      <p className="text-sm font-bold">Category</p>
      <p className="text-sm font-bold">Priority</p>
      <p className="text-sm font-bold">Due Date</p>
      <p className="text-sm font-bold">Created at</p>
      <p className="text-sm font-bold">Note</p>
      <p className="text-sm font-bold">Action</p>
    </li>

    {displayedTodos.map((todo) => {
      const relativeSchedule = getRelativeDayLabel(todo.schedule);
      return (
        <li
          className="text-sm grid grid-cols-7 justify-between items-center border-b-2 py-3 border-gray-300 dark:border-slate-700 dark:text-white text-gray-900"
          key={todo.id}
        >
          <div className="flex gap-2 items-center">
          <input type="checkbox" onChange={(e)=>toggle(todo.id)} checked={todo.done} className="h-4 w-4"/>
          <p className={clsx(todo.done ? "line-through":"" ,"text-base truncate w-20 font-bold")}>{todo.name}</p>
          </div>
          <p className={clsx(todo.done ? "opacity-40":"","truncate w-20")}>{todo.category}</p>
          <p className={clsx(todo.done ? "opacity-40":"",prioClass(todo.priority))}>
            <span className="sr-only">Priority: </span>
            {todo.priority}
          </p>
          <p className={clsx(todo.done ? "opacity-40":"",scheduleClass(relativeSchedule))}>
            <span className="sr-only">Schedule: </span>
            {relativeSchedule}
          </p>
          <p className={clsx(todo.done ? "opacity-40":"","text-gray-700 dark:text-gray-300")}>{timeAgo(todo.created_at)}</p>
          {!todo.note ? (
            <p className={clsx(todo.done ? "opacity-40":"")}>―</p>
          ) : (
            <button
              className={clsx(todo.done ? "opacity-40":"","cursor-pointer")}
              onClick={() =>
                setTodoNote({ id: todo.id, name: todo.name, note: todo.note })
              }
              aria-label={`View note for ${todo.name}`}
            >
              <PiNotePencil size={20} className="dark:text-white" aria-hidden="true" />
            </button>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTodoToEdit(todo)}
              aria-label={`Edit todo ${todo.name}`}
              className="select-none cursor-pointer border-2 border-blue-700 bg-blue-600 rounded-md p-2 text-white font-medium hover:bg-blue-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 transition-colors"
            >
              <FaEdit className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTodoToDelete({ id: todo.id, name: todo.name })}
              aria-label={`Delete todo ${todo.name}`}
              className="select-none cursor-pointer border-2 border-red-600 rounded-md p-2 text-red-700 font-medium hover:bg-red-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 transition-colors"
            >
              <FaTrash className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      );
    })}
  </ul>


<ul className="md:hidden flex flex-col gap-4 w-full px-2">
  {displayedTodos.map((todo) => {
    const relativeSchedule = getRelativeDayLabel(todo.schedule);
    return (
      <li
        key={todo.id}
        className="border border-gray-200 dark:border-slate-700 rounded-xl p-5 flex flex-col gap-4 bg-white dark:bg-slate-800 shadow-sm"
      >
        {/* Header: name + actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
          <input type="checkbox" onChange={(e)=>toggle(todo.id)} checked={todo.done} className="h-4 w-4"/>
          <h3 className={clsx(todo.done ? "line-through" :"","text-lg font-bold dark:text-white text-gray-900 break-words leading-tight min-w-0")}>
            {todo.name}
          </h3>
          </div>

          <div className="flex gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTodoToEdit(todo)}
              aria-label={`Edit todo ${todo.name}`}
              className="flex items-center justify-center h-9 w-9 rounded-lg bg-blue-600 text-white hover:bg-blue-500 active:scale-95 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <FaEdit className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTodoToDelete({ id: todo.id, name: todo.name })}
              aria-label={`Delete todo ${todo.name}`}
              className="flex items-center justify-center h-9 w-9 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 active:scale-95 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
            >
              <FaTrash className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Meta grid */}
        <dl className={clsx(todo.done ? "opacity-40":"","grid grid-cols-2 gap-x-4 gap-y-3 text-sm")}>
          <div className="flex flex-col gap-0.5 min-w-0">
            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Category</dt>
            <dd className="font-medium dark:text-white text-gray-900 truncate">
              {todo.category}
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 min-w-0">
            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Priority</dt>
            <dd>
              <span className={clsx(
                "inline-flex items-center  py-0.5 rounded-full text-xs font-medium",
                prioClass(todo.priority)
              )}>
                {todo.priority}
              </span>
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 min-w-0">
            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Due Date</dt>
            <dd>
              <span className={clsx(
                "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                scheduleClass(relativeSchedule)
              )}>
                {relativeSchedule}
              </span>
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 min-w-0">
            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Created</dt>
            <dd className="font-medium text-gray-700 dark:text-gray-300">
              {timeAgo(todo.created_at)}
            </dd>
          </div>
        </dl>

        {/* Note */}
        {todo.note && (
          <button
            type="button"
            onClick={() =>
              setTodoNote({ id: todo.id, name: todo.name, note: todo.note })
            }
            aria-label={`View note for ${todo.name}`}
            className="self-start inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition"
          >
            <PiNotePencil size={16} aria-hidden="true" />
            View note
          </button>
        )}
      </li>
    );
  })}
</ul>
</div>
        )}
      </section>

      {/* Confirm Delete Modal */}
      {todoToDelete && (
        <ConfirmDeleteModal
          kind="todo"
          todoName={todoToDelete.name}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTodoToDelete(null)}
        />
      )}

  {/* Confirm EditTodo Modal */}
      {todoToEdit && (
        <TodoEditModal
          todo={todoToEdit}
          categories={cats}          
          onCancel={() => setTodoToEdit(null)}
          onConfirm={(changes) => {
           edit(todoToEdit.id, changes);
           setTodoToEdit(null);
           setStatusMessage(`Todo "${todoToEdit.name}" updated.`);
           searchInputRef.current?.focus();
          }}
        />
      )}

 {/* TodoNote Modal */}
      {todoNote && (
        <NoteModal
          todoName={todoNote.name}
          todoNote={todoNote.note}
          onCancel={() => setTodoNote(null)}
        />
      )}

      {/* Filter Modal */}
      {isFilterOpen && (
        <FilterModal
          currentFilters={activeFilters}
          onApply={(newFilters) => {
            setActiveFilters(newFilters);
            setStatusMessage("Filters applied.");
          }}
          onCancel={() => setIsFilterOpen(false)}
        />
      )}

{stats.completed > 0 && (
  <button
    type="button"
    onClick={() => {
      clearCompleted();
      setStatusMessage("Completed todos cleared.");
    }}
    className="cursor-pointer hover:bg-red-500 bg-red-600 text-white p-4 rounded-md border-red-700 dark:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 border-2"
  >
    Clear Completed ({stats.completed})
  </button>
)}
    </section>
  );
}
