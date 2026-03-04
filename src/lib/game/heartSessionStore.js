const SESSION_TTL_MS = 10 * 60 * 1000;

// Persist across Next.js module re-evaluations in dev mode
if (!globalThis.__heartSessions) {
  globalThis.__heartSessions = new Map();
}
const sessions = globalThis.__heartSessions;

function nowMs() {
  return Date.now();
}

function cleanupExpiredSessions() {
  const now = nowMs();

  for (const [id, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(id);
    }
  }
}

function randomId() {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let output = "";

  for (let index = 0; index < 16; index += 1) {
    output += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  return output;
}

export function createHeartSession({ puzzleUrl, solution, carrots }) {
  cleanupExpiredSessions();

  const sessionId = randomId();
  const expiresAt = nowMs() + SESSION_TTL_MS;

  sessions.set(sessionId, {
    id: sessionId,
    puzzleUrl,
    solution: String(solution).trim(),
    carrots: Number.isFinite(Number(carrots)) ? Number(carrots) : 0,
    attempts: 0,
    expiresAt,
  });

  return {
    sessionId,
    expiresAt,
  };
}

export function getHeartSession(sessionId) {
  cleanupExpiredSessions();

  const session = sessions.get(sessionId);
  if (!session) {
    return null;
  }

  if (session.expiresAt <= nowMs()) {
    sessions.delete(sessionId);
    return null;
  }

  return session;
}

export function incrementHeartAttempts(sessionId) {
  const session = getHeartSession(sessionId);
  if (!session) {
    return null;
  }

  session.attempts += 1;
  sessions.set(sessionId, session);
  return session.attempts;
}

export function consumeHeartSession(sessionId) {
  const session = getHeartSession(sessionId);
  if (!session) {
    return null;
  }

  sessions.delete(sessionId);
  return session;
}
