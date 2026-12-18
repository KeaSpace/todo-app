import React, { type ReactNode } from 'react';


export type NotificationKind = "reminder" | "weekly";
export interface AppNotification {
id: string;
kind: NotificationKind;
todoId?: string;
title: string;
message: string;
/** the todo's schedule time (or the weekly window end) */
scheduledAt: number;
/** when the notification should be removed (scheduledAt + some buffer) */
expiresAt: number;
/** whether the user has seen it */
read: boolean;
/** when the notification was created */
createdAt: number;
}


export interface NotificationState {
  notifications: AppNotification[];
hydrated: boolean;
}

export type NotificationAction =
  | { type: "hydrate"; payload: AppNotification[] }
  | { type: "enqueue"; payload: AppNotification }
  | { type: "markRead"; payload: string }
  | { type: "markAllRead" }
  | { type: "remove"; payload: string }
  | { type: "syncWeekly"; payload: { id: string; message: string } }
  | { type: "pruneExpired"; payload: number };   // now



export type TodoStatus = "active" | "done" | null;

export interface FilterCriteria {
  priority: string | null;
  schedule: string | null;
  status: TodoStatus;     
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}


export type Theme = "light" | "dark";

export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}


export interface Category {
id: string;
category: string;
}


export interface CategoryState{
categories: Category[];
}

export type Priority = "high" | "medium" | "low";


export interface Todo {
id: string;
name: string;
category: string;
priority: Priority;
schedule?: string;
note?: string;
created_at: number;
popUp: boolean;
done: boolean;
}


export interface TodoState {
todos: Todo[];
}

export type TodoChanges = Partial<
  Pick<Todo, "name" | "category" | "priority" | "schedule" | "note" | "done">
>;

export type CategoryChanges = Partial<Pick<Category, "category">>;


export type TodoAction = 
  | { type: "add"; payload: Todo }
  | { type: "remove"; payload: string }
  | { type: "toggle"; payload: string }
  | { type: "replace"; payload: Todo[]}
  | { type: "popup";payload: string }
  | { type: "edit"; payload: { id: string; changes: TodoChanges } }
  | { type: "renameCategory"; payload: { oldName: string; newName: string } }
  | { type: "clear" };


export type CategoryAction = 
  | { type: "add"; payload: Category }
  | { type: "replace"; payload: Category[]}
  | { type: "edit"; payload: { id: string; changes: CategoryChanges } };   // 👈 NEW
  | { type: "remove"; payload: string };



export interface FormValues {
username: string;
rememberMe: boolean;
}

export interface CatFormErrors {
category?: string;
}

export interface catFormValues {
category: string;
}

export interface todoFormValues{
name: string;
category: string;
priority: string;
schedule:string;
note?:string;
}

export interface todoFormErrors{
name?:  string;
category?: string;
priority?: string ;
schedule?: string;
}


export interface TodoProviderProps {
children: ReactNode;
}


export interface TodoContextValue {
state: TodoState;
dispatch: React.Dispatch<TodoAction>;
catState: CategoryState;
catDispatch: React.Dispatch<CategoryAction>;
}

