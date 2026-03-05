"use client";

import { useRouter } from "next/navigation";

export default function AuthModalShell({ children }) {
  const router = useRouter();

  function closeModal() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <section className="auth-modal-page">
      <button
        aria-label="Close authentication modal"
        className="auth-modal-backdrop"
        onClick={closeModal}
        type="button"
      />
      {children}
    </section>
  );
}
