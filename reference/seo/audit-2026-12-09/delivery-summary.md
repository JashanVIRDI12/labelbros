# Delivery summary: Label Bros SEO audit, 2026-12-09

**Scope.** Everything an SEO manager would flag on labelbros.ca, checked on the local build. That covers headings, on-page and content, technical, schema and commerce, images, internal links, sitemap and robots, and Canada/US targeting. It also re-checks the heading fixes made earlier today.

**Authorized:** a read-only audit plus safe local fixes that keep the client's wording.

**Not done:** no deploy, push, provider changes, orders or form submissions. Nothing is committed.

Details: [technical-and-commerce.md](technical-and-commerce.md) and [content-and-architecture.md](content-and-architecture.md).

## Fixed locally (uncommitted, not deployed)

1. **Headings and meta** (earlier today, now verified):
   - all 37 pages pass at 1440 px and 390 px;
   - one H1 shown first, H1 > H2 > H3, no skipped levels;
   - titles 30 to 60 characters, descriptions 120 to 158;
   - Lighthouse SEO 100 and accessibility 100.
2. **Product price in the markup now matches the page:**
   - 11 label pages disagreed before, and all 25 product pages agree now;
   - cause and fix are in [price parity](technical-and-commerce.md#price-parity-fixed);
   - files: `src/lib/products.ts`, `src/app/shop/[slug]/page.tsx`, `src/components/store/Configurator.tsx`, `scripts/measure-label-art.mjs`, `tests/catalogue.test.mjs`.
3. **Organization markup:**
   - postal address and international phone added from the existing contact facts;
   - file: `src/app/page.tsx`.

Checks: typecheck, lint and production build all pass. Tests: 41 of 42 pass. The failing one, `tests/customer-messages.test.mjs`, already failed before today's changes: it expects four message steps, but the code now has five, including "review".

## Prioritized findings

This list is a provisional action list; no formal findings bundle was produced.

| # | Priority | Finding | Who acts |
| --- | --- | --- | --- |
| 1 | High | 24 visible `[[...]]` placeholders on /shipping, /privacy, /reprints and /terms, including "have a lawyer review before launch" | Client supplies the facts |
| 2 | High | Visitors outside Canada, Googlebot included, see USD while the markup says CAD. Google asks for a separate URL per currency | Owner chooses an option ([options](technical-and-commerce.md#currency-by-visitor-location-owner-decision)); option 2 recommended |
| 3 | Medium | Hub pages miss the words of their target queries: /labels never says "printing" or "Canada"; /business never says "wholesale"; the home H1 has no search term; home and /labels both aim at "custom product labels" | Client approves copy |
| 4 | Medium | Label keywords have no volumes in the tracker | Fill from Keyword Planner and Search Console |
| 5 | Medium | Near-duplicate product pages (holographic and glitter stickers 65% shared; custom and food labels 58%) | Client adds product-specific copy |
| 6 | Medium | Coffee sample artwork traces as a landscape outline around the lettering, so the default size and price are off | Decide: new sample art, or a tracer change for near-opaque images |
| 7 | Low | /shop gets one internal link (from /contact) | Owner: link it from the menu, or leave it |
| 8 | Low | No shipping or return details in the Product markup | After #1 confirms the facts |
| 9 | Low | Public email is on another domain (deegeegraphics.com) | Owner |
| 10 | Low | No /favicon.ico or apple-touch-icon (the SVG icon works for Google) | Optional |

Mobile Lighthouse median is 100 on home and 99 on a product page. One home run of three scored 85, because of the hero's deferred load. It is worth watching in real-visitor data once Search Console is connected.

## Owner decisions needed

- Currency handling: option 1, 2 or 3.
- Copy changes for #3 and #5, including the home H1.
- Placeholder facts for #1.
- Coffee sample art (#6).
- The suite's optional Markdown discovery profile (`llms.txt` plus Markdown copies of pages) was **not** built. CLAUDE.md says not to add what the client hasn't asked for. It is cheap to add later if the client wants it.

## 27-skill coverage

**Completed (17):**

- seo, seo-audit, seo-page, seo-technical, seo-content
- seo-schema, seo-commerce, seo-images, seo-sitemap
- seo-architecture, seo-hreflang, seo-research
- seo-programmatic, seo-local, seo-plan, seo-action-plan, optimise-seo

seo-hreflang found no locale URL sets to annotate. seo-research mapped queries to pages but has no volumes. seo-local is partial, since the Google Business Profile could not be checked. seo-action-plan is provisional, as noted above. optimise-seo covers only the two local fixes.

**Blocked (2):**

- seo-performance: no Search Console or GA4 access.
- seo-authority: no backlink data.

**Not applicable (8):**

- ai-search-research, seo-aeo, seo-geo, ai-visibility-monitor: no AI-search goal and no observations.
- seo-agentic: no agent-task goal.
- seo-video: no video on the site.
- seo-news-discover: not a publisher.
- seo-competitor-pages: no comparison pages are planned.

No rankings, traffic or AI citations are promised by any of this.
