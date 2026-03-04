import { NextResponse } from "next/server";
import {
  consumeHeartSession,
  getHeartSession,
  incrementHeartAttempts,
} from "@/lib/game/heartSessionStore";

const DEFAULT_BULLET_REWARD = 6;
const MAX_ATTEMPTS = 3;

function computeBulletReward(carrots) {
  const configured = Number(process.env.HEART_BULLET_REWARD);
  if (Number.isFinite(configured) && configured > 0) {
    return Math.floor(configured);
  }

  const carrotBonus = Number.isFinite(Number(carrots)) ? Number(carrots) : 0;
  return Math.max(DEFAULT_BULLET_REWARD, 4 + carrotBonus);
}

export async function POST(request) {
  let body = null;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const answer = String(body?.answer || "").trim();
  const sessionId = String(body?.sessionId || "").trim();

  if (!answer || !sessionId) {
    return NextResponse.json(
      { message: "Both answer and sessionId are required." },
      { status: 400 },
    );
  }

  const session = getHeartSession(sessionId);
  if (!session) {
    return NextResponse.json(
      { message: "Session expired or not found. Open a new Heart puzzle." },
      { status: 404 },
    );
  }

  if (answer === session.solution) {
    const solved = consumeHeartSession(sessionId);
    const bulletsAwarded = computeBulletReward(
      solved?.carrots ?? session.carrots,
    );

    return NextResponse.json(
      {
        bulletsAwarded,
        message: `Correct. +${bulletsAwarded} bullets awarded.`,
      },
      { status: 200 },
    );
  }

  const attempts = incrementHeartAttempts(sessionId);

  if ((attempts || 0) >= MAX_ATTEMPTS) {
    consumeHeartSession(sessionId);
    return NextResponse.json(
      {
        message: "Too many wrong attempts. Open a new puzzle session.",
      },
      { status: 429 },
    );
  }

  return NextResponse.json(
    {
      message: `Wrong answer. ${MAX_ATTEMPTS - (attempts || 0)} attempt(s) left.`,
    },
    { status: 400 },
  );
}
