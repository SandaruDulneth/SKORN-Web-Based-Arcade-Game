"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  asteroidStyle,
  createAsteroid,
  distanceSquared,
  INITIAL_BULLETS,
  MAX_ASTEROIDS,
  SPAWN_MS,
} from "@/lib/game/asteroidEngine";
import {
  claimHeartPuzzleReward,
  createHeartPuzzleSession,
} from "@/lib/game/heartGameClient";

function nextAsteroidId(counterRef) {
  counterRef.current += 1;
  return counterRef.current;
}

export default function AsteroidShooterGame() {
  const arenaRef = useRef(null);
  const asteroidsRef = useRef([]);
  const idCounterRef = useRef(0);
  const rafRef = useRef(0);
  const lastTimeRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const scoreSubmittedRef = useRef(false);

  const [arenaSize, setArenaSize] = useState({ width: 800, height: 520 });
  const [crosshair, setCrosshair] = useState({ x: 400, y: 110 });
  const [asteroids, setAsteroids] = useState([]);
  const [destroyed, setDestroyed] = useState(0);
  const [bullets, setBullets] = useState(INITIAL_BULLETS);

  // Puzzle states: "idle" | "loading" | "ready" | "claiming"
  const [puzzleState, setPuzzleState] = useState("idle");
  const [puzzleData, setPuzzleData] = useState({
    puzzleUrl: "",
    sessionId: null,
    image: "",
  });
  const [puzzleAnswer, setPuzzleAnswer] = useState("");
  const [puzzleMessage, setPuzzleMessage] = useState("");

  // Game over state
  const [gameOver, setGameOver] = useState(false);

  // Shot flash effects
  const [shotFlash, setShotFlash] = useState(null);

  // Ref to read puzzleState inside effects without it being a dependency
  const puzzleStateRef = useRef("idle");
  puzzleStateRef.current = puzzleState;

  const outOfAmmo = bullets <= 0;
  const gameplayLocked = outOfAmmo || puzzleState === "claiming" || gameOver;

  /* ─── crosshair tracking ─── */
  const updateCrosshairFromPointer = useCallback((event) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    setCrosshair({ x, y });
  }, []);

  /* ─── arena size tracking ─── */
  useEffect(() => {
    const arenaElement = arenaRef.current;
    if (!arenaElement) return undefined;

    const updateBounds = () => {
      if (!arenaRef.current) return;
      const rect = arenaElement.getBoundingClientRect();
      setArenaSize({
        width: Math.max(320, rect.width),
        height: Math.max(360, rect.height),
      });
    };

    updateBounds();
    const resizeObserver = new ResizeObserver(updateBounds);
    resizeObserver.observe(arenaElement);
    return () => resizeObserver.disconnect();
  }, []);

  /* ─── center crosshair on resize ─── */
  useEffect(() => {
    setCrosshair({
      x: arenaSize.width / 2,
      y: Math.max(70, arenaSize.height * 0.2),
    });
  }, [arenaSize]);

  /* ─── animation loop: spawn & move asteroids ─── */
  useEffect(() => {
    if (gameOver) return;

    const animate = (now) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = now;
      }

      const delta = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      // Only spawn if game is not paused for puzzle
      spawnTimerRef.current += delta * 1000;
      if (
        spawnTimerRef.current >= SPAWN_MS &&
        asteroidsRef.current.length < MAX_ASTEROIDS
      ) {
        spawnTimerRef.current = 0;
        const newAsteroid = createAsteroid(
          nextAsteroidId(idCounterRef),
          arenaSize.width,
          arenaSize.height,
        );
        asteroidsRef.current = [...asteroidsRef.current, newAsteroid];
      }

      // Move asteroids and handle explosions
      const tNow = now;
      asteroidsRef.current = asteroidsRef.current
        .map((asteroid) => {
          const next = {
            ...asteroid,
            x: asteroid.x - asteroid.speed * delta,
            rotation: asteroid.rotation + asteroid.spin * delta,
          };

          // Remove exploding asteroids after their animation completes
          if (next.exploding && tNow > next.explodeUntil) {
            return null;
          }

          return next;
        })
        .filter((asteroid) => asteroid && asteroid.x > -asteroid.size * 1.3);

      setAsteroids([...asteroidsRef.current]);
      rafRef.current = window.requestAnimationFrame(animate);
    };

    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [arenaSize, gameOver]);

  /* ─── shoot handler ─── */
  const shoot = useCallback(
    (event) => {
      if (gameplayLocked) return;
      if (bullets <= 0) return;

      let aimX = crosshair.x;
      let aimY = crosshair.y;
      if (event && arenaRef.current && typeof event.clientX === "number") {
        const rect = arenaRef.current.getBoundingClientRect();
        aimX = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
        aimY = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
        setCrosshair({ x: aimX, y: aimY });
      }

      setBullets((current) => Math.max(0, current - 1));

      // Show shot flash effect
      setShotFlash({ x: aimX, y: aimY, id: Date.now() });
      setTimeout(() => setShotFlash(null), 200);

      // Find closest asteroid to click
      let chosenId = null;
      let closestDistance = Number.POSITIVE_INFINITY;

      for (const asteroid of asteroidsRef.current) {
        if (asteroid.exploding) continue;

        const distance = distanceSquared(aimX, aimY, asteroid.x, asteroid.y);
        const hitRadius = asteroid.size * 0.75;

        if (distance <= hitRadius * hitRadius && distance < closestDistance) {
          closestDistance = distance;
          chosenId = asteroid.id;
        }
      }

      if (chosenId === null) return;

      // Mark asteroid as exploding (visual explosion effect)
      asteroidsRef.current = asteroidsRef.current.map((asteroid) => {
        if (asteroid.id === chosenId) {
          return {
            ...asteroid,
            exploding: true,
            explodeUntil: performance.now() + 400,
            speed: 0,
          };
        }
        return asteroid;
      });

      setDestroyed((score) => score + 1);
      setAsteroids([...asteroidsRef.current]);
    },
    [bullets, crosshair.x, crosshair.y, gameplayLocked],
  );

  /* ─── trigger heart puzzle when out of ammo ─── */
  useEffect(() => {
    if (!outOfAmmo || puzzleStateRef.current !== "idle" || gameOver) return;

    let isMounted = true;
    setPuzzleState("loading");

    createHeartPuzzleSession()
      .then((session) => {
        if (!isMounted) return;
        setPuzzleData(session);
        setPuzzleMessage(
          "💀 Ammo depleted! Solve the Heart puzzle to reload bullets.",
        );
        setPuzzleState("ready");
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Game View Session Fetch Error:", err);
        setPuzzleData({
          puzzleUrl: "https://marcconrad.com/uob/heart/",
          sessionId: null,
          image: "",
        });
        setPuzzleMessage(
          `⚠️ API Error: ${err.message || "Could not connect to Heart service"}. Attempting fallback...`,
        );
        setPuzzleState("ready");
      });

    return () => {
      isMounted = false;
    };
  }, [outOfAmmo, gameOver]); // puzzleState read via ref to avoid cleanup race

  /* ─── submit score for logged-in users (optional) ─── */
  useEffect(() => {
    if (!gameOver) return;
    if (destroyed <= 0) return;
    if (scoreSubmittedRef.current) return;

    scoreSubmittedRef.current = true;

    fetch("/api/leaderboard/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score: destroyed }),
    }).catch(() => {
      // Ignore failures: users can play without authentication.
    });
  }, [gameOver, destroyed]);

  /* ─── claim reward (correct = ammo, wrong = game over) ─── */
  const claimReward = useCallback(async () => {
    if (!puzzleAnswer.trim()) {
      setPuzzleMessage("⚠️ Enter the Heart puzzle answer first!");
      return;
    }

    setPuzzleState("claiming");

    const result = await claimHeartPuzzleReward({
      answer: puzzleAnswer,
      sessionId: puzzleData.sessionId,
    });

    if (result.success) {
      setBullets((current) => current + result.bulletsAwarded);
      setPuzzleAnswer("");
      setPuzzleMessage(`✅ ${result.message}`);
      setPuzzleState("idle");
    } else {
      const message = result.message || "Wrong answer!";

      // Check if it's a "too many attempts" or wrong answer
      if (
        message.includes("Too many") ||
        message.includes("Wrong") ||
        message.includes("Invalid")
      ) {
        setPuzzleMessage(`💀 GAME OVER — ${message}`);
        setGameOver(true);
        setPuzzleState("idle");
      } else {
        setPuzzleMessage(`❌ ${message}`);
        setPuzzleState("ready");
      }
    }
  }, [puzzleAnswer, puzzleData.sessionId]);

  /* ─── restart ─── */
  const restartRound = useCallback(() => {
    asteroidsRef.current = [];
    lastTimeRef.current = 0;
    spawnTimerRef.current = 0;
    setAsteroids([]);
    setDestroyed(0);
    setBullets(INITIAL_BULLETS);
    setPuzzleAnswer("");
    setPuzzleMessage("");
    setPuzzleState("idle");
    setGameOver(false);
    setShotFlash(null);
    scoreSubmittedRef.current = false;
  }, []);

  const hudLabel = useMemo(() => {
    if (gameOver) return "GAME OVER";
    if (gameplayLocked) return "NO AMMO";
    return "ACTIVE";
  }, [gameOver, gameplayLocked]);

  return (
    <section className="pixel-panel shooter-shell">
      {/* ─── HUD ─── */}
      <header className="shooter-header">
        <div className="chip-row">
          <span className="chip active">💥 Destroyed: {destroyed}</span>
          <span
            className={`chip ${bullets <= 3 && bullets > 0 ? "warning" : ""} ${bullets <= 0 ? "danger" : ""}`}
          >
            🔫 Bullets: {bullets}
          </span>
          <span className="chip">{hudLabel}</span>
        </div>
        <button
          className="pixel-btn ghost"
          onClick={restartRound}
          type="button"
        >
          🔄 RESTART
        </button>
      </header>

      {/* ─── Arena ─── */}
      <button
        aria-label="Shooter arena — click to shoot asteroids"
        className={`shooter-arena ${gameOver ? "arena-gameover" : ""}`}
        onClick={shoot}
        onMouseMove={updateCrosshairFromPointer}
        ref={arenaRef}
        type="button"
      >
        <div className="asg-overlay" />
        <div
          className="asg-beam"
          style={{
            left: `${crosshair.x}px`,
            top: `${crosshair.y}px`,
          }}
        />

        <div
          className={`asg-crosshair ${gameplayLocked ? "locked" : ""}`}
          style={{
            left: `${crosshair.x}px`,
            top: `${crosshair.y}px`,
          }}
        >
          <span />
        </div>

        {/* Shot flash effect */}
        {shotFlash && (
          <div
            className="shot-flash"
            style={{
              left: `${shotFlash.x}px`,
              top: `${shotFlash.y}px`,
            }}
          />
        )}

        {/* Render asteroids */}
        {asteroids.map((asteroid) => (
          <div
            className={`asteroid ${asteroid.exploding ? "exploding" : ""}`}
            key={asteroid.id}
            style={asteroidStyle(asteroid)}
          />
        ))}

        {/* Game over overlay */}
        {gameOver && (
          <div className="arena-gameover-overlay">
            <span className="gameover-text">GAME OVER</span>
            <span className="gameover-score">Score: {destroyed}</span>
          </div>
        )}

        <footer className="arena-footer">Destroyed: {destroyed}</footer>
      </button>

      {/* ─── Heart Puzzle Modal Popup ─── */}
      {outOfAmmo && !gameOver && (
        <div className="puzzle-modal-overlay">
          <aside className="puzzle-modal">
            <div className="puzzle-modal-titlebar">
              <h2 className="puzzle-modal-title">
                ⚠️ Ammo Empty — Solve to Reload!
              </h2>
              <button
                className="xp-close-btn"
                onClick={restartRound}
                type="button"
                aria-label="Close puzzle"
              >
                <span className="xp-close-x">✕</span>
              </button>
            </div>

            {puzzleState === "loading" && (
              <div className="puzzle-loading">
                <div className="spinner" />
                <p>Loading Heart Puzzle...</p>
              </div>
            )}

            {puzzleData.image && puzzleState === "ready" && (
              <div className="puzzle-image-wrap">
                <img
                  src={puzzleData.image}
                  alt="Heart Puzzle — find the missing number"
                  className="puzzle-image"
                />
              </div>
            )}

            {puzzleState === "ready" && (
              <p className="puzzle-question">
                Enter the number of hearts in the picture:
              </p>
            )}

            {puzzleMessage && (
              <p className="puzzle-modal-msg">{puzzleMessage}</p>
            )}

            <div className="heart-actions">
              <input
                className="puzzle-modal-input"
                onChange={(event) => setPuzzleAnswer(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") claimReward();
                }}
                placeholder="Enter the number…"
                type="text"
                value={puzzleAnswer}
              />

              <button
                className="pixel-btn claim-btn"
                disabled={
                  puzzleState === "claiming" || puzzleState === "loading"
                }
                onClick={claimReward}
                type="button"
              >
                {puzzleState === "claiming"
                  ? "⏳ VERIFYING..."
                  : "✅ SUBMIT ANSWER"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ─── Game Over Panel ─── */}
      {gameOver && (
        <aside className="pixel-card gameover-panel">
          <h2>💀 Game Over</h2>
          <p className="gameover-stats">
            You destroyed <strong>{destroyed}</strong> asteroid
            {destroyed !== 1 ? "s" : ""} before running out of ammo.
          </p>
          <p>{puzzleMessage}</p>
          <button
            className="pixel-btn restart-btn"
            onClick={restartRound}
            type="button"
          >
            🔄 PLAY AGAIN
          </button>
        </aside>
      )}
    </section>
  );
}
