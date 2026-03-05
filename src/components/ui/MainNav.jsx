"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/", label: "HOME" },
  { href: "/leaderboard", label: "LEADERBOARD" },
  { href: "/game", label: "GAME" },
];

export default function MainNav() {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let active = true;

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
  }, []);

  return (
    <header className="main-header">
      <div className="logo-wrap">
        <span className="coin">●</span>
        <span className="logo-text">Game</span>
      </div>
      <nav className="main-nav" aria-label="Primary navigation">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link ${pathname === link.href ? "active" : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="header-right">
        {isLoading ? (
          <span className="auth-loading">...</span>
        ) : currentUser ? (
          <Link className="pixel-btn ghost nav-auth-btn" href="/profile">
            PROFILE
          </Link>
        ) : (
          <div className="auth-links">
            <Link className="pixel-btn ghost nav-auth-btn" href="/auth/signin">
              SIGN IN
            </Link>
            <Link className="pixel-btn nav-auth-btn" href="/auth/signup">
              SIGN UP
            </Link>
          </div>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
