import AsteroidShooterGame from "@/components/game/AsteroidShooterGame";

export default function GamePage() {
  return (
    <div className="game-page-layout">
      <aside className="game-description-panel">
        <div className="pixel-panel game-description-card">
          <p>
            Blast as many asteroids as you can before your ammo runs out.
          </p>
          <p>
            When you hit zero bullets, solve the Heart puzzle correctly to
            reload and stay alive.
          </p>
          <p>
            A wrong puzzle answer ends the run, so aim carefully and protect
            your score.
          </p>
        </div>
      </aside>

      <div className="game-stage-wrap">
        <AsteroidShooterGame />
      </div>
    </div>
  );
}
