"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export default function Shuffle({
  text,
  className = "",
  style,
  tag = "p",
  duration = 850,
  interval = 24,
  triggerOnHover = true,
}) {
  const [displayText, setDisplayText] = useState(text || "");
  const frameRef = useRef(null);

  const finalText = useMemo(() => String(text || ""), [text]);

  const stop = useCallback(() => {
    if (frameRef.current) {
      window.clearInterval(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const run = useCallback(() => {
    if (!finalText) {
      setDisplayText("");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayText(finalText);
      return;
    }

    stop();

    const totalFrames = Math.max(1, Math.floor(duration / interval));
    let frame = 0;

    frameRef.current = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealCount = Math.floor(progress * finalText.length);

      const next = finalText
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx < revealCount) return finalText[idx];
          return DEFAULT_CHARS[Math.floor(Math.random() * DEFAULT_CHARS.length)];
        })
        .join("");

      setDisplayText(next);

      if (frame >= totalFrames) {
        stop();
        setDisplayText(finalText);
      }
    }, interval);
  }, [duration, finalText, interval, stop]);

  useEffect(() => {
    run();
    return stop;
  }, [run, stop]);

  const Tag = tag;

  return (
    <Tag
      className={className}
      onMouseEnter={triggerOnHover ? run : undefined}
      style={style}
    >
      {displayText}
    </Tag>
  );
}
