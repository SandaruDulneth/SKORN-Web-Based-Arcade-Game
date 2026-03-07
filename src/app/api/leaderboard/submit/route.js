import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/serverAuth";
import { updateUserScore } from "@/lib/auth/users";

export async function POST(request) {
  const currentUser = await getUserFromRequest(request);
  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const score = Math.floor(Number(body?.score) || 0);
  if (!Number.isFinite(score) || score < 0) {
    return NextResponse.json(
      { message: "Score must be a non-negative number." },
      { status: 400 },
    );
  }

  const updatedUser = await updateUserScore({ userId: currentUser.id, score });

  return NextResponse.json(
    {
      success: true,
      stats: updatedUser?.stats || currentUser.stats,
    },
    { status: 200 },
  );
}
