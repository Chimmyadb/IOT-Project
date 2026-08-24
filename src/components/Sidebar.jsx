import { Link } from "react-router-dom";

import {
  FaTachometerAlt,
  FaWater,
  FaBell,
  FaUsers,
  FaSignOutAlt,
  FaFileAlt,
} from "react-icons/fa";

export default function Sidebar({ isOpen = true }) {

  if (!isOpen) {
    return null;
  }

  return (

    <div className="w-64 min-h-screen bg-cyan-900 text-white p-6 shadow-2xl sidebar-wrapper">
      <div className="mb-10 border-b border-cyan-700/80 pb-5">
        <div className="flex items-center gap-3 rounded-2xl bg-cyan-800/40 p-3 ring-1 ring-cyan-600/30">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 text-xl text-white shadow-lg shadow-cyan-950/30">
            <FaWater />
          </div>

          <div className="min-w-0">
            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
              Water Quality
            </p>
            <h1 className="text-xl font-extrabold tracking-wide text-white">
              Water System
            </h1>
            <p className="text-xs text-cyan-200/80">
              Smart monitoring dashboard
            </p>
          </div>
        </div>
      </div>

      {/* MENU */}
      <nav className="space-y-3">

        <Link
          to="/admin"
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-cyan-800 transition"
        >
          <FaTachometerAlt />
          Dashboard
        </Link>

        <Link
          to="/water-quality"
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-cyan-800 transition"
        >
          <FaWater />
          Water Quality
        </Link>

        <Link
          to="/alerts"
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-cyan-800 transition"
        >
          <FaBell />
          Alerts
        </Link>

        <Link
          to="/residents"
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-cyan-800 transition"
        >
          <FaUsers />
          Residents
        </Link>
        <Link
          to="/reports"
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-cyan-800 transition"
        >
          <FaFileAlt />
          Reports
        </Link>

       <Link
          to="/profile-setting"
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-cyan-800 transition"
        >
          <FaFileAlt />
          Profile Settings
        </Link>

        <Link
          to="/"
          className="flex items-center gap-3 p-3 rounded-xl text-red-400 hover:bg-red-500 hover:text-white transition mt-10"
        >
          <FaSignOutAlt />
          Logout
        </Link>

      </nav>

    </div>

  );

}
