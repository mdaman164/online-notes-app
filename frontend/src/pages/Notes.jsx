import { useEffect, useMemo, useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import toast from "react-hot-toast";

import api from "../services/api";
import authService from "../services/authService";
import Sidebar from "../components/Sidebar";
import ThemeToggle from "../components/ThemeToggle";

export default function Notes() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const urlFilter = searchParams.get("filter");

  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "General",
    tags: "",
  });

  /*
   * URL FILTER
   *
   * /notes?filter=all
   * /notes?filter=active
   * /notes?filter=pinned
   * /notes?filter=archived
   */

  const filter =
    urlFilter === "active" ||
    urlFilter === "pinned" ||
    urlFilter === "archived"
      ? urlFilter
      : "all";

  const changeFilter = (newFilter) => {
    setSearchParams({
      filter: newFilter,
    });
  };

  /*
   * LOAD NOTES
   */

  const loadNotes = async () => {
    try {
      setLoading(true);

      const [
        userResponse,
        notesResponse,
      ] = await Promise.all([
        authService.getCurrentUser(),
        api.get("/notes"),
      ]);

      setUser(userResponse.user);

      setNotes(
        notesResponse.data.notes || []
      );
    } catch (error) {
      console.error(
        "Notes Loading Error:",
        error
      );

      if (error.response?.status === 401) {
        authService.logout();

        toast.error(
          "Session expired. Please login again."
        );

        navigate("/login");

        return;
      }

      toast.error(
        error.response?.data?.message ||
          "Failed to load notes"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  /*
   * CATEGORIES
   */

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        notes.map(
          (note) =>
            note.category || "General"
        )
      ),
    ];

    return uniqueCategories.sort();
  }, [notes]);

  /*
   * FILTERED NOTES
   */

  const filteredNotes = useMemo(() => {
    const searchText =
      search.toLowerCase().trim();

    return notes
      .filter((note) => {
        if (filter === "active") {
          return !note.isArchived;
        }

        if (filter === "pinned") {
          return (
            note.isPinned &&
            !note.isArchived
          );
        }

        if (filter === "archived") {
          return note.isArchived;
        }

        return true;
      })
      .filter((note) => {
        if (category === "all") {
          return true;
        }

        return (
          (note.category || "General") ===
          category
        );
      })
      .filter((note) => {
        if (!searchText) {
          return true;
        }

        const title =
          note.title?.toLowerCase() || "";

        const content =
          note.content?.toLowerCase() || "";

        const noteCategory =
          note.category?.toLowerCase() || "";

        const tags = Array.isArray(note.tags)
          ? note.tags.join(" ").toLowerCase()
          : "";

        return (
          title.includes(searchText) ||
          content.includes(searchText) ||
          noteCategory.includes(searchText) ||
          tags.includes(searchText)
        );
      })
      .sort((a, b) => {
        if (
          a.isPinned &&
          !b.isPinned
        ) {
          return -1;
        }

        if (
          !a.isPinned &&
          b.isPinned
        ) {
          return 1;
        }

        return (
          new Date(
            b.updatedAt ||
              b.createdAt
          ) -
          new Date(
            a.updatedAt ||
              a.createdAt
          )
        );
      });
  }, [
    notes,
    search,
    filter,
    category,
  ]);

  /*
   * CREATE MODAL
   */

  const openCreateModal = () => {
    setEditingNote(null);

    setFormData({
      title: "",
      content: "",
      category: "General",
      tags: "",
    });

    setShowModal(true);
  };

  /*
   * EDIT MODAL
   */

  const openEditModal = (note) => {
    setEditingNote(note);

    setFormData({
      title: note.title || "",
      content: note.content || "",
      category:
        note.category || "General",
      tags: Array.isArray(note.tags)
        ? note.tags.join(", ")
        : "",
    });

    setShowModal(true);
  };

  /*
   * CLOSE MODAL
   */

  const closeModal = () => {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingNote(null);
  };

  /*
   * FORM CHANGE
   */

  const handleChange = (e) => {
    setFormData((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  /*
   * CREATE / UPDATE NOTE
   */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error(
        "Please enter note title"
      );

      return;
    }

    if (!formData.content.trim()) {
      toast.error(
        "Please enter note content"
      );

      return;
    }

    const tags = formData.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),

      content:
        formData.content.trim(),

      category:
        formData.category.trim() ||
        "General",

      tags,
    };

    try {
      setSaving(true);

      if (editingNote) {
        const response =
          await api.put(
            `/notes/${editingNote._id}`,
            payload
          );

        setNotes((current) =>
          current.map((note) =>
            note._id ===
            editingNote._id
              ? response.data.note
              : note
          )
        );

        toast.success(
          "Note updated successfully"
        );
      } else {
        const response =
          await api.post(
            "/notes",
            payload
          );

        setNotes((current) => [
          response.data.note,
          ...current,
        ]);

        toast.success(
          "Note created successfully"
        );
      }

      closeModal();
    } catch (error) {
      console.error(
        "Save Note Error:",
        error
      );

      toast.error(
        error.response?.data
          ?.message ||
          "Failed to save note"
      );
    } finally {
      setSaving(false);
    }
  };

  /*
   * DELETE
   */

  const handleDelete = async (id) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to permanently delete this note?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/notes/${id}`
      );

      setNotes((current) =>
        current.filter(
          (note) =>
            note._id !== id
        )
      );

      toast.success(
        "Note deleted successfully"
      );
    } catch (error) {
      console.error(
        "Delete Note Error:",
        error
      );

      toast.error(
        error.response?.data
          ?.message ||
          "Failed to delete note"
      );
    }
  };

  /*
   * PIN / UNPIN
   */

  const handlePin = async (id) => {
    try {
      const response =
        await api.patch(
          `/notes/${id}/pin`
        );

      setNotes((current) =>
        current.map((note) =>
          note._id === id
            ? response.data.note
            : note
        )
      );

      toast.success(
        response.data.message
      );
    } catch (error) {
      console.error(
        "Pin Error:",
        error
      );

      toast.error(
        error.response?.data
          ?.message ||
          "Failed to update pin"
      );
    }
  };

  /*
   * ARCHIVE / UNARCHIVE
   */

  const handleArchive = async (
    id
  ) => {
    try {
      const response =
        await api.patch(
          `/notes/${id}/archive`
        );

      setNotes((current) =>
        current.map((note) =>
          note._id === id
            ? response.data.note
            : note
        )
      );

      toast.success(
        response.data.message
      );
    } catch (error) {
      console.error(
        "Archive Error:",
        error
      );

      toast.error(
        error.response?.data
          ?.message ||
          "Failed to update archive"
      );
    }
  };

  /*
   * LOGOUT
   */

  const handleLogout = () => {
    authService.logout();

    toast.success(
      "Logged out successfully"
    );

    navigate("/login");
  };

  /*
   * STATISTICS
   */

  const totalNotes =
    notes.length;

  const activeNotes =
    notes.filter(
      (note) =>
        !note.isArchived
    ).length;

  const pinnedNotes =
    notes.filter(
      (note) =>
        note.isPinned &&
        !note.isArchived
    ).length;

  const archivedNotes =
    notes.filter(
      (note) =>
        note.isArchived
    ).length;

  /*
   * PAGE TITLE
   */

  const pageTitle =
    filter === "pinned"
      ? "Pinned Notes"
      : filter === "archived"
      ? "Archived Notes"
      : filter === "active"
      ? "Active Notes"
      : "All Your Notes";

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}

      <Sidebar user={user} />

      {/* MAIN */}

      <div className="dashboard-main">
        {/* TOPBAR */}

        <header className="dashboard-topbar">
          <div>
            <h2>My Notes</h2>

            <span>
              Create, organize and manage
              your notes
            </span>
          </div>

          <div className="topbar-actions">
            {/* DARK MODE */}

            <ThemeToggle />

            {/* REFRESH */}

            <button
              className="refresh-button"
              onClick={loadNotes}
              title="Refresh Notes"
            >
              🔄
            </button>

            {/* USER */}

            <div className="topbar-user">
              <div className="topbar-avatar">
                {user?.name
                  ?.charAt(0)
                  .toUpperCase() ||
                  "U"}
              </div>

              <div>
                <strong>
                  {user?.name}
                </strong>

                <small>
                  {user?.email}
                </small>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}

        <main className="dashboard-content">
          {/* PAGE HEADER */}

          <section className="notes-page-header">
            <div>
              <p className="welcome-small">
                YOUR WORKSPACE
              </p>

              <h1>
                {pageTitle}
              </h1>

              <p>
                Keep your ideas
                organized in one place.
              </p>
            </div>

            <button
              className="create-note-button"
              onClick={
                openCreateModal
              }
            >
              + Create New Note
            </button>
          </section>

          {/* MINI STATS */}

          <section className="notes-mini-stats">
            {/* TOTAL */}

            <button
              className={
                filter === "all"
                  ? "notes-mini-card active"
                  : "notes-mini-card"
              }
              onClick={() =>
                changeFilter("all")
              }
            >
              <span>📝</span>

              <div>
                <small>
                  Total Notes
                </small>

                <strong>
                  {totalNotes}
                </strong>
              </div>
            </button>

            {/* ACTIVE */}

            <button
              className={
                filter === "active"
                  ? "notes-mini-card active"
                  : "notes-mini-card"
              }
              onClick={() =>
                changeFilter(
                  "active"
                )
              }
            >
              <span>📂</span>

              <div>
                <small>
                  Active
                </small>

                <strong>
                  {activeNotes}
                </strong>
              </div>
            </button>

            {/* PINNED */}

            <button
              className={
                filter === "pinned"
                  ? "notes-mini-card active"
                  : "notes-mini-card"
              }
              onClick={() =>
                changeFilter(
                  "pinned"
                )
              }
            >
              <span>📌</span>

              <div>
                <small>
                  Pinned
                </small>

                <strong>
                  {pinnedNotes}
                </strong>
              </div>
            </button>

            {/* ARCHIVED */}

            <button
              className={
                filter ===
                "archived"
                  ? "notes-mini-card active"
                  : "notes-mini-card"
              }
              onClick={() =>
                changeFilter(
                  "archived"
                )
              }
            >
              <span>📦</span>

              <div>
                <small>
                  Archived
                </small>

                <strong>
                  {archivedNotes}
                </strong>
              </div>
            </button>
          </section>

          {/* SEARCH / FILTER */}

          <section className="notes-toolbar-new">
            {/* SEARCH */}

            <div className="notes-search-new">
              <span>🔍</span>

              <input
                type="text"
                placeholder="Search notes, content or tags..."
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
              />

              {search && (
                <button
                  onClick={() =>
                    setSearch("")
                  }
                  title="Clear Search"
                >
                  ×
                </button>
              )}
            </div>

            {/* CATEGORY */}

            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
              className="category-select"
            >
              <option value="all">
                All Categories
              </option>

              {categories.map(
                (item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                )
              )}
            </select>

            {/* CLEAR */}

            <button
              className="clear-filter-button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                changeFilter("all");
              }}
            >
              Clear
            </button>
          </section>

          {/* RESULTS */}

          <section className="notes-results">
            <div className="notes-results-header">
              <div>
                <h2>
                  {pageTitle}
                </h2>

                <p>
                  {filteredNotes.length}{" "}
                  {filteredNotes.length ===
                  1
                    ? "note"
                    : "notes"}{" "}
                  found
                </p>
              </div>
            </div>

            {/* LOADING */}

            {loading ? (
              <div className="notes-loading">
                <div className="loading-spinner"></div>

                <p>
                  Loading notes...
                </p>
              </div>
            ) : filteredNotes.length ===
              0 ? (
              /* EMPTY */

              <div className="notes-empty-new">
                <div>📝</div>

                <h3>
                  No notes found
                </h3>

                <p>
                  Try changing your
                  search or filter,
                  or create a new
                  note.
                </p>

                <button
                  className="create-note-button"
                  onClick={
                    openCreateModal
                  }
                >
                  + Create Note
                </button>
              </div>
            ) : (
              /* NOTES */

              <div className="notes-grid-new">
                {filteredNotes.map(
                  (note) => (
                    <article
                      className={`note-card-new ${
                        note.isPinned
                          ? "pinned"
                          : ""
                      }`}
                      key={
                        note._id
                      }
                    >
                      {/* CATEGORY */}

                      <div className="note-card-new-top">
                        <span className="note-category-new">
                          {note.category ||
                            "General"}
                        </span>

                        {note.isPinned && (
                          <span
                            title="Pinned"
                          >
                            📌
                          </span>
                        )}
                      </div>

                      {/* TITLE */}

                      <h3>
                        {note.title}
                      </h3>

                      {/* CONTENT */}

                      <p className="note-preview-new">
                        {note.content}
                      </p>

                      {/* TAGS */}

                      {note.tags
                        ?.length >
                        0 && (
                        <div className="note-tags-new">
                          {note.tags
                            .slice(
                              0,
                              4
                            )
                            .map(
                              (
                                tag,
                                index
                              ) => (
                                <span
                                  key={`${tag}-${index}`}
                                >
                                  #
                                  {tag}
                                </span>
                              )
                            )}
                        </div>
                      )}

                      {/* FOOTER */}

                      <div className="note-card-new-footer">
                        <small>
                          Updated{" "}
                          {new Date(
                            note.updatedAt ||
                              note.createdAt
                          ).toLocaleDateString()}
                        </small>

                        <div className="note-actions-new">
                          {/* PIN */}

                          <button
                            title={
                              note.isPinned
                                ? "Unpin"
                                : "Pin"
                            }
                            onClick={() =>
                              handlePin(
                                note._id
                              )
                            }
                          >
                            {note.isPinned
                              ? "📍"
                              : "📌"}
                          </button>

                          {/* EDIT */}

                          <button
                            title="Edit"
                            onClick={() =>
                              openEditModal(
                                note
                              )
                            }
                          >
                            ✏️
                          </button>

                          {/* ARCHIVE */}

                          <button
                            title={
                              note.isArchived
                                ? "Unarchive"
                                : "Archive"
                            }
                            onClick={() =>
                              handleArchive(
                                note._id
                              )
                            }
                          >
                            {note.isArchived
                              ? "📂"
                              : "📦"}
                          </button>

                          {/* DELETE */}

                          <button
                            title="Delete"
                            onClick={() =>
                              handleDelete(
                                note._id
                              )
                            }
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* CREATE / EDIT MODAL */}

      {showModal && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target ===
                e.currentTarget &&
              !saving
            ) {
              closeModal();
            }
          }}
        >
          <div className="note-modal">
            {/* MODAL HEADER */}

            <div className="modal-header">
              <div>
                <h2>
                  {editingNote
                    ? "Edit Note"
                    : "Create New Note"}
                </h2>

                <p>
                  Add your information
                  below.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={
                  closeModal
                }
                disabled={saving}
              >
                ×
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={
                handleSubmit
              }
            >
              {/* TITLE */}

              <div className="form-group">
                <label>
                  Title
                </label>

                <input
                  type="text"
                  name="title"
                  placeholder="Enter note title"
                  value={
                    formData.title
                  }
                  onChange={
                    handleChange
                  }
                  maxLength={200}
                />
              </div>

              {/* CATEGORY */}

              <div className="form-group">
                <label>
                  Category
                </label>

                <input
                  type="text"
                  name="category"
                  placeholder="Study, Work, Personal..."
                  value={
                    formData.category
                  }
                  onChange={
                    handleChange
                  }
                />
              </div>

              {/* CONTENT */}

              <div className="form-group">
                <label>
                  Content
                </label>

                <textarea
                  name="content"
                  rows="8"
                  placeholder="Write your note..."
                  value={
                    formData.content
                  }
                  onChange={
                    handleChange
                  }
                ></textarea>
              </div>

              {/* TAGS */}

              <div className="form-group">
                <label>
                  Tags
                </label>

                <input
                  type="text"
                  name="tags"
                  placeholder="react, javascript, bca"
                  value={
                    formData.tags
                  }
                  onChange={
                    handleChange
                  }
                />

                <small>
                  Separate tags with
                  commas.
                </small>
              </div>

              {/* BUTTONS */}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={
                    closeModal
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingNote
                    ? "Update Note"
                    : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}