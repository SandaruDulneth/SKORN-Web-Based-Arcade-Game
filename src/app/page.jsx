import Link from "next/link";
import Shuffle from "@/components/ui/Shuffle";

const sections = [
  {
    title: "Leaderboard",
    detail: "Track top players and season rankings.",
    href: "/leaderboard",
    action: "View Scores",
  },
  {
    title: "Profile",
    detail: "Check your stats, recent matches, and progress.",
    href: "/profile",
    action: "Open Profile",
  },
  {
    title: "Game",
    detail: "Launch the match UI and prepare HeatGame API wiring.",
    href: "/game",
    action: "Enter Arena",
  },
];

export default function HomePage() {
  return (
    <div className="stack">
      <div className="home-title-wrap">
        <Shuffle
          className="home-title-shuffle"
          tag="h1"
          text="SKORN"
          triggerOnHover
        />
      </div>

      <section
        className="flex flex-col items-center pt-10 m-10"
        aria-label="Game menu"
      >
        {sections.map((section) => (
          <Link
            className="pixel-btn menu-btn m-10  "
            href={section.href}
            key={section.title}
          >
            <span className="text-lg p-3">{section.title}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
