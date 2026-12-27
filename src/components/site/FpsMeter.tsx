"use client";

import { useEffect } from "react";

/**
 * A frame-rate meter for us: add ?fps to any address and it stays on for that tab (?fps=off ends it).
 * Visitors never load it (site/fps-meter.ts).
 */
export function FpsMeter() {
  useEffect(() => {
    let off: (() => void) | undefined;
    let gone = false;
    try {
      const ask = new URLSearchParams(window.location.search).get("fps");
      if (ask !== null) sessionStorage.setItem("lb:fps", ask === "off" ? "" : "on");
      if (!sessionStorage.getItem("lb:fps")) return;
    } catch {
      return;
    }
    void import("./fps-meter").then((m) => {
      if (!gone) off = m.fpsMeter();
    });
    return () => {
      gone = true;
      off?.();
    };
  }, []);
  return null;
}
