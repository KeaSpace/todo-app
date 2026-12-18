import {createContext, useContext, useState, useEffect} from "react";


interface UserContextValue {
  user: string;
  setUser: React.Dispatch<React.SetStateAction<string>>;
}


const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) 
{
const [user, setUser] = useState(()=>{
return JSON.parse(localStorage.getItem("user")) || ""
});


useEffect(()=>{
if(user)
localStorage.setItem("user",JSON.stringify(user))
else
localStorage.removeItem("user")
},[user]);

return(
<UserContext.Provider value={{user,setUser}} >
{children}
</UserContext.Provider>
)
}

export function UseUser(): UserContextValue 
{
const ctx = useContext(UserContext);
  if (!ctx) throw new Error("UseUser must be used within UserProvider");
  return ctx;
}

