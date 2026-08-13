import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import authService from "../services/authService";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import ThemeToggle from "../components/ThemeToggle";

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const [userResponse, notesResponse] = await Promise.all([
        authService.getCurrentUser(),
        api.get("/notes"),
      ]);

      setUser(userResponse.user);
      setNotes(notesResponse.data.notes || []);
    } catch (error) {
      console.error("Dashboard Error:", error);

      if (error.response?.status === 401) {
        authService.logout();

        toast.error("Session expired. Please login again.");

        navigate("/login");
        return;
      }

      toast.error(
        error.response?.data?.message ||
          "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const totalNotes = notes.length;

  const activeNotes = notes.filter(
    (note) => !note.isArchived
  ).length;

  const pinnedNotes = notes.filter(
    (note) => note.isPinned
  ).length;

  const archivedNotes = notes.filter(
    (note) => note.isArchived
  ).length;

  const recentNotes = notes
    .filter((note) => !note.isArchived)
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt)
    )
    .slice(0, 6);

  return (
    <div className="dashboard-layout">
      <Sidebar user={user} />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <h2>Dashboard</h2>

            <span>
              Manage your notes and ideas
            </span>
          </div>

          <div className="topbar-actions">
            <ThemeToggle />

            <button
              className="refresh-button"
              onClick={loadDashboard}
              title="Refresh Dashboard"
            >
              🔄
            </button>

            <div className="topbar-user">
              <div className="topbar-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user?.name}</strong>
                <small>{user?.email}</small>
              </div>
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <section className="dashboard-welcome">
            <div>
              <p className="welcome-small">
                Welcome back 👋
              </p>

              <h1>
                Hello, {user?.name?.split(" ")[0]}
              </h1>

              <p>
                Here's what's happening with your notes today.
              </p>
            </div>

            <button
              className="create-note-button"
              onClick={() => navigate("/notes")}
            >
              + Create New Note
            </button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-icon">📝</div>

              <div className="stat-card-info">
                <span>Total Notes</span>
                <h3>{totalNotes}</h3>
                <small>All your notes</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon">📂</div>

              <div className="stat-card-info">
                <span>Active Notes</span>
                <h3>{activeNotes}</h3>
                <small>Currently active</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon">📌</div>

              <div className="stat-card-info">
                <span>Pinned Notes</span>
                <h3>{pinnedNotes}</h3>
                <small>Important notes</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon">📦</div>

              <div className="stat-card-info">
                <span>Archived</span>
                <h3>{archivedNotes}</h3>
                <small>Stored notes</small>
              </div>
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-header">
              <div>
                <h2>Recent Notes</h2>
                <p>Your latest active notes</p>
              </div>

              <button
                onClick={() =>
                  navigate("/notes?filter=all")
                }
              >
                View All →
              </button>
            </div>

            {recentNotes.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty-icon">
                  📝
                </div>

                <h3>No notes yet</h3>

                <p>
                  Start by creating your first note.
                </p>

                <button
                  className="create-note-button"
                  onClick={() => navigate("/notes")}
                >
                  Create First Note
                </button>
              </div>
            ) : (
              <div className="dashboard-notes-grid">
                {recentNotes.map((note) => (
                  <article
                    className={`dashboard-note-card ${
                      note.isPinned
                        ? "dashboard-note-pinned"
                        : ""
                    }`}
                    key={note._id}
                    onClick={() =>
                      navigate("/notes?filter=all")
                    }
                  >
                    <div className="dashboard-note-header">
                      <h3>{note.title}</h3>

                      {note.isPinned && (
                        <span>📌</span>
                      )}
                    </div>

                    <p>
                      {note.content?.length > 100
                        ? `${note.content.substring(
                            0,
                            100
                          )}...`
                        : note.content}
                    </p>

                    <div className="dashboard-note-footer">
                      <span>
                        {note.category || "General"}
                      </span>

                      <small>
                        {new Date(
                          note.updatedAt || note.createdAt
                        ).toLocaleDateString()}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}