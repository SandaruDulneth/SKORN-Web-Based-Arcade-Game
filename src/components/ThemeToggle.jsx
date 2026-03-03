"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
      const current =
          document.documentElement.getAttribute("data-theme") || "light";
    setTheme(current);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  return (
    <button
      className="pixel-btn"
      onClick={toggleTheme}
      type="button"
      aria-label="Toggle light and dark mode"
    >
      {!mounted ? "..." : theme === "dark" ? "LIGHT" : "DARK"}
    </button>
  );
}
