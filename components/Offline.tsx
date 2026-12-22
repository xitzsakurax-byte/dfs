"use client";
// Registers the service worker (public/sw.js): the app opens instantly and works offline.
import { useEffect } from "react";

export function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const start = () => void navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  }, []);
  return null;
}
