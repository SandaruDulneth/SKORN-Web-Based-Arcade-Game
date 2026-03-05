import { AUTH_COOKIE_NAME, AUTH_MAX_AGE_SECONDS } from "@/lib/auth/constants";
import { verifyAuthToken } from "@/lib/auth/jwt";
import { findUserById, mapUserDocument } from "@/lib/auth/users";

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: AUTH_MAX_AGE_SECONDS,
  };
}

function getTokenFromCookieStore(cookieStore) {
  return cookieStore.get(AUTH_COOKIE_NAME)?.value || "";
}

export async function getUserFromToken(token) {
  if (!token) {
    return null;
  }

  const decoded = verifyAuthToken(token);
  if (!decoded || typeof decoded !== "object" || !decoded.sub) {
    return null;
  }

  const user = await findUserById(String(decoded.sub));
  return mapUserDocument(user);
}

export async function getUserFromCookies(cookieStore) {
  const token = getTokenFromCookieStore(cookieStore);
  return getUserFromToken(token);
}

export async function getUserFromRequest(request) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value || "";
  return getUserFromToken(token);
}
