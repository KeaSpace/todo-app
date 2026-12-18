import { useState, type ChangeEvent, type FormEvent } from "react";

import {UseUser} from "../Context/UserContext"
import type {FormValues} from "../Type/Type";
import clsx from "clsx";
import { useNavigate } from "react-router-dom";

interface FormErrors {
  username?: string;
}

export default function LoginForm()
{

const {setUser} = UseUser();
const [errors, setErrors] = useState<FormErrors | null>(null);
const navigate = useNavigate();
const [formData, setFormData] = useState<FormValues>(
{
username: '',
rememberMe: false,
}
)

const {username, rememberMe} = formData;

const handleChange = (e: ChangeEvent<HTMLInputElement>) =>{
const {name, value, type, checked} = e.target;
setFormData((prev) =>({
...prev, [name]: type === "checkbox" ? checked : value
}))

}

const handleErr = (): FormErrors => {
  const err: FormErrors = {};
  if (!username.trim()) err.username = "Invalid UserName";
  return err;
};

const handleSubmit = (e: FormEvent<HTMLFormElement>) =>{
e.preventDefault();
const err = handleErr();

if(Object.keys(err).length > 0){
setErrors(err);
return
}
setErrors(null);
setUser(username);
setFormData({ username: "", rememberMe: false });   

navigate("/");
}

return (
<div className="flex w-[100%]  min-h-[100vh] pl-32 justify-center items-center p-6">
<form aria-labelledby="login-heading" noValidate onSubmit={handleSubmit} 
className="
      shadow-[0px_0px_12px_rgba(0,0,0,0.15)] 
      shadow-[0px_0px_12px_rgba(255,255,255,0.4)] 
flex flex-col md:w-[70%] w-[100%] border-1 border-gray-300 dark:border-slate-700 rounded-md gap-4 p-4 py-12 justify-center items-start">
<h1 id="login-heading" className="text-[4vw] md:text-[2.2vw] dark:text-white mb-8 font-bold flex justify-center w-[100%]">Login Page</h1>
<label className="dark:text-white" htmlFor="username">Username</label>
<input
  autoFocus
  autoComplete="username"
  id="username"
  name="username"
  value={username}
  onChange={handleChange}
  placeholder="Input Your username here..."
  className={clsx(
    "dark:text-white border-2 dark:bg-slate-700 rounded-md p-4 w-full focus:outline-none focus-visible:outline-2",
    errors?.username
      ? "border-red-500 dark:border-red-500 focus-visible:outline-red-500 dark:focus-visible:outline-red-500"
      : "border-gray-300 dark:border-slate-700 focus-visible:outline-blue-600 dark:focus-visible:outline-white"
  )}
  required
  aria-required="true"
  aria-invalid={Boolean(errors?.username)}
  aria-describedby={errors?.username ? "username-error" : undefined}
/>
{errors?.username && <p id="username-error" role="alert" className="text-sm text-red-500">{errors?.username}</p>}
<input type="submit" value="Login"
className="border-2 border-blue-300 focus-visible:outline-blue-800 text-white font-bold bg-blue-500 active:scale-95 hover:bg-blue-600 rounded-md p-4 w-full"
/>
</form>
</div>
)

}
