import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants";
import { signAuthToken } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { getAuthCookieOptions } from "@/lib/auth/serverAuth";
import { createUser, findUserByEmail } from "@/lib/auth/users";

function validateRegisterInput({ name, email, password }) {
  const trimmedName = String(name || "").trim();
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");

  if (trimmedName.length < 2) {
    return { valid: false, message: "Name must be at least 2 characters." };
  }

  if (!normalizedEmail.includes("@")) {
    return { valid: false, message: "Enter a valid email address." };
  }

  if (rawPassword.length < 6) {
    return { valid: false, message: "Password must be at least 6 characters." };
  }

  return {
    valid: true,
    data: {
      name: trimmedName,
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
    return NextResponse.json(
      { message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const validation = validateRegisterInput(body || {});
  if (!validation.valid) {
    return NextResponse.json({ message: validation.message }, { status: 400 });
  }

  const { name, email, password } = validation.data;

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json(
      { message: "An account already exists for this email." },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({ name, email, passwordHash });

  const token = signAuthToken({
    sub: user.id,
    email: user.email,
    name: user.name,
  });

  const response = NextResponse.json({ user }, { status: 201 });
  response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  return response;
}
