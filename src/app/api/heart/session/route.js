import { NextResponse } from "next/server";
import { createHeartSession } from "@/lib/game/heartSessionStore";

const HEART_API_URL =
  process.env.HEART_API_URL ||
  "https://marcconrad.com/uob/heart/api.php?out=json";
  
const HEART_PUBLIC_URL = "https://marcconrad.com/uob/heart/";

function normalizeHeartPayload(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Invalid Heart API payload");
  }

  const image = String(payload.question || payload.image || "").trim();
  const task = String(payload.task || "").trim();
  const solution = String(payload.solution || "").trim();
  const carrots = Number(payload.carrots || 0);

  if (!solution) {
    throw new Error("Heart API response did not include a solution");
  }

  return {
    image,
    task,
    solution,
    carrots: Number.isFinite(carrots) ? carrots : 0,
  };
}

async function createSession() {
  console.log("Fetching external Heart API:", HEART_API_URL);
  const response = await fetch(HEART_API_URL, {
    method: "GET",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Heart API request failed: ${response.status}`);
  }

  const rawJson = await response.json();
  console.log("External Heart API payload:", rawJson);

  const payload = normalizeHeartPayload(rawJson);

  const { sessionId, expiresAt } = createHeartSession({
    puzzleUrl: HEART_PUBLIC_URL,
    solution: payload.solution,
    carrots: payload.carrots,
  });

  return {
    puzzleUrl: HEART_PUBLIC_URL,
    sessionId,
    expiresAt,
    task: payload.task,
    image: payload.image || "",
  };
}

export async function GET() {
  try {
    console.log("Handling /api/heart/session request...");
    const session = await createSession();
    console.log("Heart session created successfully:", session.sessionId);
    return NextResponse.json(session, { status: 200 });
  } catch (error) {
    console.error("Heart Session Error occurred:", error);
    return NextResponse.json(
      {
        puzzleUrl: HEART_PUBLIC_URL,
        sessionId: null,
        message: "Could not create Heart puzzle session.",
        error: String(error),
      },
      { status: 502 },
    );
  }
}

export async function POST() {
  return GET();
}
