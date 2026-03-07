"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export default function RetroModeSwitcher({ className = "" }) {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const current =
      document.documentElement.getAttribute("data-theme") || "light";
    setTheme(current);
    setMounted(true);
  }, []);

  const isDark = theme === "dark";

  const nextLabel = useMemo(() => {
    if (!mounted) return "...";
    return isDark ? "LIGHT" : "DARK";
  }, [mounted, isDark]);

  function toggleTheme() {
    const nextTheme = isDark ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  }

  return (
    <button
      type="button"
      className={cn("retro-icon-toggle", className)}
      onClick={toggleTheme}
      aria-label="Toggle light and dark mode"
      title={nextLabel}
    >
      {!mounted ? (
        "..."
      ) : isDark ? (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="retro-toggle-icon"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="m17.66 6.34 1.41-1.41" />
          <path d="m4.93 19.07 1.41-1.41" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="retro-toggle-icon"
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
        </svg>
      )}
    </button>
  );
}
