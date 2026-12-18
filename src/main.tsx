import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from "react-router-dom";
import './index.css'
import App from './App.tsx'
import Home from "./App/Home";
import { ThemeProvider } from "./Context/ThemeContext"
import {UserProvider} from "./Context/UserContext";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
    <BrowserRouter>
    <UserProvider>
    <App />
    </UserProvider>
    </BrowserRouter>
   </ThemeProvider>
  </StrictMode>,
)
