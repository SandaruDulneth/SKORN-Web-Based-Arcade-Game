"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/", label: "HOME" },
  { href: "/leaderboard", label: "LEADERBOARD" },
  { href: "/profile", label: "PROFILE" },
  { href: "/game", label: "GAME" },
];

export default function MainNav() {
  const pathname = usePathname();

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
      <ThemeToggle />
    </header>
  );
}
