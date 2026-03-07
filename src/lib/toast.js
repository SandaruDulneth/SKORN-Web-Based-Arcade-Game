export const APP_TOAST_EVENT = "app:toast";

export function toast({
  title,
  description = "",
  variant = "default",
  duration = 3500,
}) {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent(APP_TOAST_EVENT, {
      detail: {
        title,
        description,
        variant,
        duration,
      },
    }),
  );
}
