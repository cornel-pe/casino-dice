"use client";

import { useEffect } from "react";

const ALLOWED_THEMES = new Set(["neon"]);

export default function ThemeFromUrl() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("theme") || "").trim();
    const theme = raw && ALLOWED_THEMES.has(raw) ? raw : "";

    if (typeof document === "undefined") return;

    if (theme) document.body.dataset.theme = theme;
    else delete document.body.dataset.theme;
  }, []);

  return null;
}

