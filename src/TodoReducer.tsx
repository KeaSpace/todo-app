
import type {TodoState, TodoAction, CategoryState, CategoryAction} from "./Type/Type";

export const initialState: TodoState = {todos: []};
export const initialCategoryState: CategoryState = {categories: []};

export function todoReducer(state: TodoState, action: TodoAction):TodoState {
switch(action.type){

case "add":
return {...state,todos: [...state.todos,action.payload]}

case "edit":
  return {
    ...state,
    todos: state.todos.map((t) =>
      t.id === action.payload.id
        ? { ...t, ...action.payload.changes }   // merge changes
        : t
    ),
  };
case "remove":
return {...state, todos: state.todos.filter((todo)=>
todo.id !== action.payload 
)
}

case "toggle" :
return {...state, todos: state.todos.map((todo)=>
todo.id === action.payload ? {...todo, done: !todo.done} : todo
)
}

case "popup" :
return {...state, todos: state.todos.map((todo)=>
todo.id === action.payload ? {...todo, popUp: true} : todo
)
}

case "replace" :
return {...state, todos: action.payload}


case "renameCategory":
  return {
    ...state,
    todos: state.todos.map((t) =>
      t.category === action.payload.oldName
        ? { ...t, category: action.payload.newName }
        : t
    ),
  }

case "clear":
return{...state, todos: state.todos.filter((todo)=>
!todo.done
)
}

default: {
 // Exhaustiveness check — if you add a new action type
      // and forget to handle it, this line fails to compile.
const _exhaustive: never = action;
return state;
}


}

}




export function categoryReducer(catState: CategoryState, action: CategoryAction):CategoryState {
switch(action.type){

case "add":
return {...catState,categories: [...catState.categories,action.payload]}

case "replace" :
return {...catState, categories: action.payload}

case "remove":
return {...catState, categories: catState.categories.filter((cat)=>
cat.id !== action.payload 
)
}

case "edit":                                          // 👈 NEW
      return {
        ...catState,
        categories: catState.categories.map((cat) =>
          cat.id === action.payload.id
            ? { ...cat, ...action.payload.changes }
            : cat
        ),
      };


default: {
 // Exhaustiveness check — if you add a new action type
      // and forget to handle it, this line fails to compile.
const _exhaustive: never = action;
return catState;
}


}

}