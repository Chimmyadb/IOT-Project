import "../../css/Navbar.css";

import {
  FaBell,
  FaChevronDown,
  FaBars
} from "react-icons/fa";

export default function Navbar({ toggleSidebar }) {

    const user = JSON.parse(localStorage.getItem("user"));

    return (

        <div className="navbar">

            {/* LEFT */}

            <div className="navbar-left">

                <button
                    className="menu-btn"
                    onClick={toggleSidebar}
                >
                    <FaBars />
                </button>

                <div>

                    <h1>
                        Welcome back, {user?.username || "Resident"} 👋
                    </h1>

                    <p>
                        Here's what's happening with your water today.
                    </p>

                </div>

            </div>

            {/* RIGHT */}

            <div className="navbar-right">

                {/* User */}

                <div className="profile">

                    <img
                        src={`https://ui-avatars.com/api/?name=${
                            user?.username || "Resident"
                        }&background=0ea5e9&color=fff`}
                        alt="profile"
                    />

                    <div>

                        <h4>
                            {user?.username || "Resident"}
                        </h4>

                        <p>
                            {user?.role || "Resident"}
                        </p>

                    </div>

                    <FaChevronDown />

                </div>

            </div>

        </div>

    );

}