import { useEffect, useState } from "react";
import { FaBars } from "react-icons/fa";
import "./Navbar.css";

export default function Navbar({
    toggleSidebar,
    sidebarOpen,
}) {

    const [user,setUser]=useState({});

    useEffect(()=>{

        const data=JSON.parse(localStorage.getItem("user"));

        if(data){

            setUser(data);

        }

    },[]);

    const displayName=user.username || "Guest";

    const displayRole=user.role || "";

    const [menuOpen, setMenuOpen] = useState(false);

    return(

        <div className="navbar">

            <div className="navbar-left">

                <button
                    className="navbar-toggle"
                    onClick={toggleSidebar}
                >
                    <FaBars/>
                </button>

                <h2>
                    Water Quality Monitoring System
                </h2>

            </div>

                <div className="user-section">

                <div className="user-info">

                    <h4>{displayName}</h4>

                    <span>{displayRole}</span>

                </div>

                <div className="user-avatar" onClick={() => setMenuOpen((s) => !s)}>

                    {displayName.charAt(0).toUpperCase()}

                </div>

                {menuOpen && (
                    <div className="user-menu">
                        <a href="/profile-setting">Profile</a>
                        <a href="/">Logout</a>
                    </div>
                )}

            </div>

        </div>

    );

}