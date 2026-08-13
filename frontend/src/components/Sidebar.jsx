import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";

import authService from "../services/authService";

export default function Sidebar({ user }) {
  const navigate = useNavigate();
  const location = useLocation();

  const currentPath = location.pathname;
  const currentFilter = new URLSearchParams(
    location.search
  ).get("filter");

  const handleLogout = () => {
    authService.logout();

    toast.success("Logged out successfully");

    navigate("/login");
  };

  const isDashboardActive =
    currentPath === "/dashboard";

  const isNotesActive =
    currentPath === "/notes" &&
    (!currentFilter || currentFilter === "all");

  const isPinnedActive =
    currentPath === "/notes" &&
    currentFilter === "pinned";

  const isArchivedActive =
    currentPath === "/notes" &&
    currentFilter === "archived";

  return (
    <aside className="sidebar">
      {/* LOGO */}

      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          📝
        </div>

        <div>
          <h2>Online Notes</h2>
          <span>Workspace</span>
        </div>
      </div>

      {/* MENU */}

      <nav className="sidebar-menu">
        <p className="sidebar-label">
          MENU
        </p>

        {/* DASHBOARD */}

        <button
          className={`sidebar-item ${
            isDashboardActive ? "active" : ""
          }`}
          onClick={() =>
            navigate("/dashboard")
          }
        >
          <span>🏠</span>

          <span>Dashboard</span>
        </button>

        {/* ALL NOTES */}

        <button
          className={`sidebar-item ${
            isNotesActive ? "active" : ""
          }`}
          onClick={() =>
            navigate("/notes?filter=all")
          }
        >
          <span>📝</span>

          <span>My Notes</span>
        </button>

        {/* PINNED */}

        <button
          className={`sidebar-item ${
            isPinnedActive ? "active" : ""
          }`}
          onClick={() =>
            navigate("/notes?filter=pinned")
          }
        >
          <span>📌</span>

          <span>Pinned Notes</span>
        </button>

        {/* ARCHIVED */}

        <button
          className={`sidebar-item ${
            isArchivedActive ? "active" : ""
          }`}
          onClick={() =>
            navigate("/notes?filter=archived")
          }
        >
          <span>📦</span>

          <span>Archived</span>
        </button>
      </nav>

      {/* ACCOUNT */}

      <div className="sidebar-bottom">
        <p className="sidebar-label">
          ACCOUNT
        </p>

        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name
              ?.charAt(0)
              .toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">
            <strong>
              {user?.name || "User"}
            </strong>

            <span>
              {user?.email || ""}
            </span>
          </div>
        </div>

        {/* LOGOUT */}

        <button
          className="sidebar-item logout-item"
          onClick={handleLogout}
        >
          <span>🚪</span>

          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}