"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// where the mouse last clicked in a menu's trigger. The next page brings its own header, which finds
// the mouse still resting there: that is not someone asking for the menu
let parked: [number, number] | null = null;

/*
 * The category name links to its page; the arrow opens a panel drawn on the server (`children`).
 * Hovering with a mouse also opens it after a short pause. Escape, a click outside, leaving it
 * or following a link closes it.
 */
export function MegaMenu({ label, href, children, current = false }: { label: string; href: string; children: ReactNode; current?: boolean }) {
  // "leaving" keeps the panel's content drawn while it fades: Safari drops it at once otherwise, and
  // an empty strip of the sheet is left behind
  const [phase, setPhase] = useState<"closed" | "open" | "leaving">("closed");
  const open = phase === "open";
  const close = () => setPhase((p) => (p === "open" ? "leaving" : p));
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (phase !== "leaving") return;
    const t = window.setTimeout(() => setPhase("closed"), 350);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // the page is gone, or put away to come back to: its menu is closed by then
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      setPhase("closed");
    },
    [],
  );

  // a link was followed. The menu stays as it is until the next page takes over, so the two dissolve
  // into each other; closing at once would leave it half faded over the old page. It closes by
  // itself when there is no other page to come, or that page is slow
  const follow = (to: string) => {
    window.clearTimeout(timer.current);
    if (new URL(to, window.location.href).pathname === window.location.pathname) close();
    else timer.current = window.setTimeout(close, 400);
  };

  const hover = (e: React.PointerEvent, next: boolean) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (next && parked && Math.hypot(e.clientX - parked[0], e.clientY - parked[1]) < 8) return;
    if (next) parked = null;
    timer.current = window.setTimeout(() => (next ? setPhase("open") : close()), next ? 90 : 160);
  };

  return (
    <div
      ref={root}
      className="mm"
      data-open={open || undefined}
      data-leaving={phase === "leaving" || undefined}
      onPointerEnter={(e) => hover(e, true)}
      onPointerLeave={(e) => hover(e, false)}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) close();
      }}
    >
      <div
        className="mm-trigger"
        onClickCapture={(e) => {
          parked = [e.clientX, e.clientY];
        }}
      >
        <Link
          href={href}
          className="hdr-link mm-link"
          aria-current={current ? "page" : undefined}
          onNavigate={() => follow(href)}
        >
          {label}
        </Link>
        <button
          ref={button}
          type="button"
          className="hdr-link mm-btn"
          aria-label={`${label} menu`}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            window.clearTimeout(timer.current);
            setPhase((p) => (p === "open" ? "leaving" : "open"));
          }}
        >
          <svg viewBox="0 0 12 12" aria-hidden="true" className="mm-chev">
            <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
      </div>
      <div
        id={id}
        className="mm-panel"
        inert={!open}
        onClick={(e) => {
          const link = (e.target as HTMLElement).closest("a");
          if (link) follow(link.href);
        }}
      >
        {children}
      </div>
    </div>
  );
}
