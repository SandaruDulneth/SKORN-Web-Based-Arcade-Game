"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "@/lib/toast";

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
        const errorMessage = data?.message || "Authentication failed.";
        setMessage(errorMessage);
        toast({
          title: "Authentication Error",
          description: errorMessage,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: isSignUp ? "Account Created" : "Signed In",
        description: isSignUp
          ? "Your account was created successfully."
          : "Welcome back.",
      });

      router.push(nextPath);
      router.refresh();
    } catch (error) {
      const errorMessage = error.message || "Network error. Try again.";
      setMessage(errorMessage);
      toast({
        title: "Network Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-modal-card">
      <div className="auth-logo-slot">
        <span className="auth-logo-dot" />
        <span>LOGO</span>
      </div>
      <p className="eyebrow auth-eyebrow">
        {isSignUp ? "CREATE ACCOUNT" : "WELCOME BACK"}
      </p>
      <h1>{isSignUp ? "Sign Up" : "Sign In"}</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        {isSignUp && (
          <label className="field">
            <span>Username</span>
            <input
              autoComplete="name"
              className="field-input"
              onChange={(event) => setName(event.target.value)}
              placeholder="Choose a username"
              required
              type="text"
              value={name}
            />
          </label>
        )}

        <label className="field">
          <span>{isSignUp ? "Email" : "Username / Email"}</span>
          <input
            autoComplete={isSignUp ? "email" : "username"}
            className="field-input"
            onChange={(event) => setEmail(event.target.value)}
            placeholder={isSignUp ? "m@example.com" : "Enter username or email"}
            required
            type={isSignUp ? "email" : "text"}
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
            placeholder="Enter password"
            required
            type="password"
            value={password}
          />
        </label>

        {message && <p className="auth-message">{message}</p>}

        <button className="auth-submit-btn" disabled={submitting} type="submit">
          {submitting
            ? isSignUp
              ? "CREATING..."
              : "SIGNING IN..."
            : isSignUp
              ? "SIGN UP"
              : "LOG IN"}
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
