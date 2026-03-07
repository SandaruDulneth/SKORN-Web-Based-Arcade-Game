"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import PillNav from "./PillNav";

export default function MainNav() {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [theme, setTheme] = useState("light");

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    let active = true;
    setIsLoading(true);

    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (!active) return;
        setCurrentUser(payload?.user || null);
      })
      .catch(() => {
        if (!active) return;
        setCurrentUser(null);
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally re-fetch on pathname change
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => {
      setTheme(root.getAttribute("data-theme") || "light");
    };

    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  const navItems = useMemo(
    () => [
      { href: "/", label: "HOME" },
      { href: "/leaderboard", label: "LEADERBOARD" },
      { href: "/game", label: "GAME" },
    ],
    [],
  );

  const isDark = theme === "dark";

  const setThemeMode = (nextTheme) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  return (
    <header className="pill-nav-shell">
      <div className="pill-nav-wrap">
        <PillNav
          showLogo={false}
          items={navItems}
          activeHref={pathname}
          baseColor={isDark ? "#101a26" : "#f7f9fc"}
          pillColor={isDark ? "#d6ad3f" : "#22a3ea"}
          pillTextColor={isDark ? "#1c1604" : "#ffffff"}
          hoveredPillTextColor={isDark ? "#d6ad3f" : "#153a61"}
          className="pill-nav-component"
          initialLoadAnimation={false}
        />
      </div>

      <div className="pill-nav-controls">
        {isLoading ? (
          <span className="auth-loading">...</span>
        ) : (
          <Link
            href={currentUser ? "/profile" : "/auth/signin"}
            className="theme-icon-btn auth-icon-btn"
            aria-label={currentUser ? "Open profile" : "Sign in"}
            title={currentUser ? "Profile" : "Sign In"}
          >
            {currentUser ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-labelledby="profile-icon">
                <title id="profile-icon">Profile</title>
                <path d="M20 21a8 8 0 0 0-16 0" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-labelledby="signin-icon">
                <title id="signin-icon">Sign in</title>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            )}
          </Link>
        )}

        <div className="pill-nav-theme">
          <div className="theme-icon-switch">
            <button
              className={`theme-icon-btn ${theme === "light" ? "active" : ""}`}
              onClick={() => setThemeMode("light")}
              type="button"
              aria-label="Switch to light mode"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-labelledby="light-mode-icon">
                <title id="light-mode-icon">Light mode</title>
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
            </button>

            <button
              className={`theme-icon-btn ${theme === "dark" ? "active" : ""}`}
              onClick={() => setThemeMode("dark")}
              type="button"
              aria-label="Switch to dark mode"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-labelledby="dark-mode-icon">
                <title id="dark-mode-icon">Dark mode</title>
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
