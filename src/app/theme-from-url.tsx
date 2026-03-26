"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

const ALLOWED_THEMES = new Set(["neon"]);

export default function ThemeFromUrl() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const raw = (searchParams.get("theme") || "").trim();
    const theme = raw && ALLOWED_THEMES.has(raw) ? raw : "";

    if (typeof document === "undefined") return;

    if (theme) document.body.dataset.theme = theme;
    else delete document.body.dataset.theme;
  }, [searchParams]);

  return null;
}

