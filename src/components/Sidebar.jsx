import { Link } from "react-router-dom";

import {
  FaTachometerAlt,
  FaWater,
  FaBell,
  FaUsers,
  FaSignOutAlt,
  FaFileAlt,
  FaMapMarkerAlt,
} from "react-icons/fa";

export default function Sidebar({ isOpen = true }) {

  if (!isOpen) {
    return null;
  }

  return (

    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <FaWater />
        </div>

        <div>
          <h2>Water System</h2>
          <p>GroundWater monitoring dashboard</p>
        </div>
      </div>

      {/* MENU */}
      <ul className="sidebar-menu">
        <li>
          <Link to="/admin" className="menu-link">
            <FaTachometerAlt />
            <span>Dashboard</span>
          </Link>
        </li>

        <li>
          <Link to="/water-quality" className="menu-link">
            <FaWater />
            <span>Water Quality</span>
          </Link>
        </li>

        <li>
          <Link to="/alerts" className="menu-link">
            <FaBell />
            <span>Alerts</span>
          </Link>
        </li>

        <li>
          <Link to="/residents" className="menu-link">
            <FaUsers />
            <span>Residents</span>
          </Link>
        </li>

        <li>
          <Link to="/wells" className="menu-link">
            <FaMapMarkerAlt />
            <span>Wells</span>
          </Link>
        </li>

        <li>
          <Link to="/reports" className="menu-link">
            <FaFileAlt />
            <span>Reports</span>
          </Link>
        </li>

        <li>
          <Link to="/profile-setting" className="menu-link">
            <FaFileAlt />
            <span>Profile Settings</span>
          </Link>
        </li>
      </ul>

      <div>
        <Link to="/" className="logout">
          <FaSignOutAlt />
          <span style={{ marginLeft: 8 }}>Logout</span>
        </Link>
      </div>

    </div>

  );

}
