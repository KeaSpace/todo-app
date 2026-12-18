import type {Todo,Category, AppNotification } from "../Type/Type";

const TODO_STORAGE_KEY = "todos";
const CAT_STORAGE_KEY = "categories";
const TODO_NOTIFICATION_KEY = "todo-notifications";

export function saveTodos(todos: Todo[]): void{
try{
localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
} catch (error){
//quotaExeedError, privateMode
console.error("[Storage] save failed")
}
}

export function saveNotifications(notification: AppNotification[]): void{
try{
localStorage.setItem(TODO_NOTIFICATION_KEY , JSON.stringify(notification));
} catch (err){
    console.error("[notifications] save failed:", err);

}
}


export function saveCategory(cats: Category[]): void{
try{
localStorage.setItem(CAT_STORAGE_KEY, JSON.stringify(cats));
} catch (error){
//quotaExeedError, privateMode
console.error("[Storage] save failed")
}
}

export function loadTodos(): Todo[]{
try{
const raw= localStorage.getItem(TODO_STORAGE_KEY);
if(!raw) return [];
const parsed: unknow = JSON.parse(raw);
if(!Array.isArray(parsed)) return [];
//guard
return parsed.filter(isTodo);
}
catch(error){
 console.error("[storage] load failed:", error);
 return [];
}
}


export function loadNotifications(): appNotification[]{
try {
    const raw = localStorage.getItem(TODO_NOTIFICATION_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isNotification);
  } catch {
    return [];
  }
}


export function loadCategory(): Category[]{
try{
const raw= localStorage.getItem(CAT_STORAGE_KEY);
if(!raw) return [];
const parsed: unknow = JSON.parse(raw);
if(!Array.isArray(parsed)) return [];
//guard
return parsed.filter(isCategory);
}
catch(error){
 console.error("[storage] load failed:", error);
 return [];
}
}

function isTodo(value: unknow): value is Todo {
if(typeof value !== "object" || value === null) return false;
const v = value as Record<string,unknow>;
return(
typeof v.id === "string" &&
typeof v.name === "string" &&
typeof v.created_at === "number" &&
typeof v.done === "boolean" &&
typeof v.schedule === "string" &&
typeof v.priority === "string" &&
typeof v.note === "string" &&
typeof v.category === "string"
)

}


function isNotification(value: unknown): value is AppNotification {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    (v.kind === "reminder" || v.kind === "weekly") &&
    typeof v.title === "string" &&
    typeof v.message === "string" &&
    typeof v.scheduledAt === "number" &&
    typeof v.expiresAt === "number" &&
    typeof v.read === "boolean" &&
    typeof v.createdAt === "number"
  );
}

function isCategory(value: unknow): value is Category {
if(typeof value !== "object" || value === null) return false;
const v = value as Record<string,unknow>;
return(
typeof v.id === "string" &&
typeof v.category === "string" 
)

}
