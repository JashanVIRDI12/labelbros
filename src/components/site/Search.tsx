"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { searchIndex, type SearchEntry, type SearchHit } from "@/lib/search";

/*
 * Search, from the header or the "/" key: a cream sheet over the page, a field, and matches as you
 * type (products with their photo, help pages, FAQ answers in the client's words). Arrow keys move
 * through the matches and Enter opens one; Escape or a click outside closes it. A size, shape or
 * material typed with a product ("2 inch circle kraft") opens its order sheet with those choices.
 * What it searches (/search.json) is fetched the first time it's wanted, so pages don't carry it.
 */

let cache: SearchEntry[] | null = null;
let pending: Promise<SearchEntry[]> | null = null;
function loadIndex() {
  if (cache) return Promise.resolve(cache);
  pending ??= fetch("/search.json")
    .then((r) => (r.ok ? (r.json() as Promise<SearchEntry[]>) : Promise.reject(new Error(String(r.status)))))
    .then((list) => (cache = list))
    .catch((err) => {
      pending = null;
      throw err;
    });
  return pending;
}

const TRY = ["food labels", "roll labels", "2 inch circle", "kraft", "waterproof", "bulk"];

export function Search() {
  const id = useId();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<SearchEntry[] | null>(cache);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const hits: SearchHit[] = useMemo(() => (index ? searchIndex(index, query) : []), [index, query]);

  const warm = () => {
    if (index) return;
    loadIndex().then(
      (list) => {
        setIndex(list);
        setFailed(false);
      },
      () => setFailed(true),
    );
  };

  const show = () => {
    warm();
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    input.current?.select();
  };

  // "/" opens search from anywhere, except while typing in a field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (hit: SearchHit | undefined) => {
    if (!hit) return;
    dialog.current?.close();
    router.push(hit.to);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!hits.length) return;
      e.preventDefault();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(hits[active]);
    }
  };

  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;
  const typed = query.trim().length > 0;

  return (
    <>
      <button type="button" className="hdr-icon srch-btn" onClick={show} onPointerEnter={warm} onFocus={warm} aria-label="Search" aria-keyshortcuts="/" title="Search (press /)">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m15.5 15.5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span className="hdr-icon-text">Search</span>
      </button>

      <dialog
        ref={dialog}
        className="srch"
        aria-label="Search labels and stickers"
        onClose={() => {
          setQuery("");
          setActive(0);
        }}
        // a click on the dim area outside the sheet closes it
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="srch-sheet">
          <div className="srch-field">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="m15.5 15.5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              ref={input}
              type="search"
              role="combobox"
              aria-label="Search labels, stickers and answers"
              aria-expanded={hits.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={hits.length ? optionId(active) : undefined}
              placeholder="Labels, stickers, a size or a question"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
            />
            <button type="button" className="srch-close" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>

          <ul id={listId} role="listbox" aria-label="Matches" className="srch-list" hidden={!hits.length}>
            {hits.map((h, i) => (
              <li
                key={`${h.kind}-${h.href}-${h.title}`}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                className="srch-hit"
                data-kind={h.kind}
                onPointerMove={() => i !== active && setActive(i)}
                onClick={() => go(h)}
              >
                {h.thumb ? (
                  <Image src={h.thumb} alt="" width={48} height={48} sizes="48px" className="srch-thumb" />
                ) : (
                  <span className="srch-kind" aria-hidden="true">
                    {h.kind === "answer" ? "?" : "→"}
                  </span>
                )}
                <span className="srch-text">
                  <b>{h.title}</b>
                  <small>{h.sub}</small>
                </span>
              </li>
            ))}
          </ul>

          <p className="srch-status" aria-live="polite">
            {failed
              ? "Search isn't loading. Check your connection and try again."
              : !index
                ? typed
                  ? "Loading…"
                  : ""
                : typed && !hits.length
                  ? `Nothing for “${query.trim()}”. Try a product, a material or a size.`
                  : typed
                    ? `${hits.length} ${hits.length === 1 ? "match" : "matches"}. Up and down to choose, Enter to open.`
                    : ""}
          </p>

          {!typed && (
            <div className="srch-try">
              <span>Try</span>
              {TRY.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setQuery(t);
                    setActive(0);
                    input.current?.focus();
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
