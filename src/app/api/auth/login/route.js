import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants";
import { signAuthToken } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";
import { getAuthCookieOptions } from "@/lib/auth/serverAuth";
import { findUserByEmail, mapUserDocument } from "@/lib/auth/users";

function validateLoginInput({ email, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const rawPassword = String(password || "");

  if (!normalizedEmail.includes("@")) {
    return { valid: false, message: "Enter a valid email address." };
  }

  if (!rawPassword) {
    return { valid: false, message: "Password is required." };
  }

  return {
    valid: true,
    data: {
      email: normalizedEmail,
      password: rawPassword,
    },
  };
}

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
  }

  const validation = validateLoginInput(body || {});
  if (!validation.valid) {
    return NextResponse.json({ message: validation.message }, { status: 400 });
  }

  const { email, password } = validation.data;
  const user = await findUserByEmail(email);

  if (!user) {
    return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
  }

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) {
    return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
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
