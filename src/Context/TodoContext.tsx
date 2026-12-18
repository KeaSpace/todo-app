import {createContext, useContext, useReducer,useRef, useEffect, type ReactNode} from "react";
import {todoReducer, initialState, categoryReducer,initialCategoryState} from "../TodoReducer";
import  type {TodoContextValue, TodoProviderProps} from "../Type/Type";
import {loadTodos, saveTodos, loadCategory, saveCategory} from "../Storage/Storage";

const TodoContext = createContext<TodoContextValue | null>(null);


export function TodoProvider({children}:TodoProviderProps){
const [state,dispatch] = useReducer(todoReducer, initialState);
const [catState,catDispatch] = useReducer(categoryReducer, initialCategoryState)

const loadedRef = useRef(false);
const catLoadedRef= useRef(false);

//load once on mount
useEffect(()=>
{
//load categories
if(catLoadedRef.current) return;
catLoadedRef.current = true;

const cat = loadCategory();
if(cat.length > 0){
catDispatch({type: "replace",payload: cat})
}
},[]);

useEffect(() => {
  if (loadedRef.current) return;
  loadedRef.current = true;
  const todos = loadTodos();
  if (todos.length > 0) dispatch({ type: "replace", payload: todos });
}, []);

//save on every chage
useEffect(()=>{
if(!loadedRef.current) return;
saveTodos(state.todos);
},[state.todos])

//save category
useEffect(()=>{
if(!catLoadedRef.current) return;
saveCategory(catState.categories);
},[catState.categories])


return(
<TodoContext.Provider value={{state,dispatch,catState,catDispatch}} >
{children}
</TodoContext.Provider>
)
}


export function useTodo(): TodoContextValue {
const ctx = useContext(TodoContext);
if(!ctx) {
throw new Error("useTodo must be used within a Todoprovider");
}
return ctx;
}


