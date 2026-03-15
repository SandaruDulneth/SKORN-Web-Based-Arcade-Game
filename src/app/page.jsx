import Link from "next/link";
import Shuffle from "@/components/ui/Shuffle";

export default function HomePage() {
  return (
    <div className="stack">
      <div className="home-title-wrap mt-5">
        <Shuffle
          className="home-title-shuffle"
          tag="h1"
          text="SKORN"
          triggerOnHover
        />
      </div>

      <section
        className="home-cta-wrap"
        aria-label="Play game"
      >
        <Link className="pixel-btn menu-btn play-btn mt-10" href="/game">
          <span className="play-btn-label">PLAY</span>
        </Link>
      </section>
    </div>
  );
}
