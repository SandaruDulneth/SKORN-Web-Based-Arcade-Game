const HEART_PUBLIC_URL = "https://marcconrad.com/uob/heart/";

function safeNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function createHeartPuzzleSession() {
  const sessionEndpoint = process.env.NEXT_PUBLIC_HEART_GAME_SESSION_ENDPOINT;

  if (sessionEndpoint) {
    try {
      console.log("Fetching Heart session from:", sessionEndpoint);
      // Added a timeout to avoid hanging indefinitely
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(sessionEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "asteroid-shooter" }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Session endpoint failed: ${response.status}`);
      }

      const payload = await response.json();
      console.log("Heart session response:", payload);
      return {
        puzzleUrl: payload.puzzleUrl || HEART_PUBLIC_URL,
        sessionId: payload.sessionId || null,
        image: payload.image || "",
      };
    } catch (error) {
      console.error("Failed to fetch Heart session:", error);
      return {
        puzzleUrl: HEART_PUBLIC_URL,
        sessionId: null,
        image: "",
      };
    }
  }

  return {
    puzzleUrl: `${HEART_PUBLIC_URL}?from=asteroid-platform&ts=${Date.now()}`,
    sessionId: null,
    image: "",
  };
}

export async function claimHeartPuzzleReward({ answer, sessionId }) {
  const claimEndpoint = process.env.NEXT_PUBLIC_HEART_GAME_CLAIM_ENDPOINT;

  if (claimEndpoint) {
    try {
      const response = await fetch(claimEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer, sessionId }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        // Return error as a value instead of throwing, so Next.js dev
        // overlay doesn't treat wrong answers as unhandled exceptions.
        return {
          success: false,
          message: payload.message || "Puzzle answer could not be verified.",
        };
      }

      return {
        success: true,
        bulletsAwarded: safeNumber(payload.bulletsAwarded, 6),
        message: payload.message || "Puzzle accepted. Bullets refilled.",
      };
    } catch (error) {
      console.error("Reward claim error:", error);
      return {
        success: false,
        message: error.message || "Network error. Try again.",
      };
    }
  }

  // Fallback: no endpoint configured — still require an answer
  if (!answer || !String(answer).trim()) {
    return {
      success: false,
      message: "Enter the Heart puzzle answer first.",
    };
  }

  return {
    success: true,
    bulletsAwarded: 6,
    message:
      "Fallback reward applied (configure claim endpoint for strict validation).",
  };
}
