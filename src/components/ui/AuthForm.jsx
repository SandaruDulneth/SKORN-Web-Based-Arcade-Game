"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

export default function AuthForm({ mode }) {
  const isSignUp = mode === "signup";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nextPath = useMemo(() => {
    const next = searchParams.get("next");
    if (!next || !next.startsWith("/")) {
      return isSignUp ? "/profile" : "/leaderboard";
    }
    return next;
  }, [searchParams, isSignUp]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    const payload = {
      email,
      password,
      ...(isSignUp ? { name } : {}),
    };

    try {
      const response = await fetch(
        isSignUp ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(data?.message || "Authentication failed.");
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="pixel-panel auth-panel">
      <p className="eyebrow">{isSignUp ? "CREATE ACCOUNT" : "WELCOME BACK"}</p>
      <h1>{isSignUp ? "Sign Up" : "Sign In"}</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        {isSignUp && (
          <label className="field">
            <span>Name</span>
            <input
              autoComplete="name"
              className="field-input"
              onChange={(event) => setName(event.target.value)}
              required
              type="text"
              value={name}
            />
          </label>
        )}

        <label className="field">
          <span>Email</span>
          <input
            autoComplete="email"
            className="field-input"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className="field-input"
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>

        {message && <p className="auth-message">{message}</p>}

        <button className="pixel-btn" disabled={submitting} type="submit">
          {submitting
            ? isSignUp
              ? "CREATING..."
              : "SIGNING IN..."
            : isSignUp
              ? "CREATE ACCOUNT"
              : "SIGN IN"}
        </button>
      </form>

      <p className="auth-switch">
        {isSignUp ? "Already have an account?" : "Need an account?"}{" "}
        <Link href={isSignUp ? "/auth/signin" : "/auth/signup"}>
          {isSignUp ? "Sign In" : "Sign Up"}
        </Link>
      </p>
    </section>
  );
}
