"use client";

import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { APP_TOAST_EVENT } from "@/lib/toast";

function makeToastId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    function onToast(event) {
      const payload = event.detail || {};
      const id = makeToastId();
      const duration = Number(payload.duration) || 3500;

      setItems((current) => [
        ...current,
        {
          id,
          title: String(payload.title || "Notice"),
          description: String(payload.description || ""),
          variant:
            payload.variant === "destructive" ? "destructive" : "default",
        },
      ]);

      window.setTimeout(
        () => {
          setItems((current) => current.filter((item) => item.id !== id));
        },
        Math.max(1200, duration),
      );
    }

    window.addEventListener(APP_TOAST_EVENT, onToast);
    return () => window.removeEventListener(APP_TOAST_EVENT, onToast);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="toaster-root" aria-live="polite" aria-atomic="true">
      {items.map((item) => (
        <Alert
          key={item.id}
          variant={item.variant}
          className="toaster-item border-2 shadow-[3px_3px_0_var(--shadow)]"
        >
          <AlertTitle className="toaster-title">{item.title}</AlertTitle>
          {item.description ? (
            <AlertDescription className="toaster-description">
              {item.description}
            </AlertDescription>
          ) : null}
        </Alert>
      ))}
    </div>
  );
}
