import { Outlet } from "react-router";
import NavBar from "./Navbar";  

const HomeLayout=()=>{
    return (
            <>
               <NavBar/>
               <Outlet/>
            
            </>
     
    ) 

}

export default HomeLayout;