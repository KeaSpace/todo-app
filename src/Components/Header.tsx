import { NavLink } from "react-router-dom";
import {useTheme} from "../Context/ThemeContext"

import clsx from "clsx";
import {
  FiHome,
  FiGrid,
  FiPlusSquare,
  FiCheckSquare,
  FiUser,
} from "react-icons/fi";

export default function Header() {
  // Preload lazy-loaded routes on hover or keyboard focus
  const preloadCategories = () => {
    import("../Pages/Categories");
  };

  const preloadAddTodo = () => {
    import("../Pages/TodoForm");
  };

  const preloadTodoList = () => {
    import("../Pages/TodoList");
  };

  const preloadProfile = () => {
    import("../Pages/Profile");
  };


const {theme, toggleTheme} = useTheme();
 const isDark = theme === "dark";

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    clsx(
      "group flex flex-col items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600",
      isActive
        ? "text-blue-500 dark:text-white dark:bg-blue-500 rounded-md h-16 outline-offset-2 outline-white outline-2 font-semibold"
        : "text-gray-700 dark:text-white h-16 hover:text-gray-400"
    );

  return (
    <nav
      aria-label="Main navigation"
      className="bg-white dark:bg-slate-800 
      shadow-[0px_-8px_12px_rgba(0,0,0,0.15)] 
      md:shadow-[8px_0px_12px_rgba(0,0,0,0.15)] dark:md:shadow-[4px_0px_12px_rgba(255,255,255,0.4)]
      lg:shadow-[8px_0px_12px_rgba(0,0,0,0.15)] dark:lg:shadow-[4px_0px_12px_rgba(255,255,255,0.4)]
      grid grid-cols-5 sm:grid-cols-5 md:grid-cols-1 lg:grid-cols-1 border-t-2 md:border-r-2 md:border-t-0 lg:border-r-1 lg:border-t-0 
      border-gray-200 dark:border-slate-700 lg:dark:border-slate-700 fixed w-full md:w-24 lg:w-24 md:min-h-screen lg:min-h-screen bottom-0 md:top-0 lg:top-0 z-50 p-4 gap-4"
    >
      <NavLink to="/" end className={navLinkClass}>
        <FiHome size={24}  aria-hidden="true" />
        <span className="text-xs sm:text-sm">Home</span>
      </NavLink>

      <NavLink
        to="/categories"
        className={navLinkClass}
        onMouseEnter={preloadCategories}
        onFocus={preloadCategories}
      >
        <FiGrid size={24}  aria-hidden="true" />
        <span className="text-xs sm:text-sm">Cat</span>
      </NavLink>

      <NavLink
        to="/Add"
        className={navLinkClass}
        onMouseEnter={preloadAddTodo}
        onFocus={preloadAddTodo}
      >
        <FiPlusSquare  size={28} aria-hidden="true" />
        <span className="text-xs sm:text-sm">Add</span>
      </NavLink>

      <NavLink
        to="/TodoList"
        className={navLinkClass}
        onMouseEnter={preloadTodoList}
        onFocus={preloadTodoList}
      >
        <FiCheckSquare size={24} aria-hidden="true" />
        <span className="text-xs sm:text-sm">To-Do</span>
      </NavLink>

      <NavLink to="/profile" className={navLinkClass}
       onMouseEnter={preloadProfile}
        onFocus={preloadProfile}>
        <FiUser size={24}  aria-hidden="true" />
        <span className="text-xs sm:text-sm">Profile</span>
      </NavLink>
    </nav>
  );
}
