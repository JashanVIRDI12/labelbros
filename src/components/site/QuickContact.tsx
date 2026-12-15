"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { QuoteForm } from "@/components/store/QuoteForm";
import { whatsappLink } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Ph } from "./Ph";

/*
 * On every page (rendered by the Header), bottom right: "Get a quote", which slides in the quote
 * form from the right like the cart, and under it "Chat on WhatsApp". The WhatsApp number is
 * CONTACT.whatsapp in lib/site.ts; until it is set the button shows a [[PLACEHOLDER]].
 * They step aside (slide off to the right) while anything marked data-qc-avoid, such as the product
 * page's order sheet, passes under them, so they never cover a choice; the sheet has its own help link.
 */

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="qc-icon">
      <path d="M12 3.4a8.6 8.6 0 0 0-7.4 13l-1.2 4.2 4.3-1.1A8.6 8.6 0 1 0 12 3.4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path
        d="M9.1 7.9c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.7 1.7c.1.2.1.4 0 .6l-.4.6c-.1.2-.1.3 0 .5.5.9 1.2 1.6 2.1 2.1.2.1.3.1.5 0l.6-.5c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.2 1.2-.8 1.5-.6.4-1.6.5-3-.1-1.7-.7-3.2-2.2-3.9-3.7-.6-1.3-.5-2.5.2-3.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function QuickContact() {
  const [open, setOpen] = useState(false);
  // the form mounts on the first open and stays, so closing the drawer by mistake keeps what was typed
  const [used, setUsed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const wa = whatsappLink();

  // away while a data-qc-avoid element crosses the bottom quarter of the screen, where the buttons sit
  useEffect(() => {
    const targets = document.querySelectorAll("[data-qc-avoid]");
    if (!targets.length) return;
    const under = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) under.add(e.target);
          else under.delete(e.target);
        }
        setAway(under.size > 0);
      },
      { rootMargin: "-75% 0px 0px 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      opener?.focus?.();
    };
  }, [open]);

  const show = () => {
    setUsed(true);
    setOpen(true);
  };
  // a link inside the drawer (after sending, "Shop labels") leaves the page: close behind it
  const closeOnLink = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  };

  return (
    <>
      <div className="qc" role="region" aria-label="Get a quote or chat" data-away={away || undefined}>
        <button type="button" className="btn btn-primary btn-sm qc-btn" onClick={show} aria-haspopup="dialog" aria-expanded={open}>
          Get a quote
          <Arrow />
        </button>
        {wa ? (
          <a href={wa} className="btn btn-light btn-sm qc-btn qc-wa" aria-label="Chat on WhatsApp" target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            <span className="qc-label">Chat on WhatsApp</span>
          </a>
        ) : (
          <span className="btn btn-light btn-sm qc-btn qc-wa qc-ph">
            <WhatsAppIcon />
            <span className="qc-label">
              <Ph text="[[WHATSAPP NUMBER]]" />
            </span>
          </span>
        )}
      </div>

      <div className="drawer qd" data-open={open || undefined} inert={!open}>
        <button type="button" className="drawer-backdrop" aria-label="Close the quote form" tabIndex={-1} onClick={() => setOpen(false)} />
        <div ref={panel} className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="qd-title" tabIndex={-1}>
          <header className="drawer-head">
            <p id="qd-title" className="drawer-title">
              Get a quote
            </p>
            <button type="button" className="drawer-close" onClick={() => setOpen(false)} aria-label="Close the quote form">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          <div className="drawer-body" data-lenis-prevent onClick={closeOnLink}>
            <p className="qd-lede">Tell us about your labels and a person writes back by email with a price. Every design gets a free proof before print.</p>
            {used && <QuoteForm idPrefix="gq" />}
            {wa && (
              <p className="qd-alt">
                Rather talk it through?{" "}
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  Chat on WhatsApp
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
