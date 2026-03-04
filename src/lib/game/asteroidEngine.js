export const INITIAL_BULLETS = 10;
export const SPAWN_MS = 650;
export const MAX_ASTEROIDS = 12;

export function createAsteroid(id, width, height) {
  const size = 42 + Math.random() * 34;
  const yPadding = 52;
  const yRange = Math.max(20, height - yPadding * 2);

  return {
    id,
    x: width + size,
    y: yPadding + Math.random() * yRange,
    size,
    speed: 95 + Math.random() * 120,
    rotation: Math.random() * 360,
    spin: (Math.random() - 0.5) * 90,
    exploding: false,
    explodeUntil: 0,
  };
}

export function asteroidStyle(asteroid) {
  const explodeScale = asteroid.exploding ? 1.6 : 1;

  return {
    position: "absolute",
    left: 0,
    top: 0,
    width: `${asteroid.size}px`,
    height: `${asteroid.size}px`,
    transform: `translate(${asteroid.x - asteroid.size / 2}px, ${asteroid.y - asteroid.size / 2
      }px) rotate(${asteroid.rotation}deg) scale(${explodeScale})`,
    opacity: asteroid.exploding ? 0 : 1,
    transition: asteroid.exploding
      ? "transform 0.35s ease-out, opacity 0.35s ease-out"
      : "none",
    pointerEvents: "none",
  };
}

export function distanceSquared(aX, aY, bX, bY) {
  const dx = aX - bX;
  const dy = aY - bY;
  return dx * dx + dy * dy;
}
