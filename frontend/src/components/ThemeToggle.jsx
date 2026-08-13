import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <button
      className="theme-toggle"
      onClick={toggleTheme}
      title={
        darkMode
          ? "Switch to Light Mode"
          : "Switch to Dark Mode"
      }
    >
      {darkMode ? "☀️" : "🌙"}
    </button>
  );
}