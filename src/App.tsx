import { useState,lazy,Suspense } from 'react'
import './App.css'
import LoginForm from "./Login/LoginForm";
import Home from "./App/Home";
const Categories = lazy(()=> import("./Pages/Categories"));
const TodoForm = lazy(()=> import("./Pages/TodoForm"));
const TodoList = lazy(()=> import("./Pages/TodoList"));
const Profile = lazy(()=> import("./Pages/Profile"));
import {UseUser} from "./Context/UserContext";
import {TodoProvider} from "./Context/TodoContext";
import Header from "./Components/Header";
import {Routes, Route} from "react-router-dom";
import {ErrorBoundary} from "./ErrorBoundary/ErrorBoundary";
import {useTheme} from "./Context/ThemeContext"
import {useTodos} from "./useTodo";
import {NotificationBell} from "./Notification/notificationBell";
import {DueSoonWatcher} from "./Components/DueSoonWatcher";
import { LoadingBars } from "./Components/LoadingBars";





function SubMain()
{


const {todos} = useTodos();
const { theme, toggleTheme } = useTheme();
const isDark = theme === "dark";

return(
<div className="fixed flex gap-3 items-center top-4 right-4 z-50 ">
<NotificationBell todos={todos} />
 <button
      onClick={toggleTheme}
      aria-label="Toggle Light and Dark Mode"
      className="flex items-center gap-2 rounded-full border border-gray-300 bg-white/80 px-3.5 py-2 text-sm font-medium text-gray-800 shadow-md backdrop-blur-sm transition hover:scale-105 active:scale-95 dark:border-gray-700 dark:bg-gray-900/80 dark:text-gray-100"
    >
      <span>{isDark ? "☀️" : "🌙"}</span>
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
</div>

)
}


function Main()
{
const {user} = UseUser();

return( 
<main className="min-h-screen bg-white dark:bg-slate-800 md:pl-24 lg:pr-24">

{user ? (
<ErrorBoundary>
<TodoProvider>
<DueSoonWatcher />
<SubMain/>
   <Suspense fallback={
   <LoadingBars
      fullscreen={true}
      height={60}
      width={12}
      color="#fff"
      pulseColor="#fffa"
      label="Loading page"
      className="!py-0"
    />
   }>   
   <Routes>
     <Route path="/" element={<Home/>}/>
     <Route path="/categories" element={<Categories/>}/>
     <Route path="/Add" element={<TodoForm/>}/>
     <Route path="/TodoList" element={<TodoList/>}/>
     <Route path="/Profile" element={<Profile/>}/>
   </Routes>
   </Suspense>
</TodoProvider>
</ErrorBoundary>
)
: (<LoginForm/>)}
</main>
  )
}


function App() {
return( 
<>
<Header/>
<Main />
</>
  )
}

export default App
