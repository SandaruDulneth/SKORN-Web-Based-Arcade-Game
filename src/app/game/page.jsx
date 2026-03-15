"use client";

import { useMemo, useState } from "react";
import AsteroidShooterGame from "@/components/game/AsteroidShooterGame";
import Counter from "@/components/ui/Counter";
import { INITIAL_BULLETS } from "@/lib/game/asteroidEngine";

function getCounterPlaces(value) {
  if (value >= 1000) return [1000, 100, 10, 1];
  if (value >= 100) return [100, 10, 1];
  if (value >= 10) return [10, 1];
  return [1];
}

export default function GamePage() {
  const [stats, setStats] = useState({
    bullets: INITIAL_BULLETS,
    destroyed: 0,
  });

  const ammoPlaces = useMemo(() => getCounterPlaces(stats.bullets), [stats.bullets]);
  const destroyedPlaces = useMemo(
    () => getCounterPlaces(stats.destroyed),
    [stats.destroyed],
  );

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
          <div className="game-kpi-grid">
            <article className="game-kpi-card">
              <div className="game-kpi-label">
                <img
                  alt=""
                  aria-hidden="true"
                  className="game-kpi-icon"
                  src="/bullets.png"
                />
                <span>Ammo</span>
              </div>
              <Counter
                value={stats.bullets}
                fontSize={38}
                gap={4}
                horizontalPadding={0}
                padding={4}
                places={ammoPlaces}
                textColor="var(--text-main)"
                fontWeight={700}
                gradientHeight={0}
                counterStyle={{ alignItems: "center", paddingRight: 0 }}
                digitStyle={{ width: "0.9ch" }}
                containerStyle={{ width: "100%" }}
              />
            </article>
            <article className="game-kpi-card game-kpi-card-accent">
              <div className="game-kpi-label">
                <img
                  alt=""
                  aria-hidden="true"
                  className="game-kpi-icon"
                  src="/explode.png"
                />
                <span>Destroyed</span>
              </div>
              <Counter
                value={stats.destroyed}
                fontSize={38}
                gap={4}
                horizontalPadding={0}
                padding={4}
                places={destroyedPlaces}
                textColor="var(--text-main)"
                fontWeight={700}
                gradientHeight={0}
                counterStyle={{ alignItems: "center", paddingRight: 0 }}
                digitStyle={{ width: "0.9ch" }}
                containerStyle={{ width: "100%" }}
              />
            </article>
          </div>
        </div>
      </aside>

      <div className="game-stage-wrap">
        <AsteroidShooterGame onStatsChange={setStats} />
      </div>
    </div>
  );
}
