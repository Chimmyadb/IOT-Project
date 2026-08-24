import "../../css/Sidebar.css";
import { NavLink, useNavigate } from "react-router-dom";

import {
  FaHome,
  FaTint,
  FaWater,
  FaHistory,
  FaBell,
  FaExclamationCircle,
  FaLightbulb,
  FaUserCog,
  FaSignOutAlt,
} from "react-icons/fa";

export default function Sidebar({ isOpen }) {

  const navigate = useNavigate();

  const logout = () => {

    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

    navigate("/");

  };

  return (

    <div className={`sidebar ${isOpen ? "" : "collapsed"}`}>

      {/* LOGO */}

      <div className="sidebar-logo">

        <div className="logo-icon">
          💧
        </div>

        <div>
          <h2>Water Quality</h2>
          <p>Monitoring System</p>
        </div>

      </div>

      {/* MENU */}

      <ul className="sidebar-menu">

        <li>
          <NavLink
            to="/resident"
            className={({isActive}) =>
              isActive ? "menu-link active" : "menu-link"
            }
          >
            <FaHome />
            <span>Dashboard</span>
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/live-readings"
            className={({isActive}) =>
              isActive ? "menu-link active" : "menu-link"
            }
          >
            <FaWater />
            <span>Live Readings</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/history"
            className={({isActive}) =>
              isActive ? "menu-link active" : "menu-link"
            }
          >
            <FaHistory />
            <span>Water Quality History</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/resident-alerts"
            className={({isActive}) =>
              isActive ? "menu-link active" : "menu-link"
            }
          >
            <FaBell />
            <span>Alerts & Notifications</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/profile"
            className={({isActive}) =>
              isActive ? "menu-link active" : "menu-link"
            }
          >
            <FaUserCog />
            <span>Profile Settings</span>
          </NavLink>
        </li>

        <li
          className="logout"
          onClick={logout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </li>

      </ul>

      {/* BOTTOM CARD */}

      <div className="sidebar-card">

        <h3>Safe Water, Better Life</h3>

        <p>
          Your health is our priority.
          
        </p>

      </div>

    </div>

  );

}