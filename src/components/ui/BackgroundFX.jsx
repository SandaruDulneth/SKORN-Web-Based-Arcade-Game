"use client";

import { useEffect, useState } from "react";
import PixelBlast from "@/components/ui/PixelBlast";

export default function BackgroundFX() {
  const [pixelColor, setPixelColor] = useState("#2d4054");

  useEffect(() => {
    const root = document.documentElement;

    const syncThemeColor = () => {
      const theme = root.getAttribute("data-theme") || "light";
      setPixelColor(theme === "dark" ? "#b6cbd6" : "#021e3b");
    };

    syncThemeColor();

    const observer = new MutationObserver(syncThemeColor);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <PixelBlast
      className="fixed inset-0 z-0 pointer-events-none"
      variant="circle"
      color={pixelColor}
      pixelSize={8}
      patternScale={4}
      patternDensity={0.86}
      speed={1.95}
      enableRipples
      rippleSpeed={0.41}
      rippleThickness={0.7}
      transparent
      edgeFade={0.11}
    />
  );
}
