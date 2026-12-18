

import {UseUser} from "../Context/UserContext";



export default function Profile()
{
const {user, setUser} = UseUser();
return(
<section className="pt-24 p-8 pb-24 lg:pl-32 md:pl-32 flex flex-col gap-8">

<label
          htmlFor="profile-username"
          className=
            "font-medium dark:text-white"          
        >
          Username
        </label>

        <input
          maxLength={64}
          autoFocus
          autoComplete="off"
          id="profile-username"
          name="profile-username"
          value={user}          
          placeholder="username..."
          className=
           "dark:text-white p-4 border-gray-300 cursor-pointer p-3 rounded-md border-2 dark:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:focus-visible:outline-white focus-visible:outline-blue-600"
          readOnly
        />

<button onClick={()=>setUser(null)}
className=" border-2 rounded-md w-fit p-4 px-8 cursor-pointer border-red-600 border-red-600 text-red-600 hover:bg-red-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600" >
Logout</button>


</section>
)

}
