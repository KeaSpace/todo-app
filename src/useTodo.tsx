import { useCallback, useMemo, useState, useEffect } from "react";
import { useTodo } from "./Context/TodoContext";
import type {
  todoFormValues,
  FilterCriteria,
  Todo,
  Priority,
  TodoChanges,
CategoryChanges,
} from "./Type/Type";
import { getRelativeDayLabel } from "./Utils/date";

// Helper — normalize to midnight timestamp
function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const SCHEDULE_ORDER: Record<string, number> = {
  Today: 1,
  Tomorrow: 2,
  "Next days": 3,
  Outdated: 4,
};

// Max setTimeout delay — cap at 30 minutes to avoid overflow + wasteful recomputes
const MAX_DELAY = 30 * 60 * 1000;

export function useTodos() {
  const { state, dispatch, catState, catDispatch } = useTodo();

  // Forces `stats` to recompute when the nearest todo's time passes
  const [nowTick, setNowTick] = useState(0);

  // --- Actions ---

  const add = useCallback(
    (formData: todoFormValues) => {
      const nameTrimmed = formData.name.trim();
      const categoryTrimmed = formData.category.trim();
      const priorityTrimmed = formData.priority.trim();
      if (priorityTrimmed !== "low" && priorityTrimmed !== "medium" && priorityTrimmed !== "high") return;
      const scheduleTrimmed = formData.schedule.trim();
      const noteTrimmed = formData.note.trim();

      if (!nameTrimmed) return;
      if (!categoryTrimmed) return;
      if (!priorityTrimmed) return;
      if (!scheduleTrimmed) return;
      const priority: Priority = priorityTrimmed; 

      dispatch({
        type: "add",
        payload: {
          id: crypto.randomUUID(),
          name: nameTrimmed,
          category: categoryTrimmed,
          priority: priority,
          schedule: scheduleTrimmed,
          note: noteTrimmed,
          created_at: Date.now(),
          popUp: false,
          done: false,
        },
      });
    },
    [dispatch]
  );

  const edit = useCallback(
    (id: string, changes: TodoChanges) => {
      if (changes.name !== undefined) {
        const trimmed = changes.name.trim();
        if (!trimmed) return;
        changes = { ...changes, name: trimmed };
      }
      dispatch({ type: "edit", payload: { id, changes } });
    },
    [dispatch]
  );

  const addCat = useCallback(
    (category: string) => {
      const trimmed = category.trim();
      if (!trimmed) return;
      catDispatch({
        type: "add",
        payload: {
          id: crypto.randomUUID(),
          category: trimmed,
        },
      });
    },
    [catDispatch]
  );

  


  const remove = useCallback(
    (id: string) => {
      dispatch({ type: "remove", payload: id });
    },
    [dispatch]
  );

  const removeCat = useCallback(
    (id: string) => {
      catDispatch({ type: "remove", payload: id });
    },
    [catDispatch]
  );


const editCat = useCallback(
  (id: string, changes: CategoryChanges) => {
    const cat = catState.categories.find((c) => c.id === id);
    if (!cat) return;

    let normalizedChanges = changes;
    if (changes.category !== undefined) {
      const trimmed = changes.category.trim();
      if (!trimmed) return;
      normalizedChanges = { ...changes, category: trimmed };
    }

    catDispatch({ type: "edit", payload: { id, changes: normalizedChanges } });

    if (
      normalizedChanges.category !== undefined &&
      normalizedChanges.category !== cat.category
    ) {
      dispatch({
        type: "renameCategory",
        payload: {
          oldName: cat.category,
          newName: normalizedChanges.category,
        },
      });
    }
  },
  [catDispatch, dispatch, catState.categories]

);


  const toggle = useCallback(
    (id: string) => {
      dispatch({ type: "toggle", payload: id });
    },
    [dispatch]
  );

  const popup = useCallback(
    (id: string) => {
      dispatch({ type: "popup", payload: id });
    },
    [dispatch]
  );

  const clearCompleted = useCallback(() => {
    dispatch({ type: "clear" });
  }, [dispatch]);

  // --- Derived state ---

  const todayStr = new Date().toDateString();

  const stats = useMemo(() => {
    const total = state.todos.length;
    const totalCat = catState.categories.length;
    const completed = state.todos.filter((t) => t.done).length;

    const now = new Date();
    const nowTime = now.getTime();
    const today = startOfDay(now);

    let todayCount = 0;
    let outdatedCount = 0;
    let upcomingCount = 0;

    let nearestToday: Todo | null = null;
    let minTime = Infinity;

    for (const t of state.todos) {
      if (!t.schedule) continue;

      const d = new Date(t.schedule);
      const time = d.getTime();
      if (Number.isNaN(time)) continue;

      const dTime = startOfDay(d);

      if (dTime === today && time - nowTime >= 0) {
        todayCount++;
        if (!t.done && time >= nowTime && time < minTime) {
          minTime = time;
          nearestToday = t;
        }
      } else if (dTime < today || time - nowTime < 0) {
        outdatedCount++;
      } else {
        upcomingCount++;
      }
    }

    return {
      total,
      totalCat,
      completed,
      todayCount,
      outdatedCount,
      upcomingCount,
      nearestToday,
      active: total - completed,
    };
  }, [state.todos, catState.categories, todayStr, nowTick]);



  // Schedule a stats recompute when the nearest todo's time passes
  useEffect(() => {
    const nearest = stats.nearestToday;
    if (!nearest?.schedule) return;

    const targetTime = new Date(nearest.schedule).getTime();
    if (Number.isNaN(targetTime)) return;

    const delay = targetTime - Date.now();
    if (delay <= 0) {
      // Already past — recompute immediately
      setNowTick((t) => t + 1);
      return;
    }

    // Cap the delay — avoids setTimeout overflow for far-future todos
    const cappedDelay = Math.min(delay + 100, MAX_DELAY);

    const timer = setTimeout(() => {
      setNowTick((t) => t + 1);
    }, cappedDelay);

    return () => clearTimeout(timer);
  }, [stats.nearestToday?.id, stats.nearestToday?.schedule]);


  // Sorted todos (by relative day label, then by exact time)
  const sortedTodos = useMemo(() => {
    return [...state.todos].sort((a, b) => {
      const rankA = SCHEDULE_ORDER[getRelativeDayLabel(a.schedule)] ?? 99;
      const rankB = SCHEDULE_ORDER[getRelativeDayLabel(b.schedule)] ?? 99;

      if (rankA !== rankB) return rankA - rankB;

      const timeA = a.schedule ? new Date(a.schedule).getTime() : Infinity;
      const timeB = b.schedule ? new Date(b.schedule).getTime() : Infinity;
      return timeA - timeB;
    });
  }, [state.todos, todayStr]);

  const getFilteredTodos = useCallback(
    (query: string, filters: FilterCriteria) => {
      const q = query.trim().toLowerCase();

      return sortedTodos.filter((todo) => {
        if (q) {
          const matchesText =
            todo.name.toLowerCase().includes(q) ||
            todo.category.toLowerCase().includes(q) ||
            todo.note.toLowerCase().includes(q);
          if (!matchesText) return false;
        }

        if (
          filters.priority &&
          todo.priority.toLowerCase() !== filters.priority.toLowerCase()
        ) {
          return false;
        }

        if (filters.schedule) {
          const label = getRelativeDayLabel(todo.schedule);
          if (filters.schedule === "Nexts") {
            if (label !== "Tomorrow" && label !== "Next days") return false;
          } else if (label !== filters.schedule) {
            return false;
          }
        }

      // Status filter
       if (filters.status === "active" && todo.done) return false;
       if (filters.status === "done" && !todo.done) return false;
        return true;
      });
    },
    [sortedTodos]
  );

  return {
    todos: sortedTodos,
    getFilteredTodos,
    cats: catState.categories,
    stats,
    add,
    popup,
    edit,
    editCat,
    addCat,
    remove,
    removeCat,
    toggle,
    clearCompleted,
  };
}