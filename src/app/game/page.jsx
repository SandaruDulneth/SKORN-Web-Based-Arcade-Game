import AsteroidShooterGame from "@/components/game/AsteroidShooterGame";

export default function GamePage() {
  return (
    <div className="stack">
      <section className="pixel-panel hero-panel">
        <p className="eyebrow">TASK MODE</p>
        <h1>Asteroid Shooter Mission</h1>
        <p>
          Shoot moving asteroids with the sweeping crosshair. When bullets run
          out, solve a Heart puzzle to reload and continue.
        </p>
      </section>

      <AsteroidShooterGame />
    </div>
  );
}
