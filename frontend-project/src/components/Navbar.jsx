import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  FileBarChart,
  LogOut,
  Menu,
  X,
  UserCircle,
} from "lucide-react";
import { useState } from "react";
import api from "../services/api";

function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // Logged-in user
  const user = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const logout = async () => {
    try {
      await api.get("/logout");

      sessionStorage.removeItem("user");

      navigate("/");
    } catch (err) {
      console.log("Logout error:", err);
    }
  };

  const navStyle = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
      isActive
        ? "bg-cyan-600 text-white shadow-md"
        : "text-slate-200 hover:bg-slate-800 hover:text-cyan-400"
    }`;

  const mobileNavStyle = ({ isActive }) =>
    `block px-4 py-3 rounded-lg transition-all ${
      isActive
        ? "bg-cyan-600 text-white"
        : "text-slate-200 hover:bg-slate-700"
    }`;

  return (
    <nav className="bg-slate-900 text-white shadow-lg fixed top-0 left-0 w-full z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-cyan-600 w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
              H
            </div>

            <div>
              <h1 className="font-bold text-xl">HRMS</h1>
              <p className="text-xs text-slate-400">
                Human Resource Management
              </p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2">

            <NavLink to="/dashboard" className={navStyle}>
              <LayoutDashboard size={18} />
              Dashboard
            </NavLink>

            <NavLink to="/employees" className={navStyle}>
              <Users size={18} />
              Employees
            </NavLink>

            <NavLink to="/departments" className={navStyle}>
              <Building2 size={18} />
              Departments
            </NavLink>

            <NavLink to="/positions" className={navStyle}>
              <Briefcase size={18} />
              Positions
            </NavLink>

            <NavLink to="/reports" className={navStyle}>
              <FileBarChart size={18} />
              Reports
            </NavLink>

            {/* Logged In User */}
            <div className="ml-4 flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-lg border border-slate-700">

              <UserCircle
                size={28}
                className="text-cyan-400"
              />

              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold text-white">
                  {user?.firstname
                    ? `${user.firstname} ${user.lastname || ""}`
                    : user?.username || "User"}
                </span>

                <span className="text-xs text-slate-400">
                  Logged In
                </span>
              </div>

            </div>

            {/* Logout */}
            <button
              onClick={logout}
              className="ml-2 flex items-center gap-2 px-4 py-2 rounded-lg text-red-400 hover:bg-red-500 hover:text-white transition-all"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 rounded hover:bg-slate-800"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-slate-800 border-t border-slate-700">

          {/* User Info */}
          <div className="flex items-center gap-3 p-4 border-b border-slate-700">

            <UserCircle
              size={34}
              className="text-cyan-400"
            />

            <div>
              <h3 className="font-semibold">
                {user?.firstname
                  ? `${user.firstname} ${user.lastname || ""}`
                  : user?.username || "User"}
              </h3>

              <p className="text-xs text-slate-400">
                Logged In
              </p>
            </div>

          </div>

          <div className="flex flex-col p-4 gap-2">

            <NavLink
              to="/dashboard"
              className={mobileNavStyle}
              onClick={() => setOpen(false)}
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/employees"
              className={mobileNavStyle}
              onClick={() => setOpen(false)}
            >
              Employees
            </NavLink>

            <NavLink
              to="/departments"
              className={mobileNavStyle}
              onClick={() => setOpen(false)}
            >
              Departments
            </NavLink>

            <NavLink
              to="/positions"
              className={mobileNavStyle}
              onClick={() => setOpen(false)}
            >
              Positions
            </NavLink>

            <NavLink
              to="/reports"
              className={mobileNavStyle}
              onClick={() => setOpen(false)}
            >
              Reports
            </NavLink>

            <button
              onClick={logout}
              className="text-left px-4 py-3 rounded-lg text-red-400 hover:bg-red-500 hover:text-white transition-all"
            >
              Logout
            </button>

          </div>

        </div>
      )}
    </nav>
  );
}

export default Navbar;