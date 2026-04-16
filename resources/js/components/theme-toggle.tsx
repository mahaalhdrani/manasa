"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

type AppearanceMode = "light" | "dark";

type Props = {
  /** initial mode (optional) */
  initialAppearance?: AppearanceMode;
  /** callback when appearance changes */
  onChange?: (appearance: AppearanceMode) => void;
  /** show or hide the toggle (defaults to true) */
  showAppearance?: boolean;
};

/**
 * Simple ThemeToggle — ONLY light <-> dark.
 * - persists to localStorage (bayt_appearance)
 * - toggles the .dark class on <html>
 */
export default function ThemeToggle({
  initialAppearance,
  onChange,
  showAppearance = true,
}: Props) {
  // read stored preference (client-only)
  const stored =
    typeof window !== "undefined" ? (localStorage.getItem("bayt_appearance") as AppearanceMode | null) : null;

  const [appearance, setAppearance] = useState<AppearanceMode>(() => {
    return stored || initialAppearance || "light";
  });

  // apply to <html> and persist
  useEffect(() => {
    try {
      const root = document.documentElement;
      if (appearance === "dark") root.classList.add("dark");
      else root.classList.remove("dark");

      try {
        localStorage.setItem("bayt_appearance", appearance);
      } catch (err) {
        /* ignore storage errors */
      }

      if (typeof onChange === "function") onChange(appearance);
    } catch (err) {

      console.warn("ThemeToggle: apply appearance error", err);
    }
  }, [appearance, onChange]);

  // toggle handler (light <-> dark)
  function toggleAppearance() {
    setAppearance((prev) => (prev === "dark" ? "light" : "dark"));
  }

  if (!showAppearance) return null;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleAppearance}
      aria-label={appearance === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={appearance === "dark" ? "وضع الفاتح" : "الوضع الداكن"}
    >
      {appearance === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
