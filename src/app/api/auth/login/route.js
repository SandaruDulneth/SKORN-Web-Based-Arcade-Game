import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants";
import { signAuthToken } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";
import { getAuthCookieOptions } from "@/lib/auth/serverAuth";
import { findUserByIdentifier, mapUserDocument } from "@/lib/auth/users";

function validateLoginInput({ email, password }) {
  const identifier = String(email || "").trim();
  const rawPassword = String(password || "");

  if (!identifier) {
    return { valid: false, message: "Enter username or email." };
  }

  if (!rawPassword) {
    return { valid: false, message: "Password is required." };
  }

  return {
    valid: true,
    data: {
      identifier,
      password: rawPassword,
    },
  };
}

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const validation = validateLoginInput(body || {});
  if (!validation.valid) {
    return NextResponse.json({ message: validation.message }, { status: 400 });
  }

  const { identifier, password } = validation.data;
  const user = await findUserByIdentifier(identifier);

  if (!user) {
    return NextResponse.json(
      { message: "Invalid email or password." },
      { status: 401 },
    );
  }

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) {
    return NextResponse.json(
      { message: "Invalid email or password." },
      { status: 401 },
    );
  }

  const safeUser = mapUserDocument(user);
  const token = signAuthToken({
    sub: safeUser.id,
    email: safeUser.email,
    name: safeUser.name,
  });

  const response = NextResponse.json({ user: safeUser }, { status: 200 });
  response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  return response;
}
