# Technical, schema and commerce review

Label Bros, local build of 2026-12-09 (dev server on localhost:3000; production build for Lighthouse). Lanes: seo-technical, seo-sitemap, seo-schema, seo-commerce, seo-hreflang. Evidence files are in [raw/](raw/robots.txt).

## Crawl and indexability

All 37 URLs in the sitemap return 200 `text/html`. Each one:

- names itself as its canonical;
- has exactly one H1 in the raw server HTML;
- has its title and meta description in the raw HTML;
- carries no robots meta and no `X-Robots-Tag` header;
- contains JSON-LD that parses.

Other routes behave correctly:

| Route | Result |
| --- | --- |
| Unknown URL | 404 with `noindex` |
| `/labels/` | 308 redirect to `/labels` |
| `/cart` | `noindex,follow`, and disallowed in robots.txt |
| `/track` | `noindex,nofollow` and no longer linked from any page (client request, 2026-12-08) |

Nothing found blocks crawling or indexing.

## Robots and sitemap

[robots.txt](raw/robots.txt) allows everything except `/admin`, `/api/`, `/order/`, `/cart` and `/proof/`, and points to `https://labelbros.ca/sitemap.xml`.

The [sitemap](raw/sitemap.xml) lists the 37 indexable pages with `lastmod`:

- 30 pages dated 2026-12-04;
- 6 dated 2026-11-25;
- `/shipping` dated 2026-12-08.

No private or noindex URL is in it.

When the policy placeholders are filled in, update those pages' dates in `src/app/sitemap.ts`, as CLAUDE.md requires.

## Structured data

| Page type | Types found | Notes |
| --- | --- | --- |
| Home | Organization, FAQPage | Organization now has a postal address and an international phone (fixed today, below) |
| Product pages | Product with one Offer, BreadcrumbList | No reviews or ratings in the markup, which is correct while the reviews are samples |
| Hubs and help pages | BreadcrumbList, FAQPage on 5 pages | Valid. Since 2023 Google shows FAQ rich results only for well-known government and health sites, so this markup won't add a visible result here; it does no harm. |

The first breadcrumb item is named "Label Bros", while the visible trail says "Home". This looks deliberate, so search results read "Label Bros › Labels". It was left as is.

Product offers have no `shippingDetails` or `hasMerchantReturnPolicy`. Google accepts merchant listings without them, but those listings can't show shipping or return details. Adding them needs the shipping and return facts that the policy pages still mark as `[[CONFIRM]]` (see [content-and-architecture.md](content-and-architecture.md#placeholders-visible-on-live-pages)).

### Fixed: Organization address and phone

The home page's Organization markup had a phone written as "647 549 7017" and no address, although the footer shows one. It now has:

- `telephone`: "+1-647-549-7017";
- `address`: a PostalAddress with "12545 Coleraine Dr, Unit 9", Caledon, ON, L7E 3B5, CA.

Both come from `CONTACT` in `src/lib/site.ts`, the same source the footer uses, so nothing new was stated.

## Price parity (fixed)

**Before:** on 11 of the 14 label product pages, the Product markup's price differed from the "Order total" a visitor sees ([before](raw/price-parity-before.json)). For example, food labels showed 208 CAD in the markup and $212 on the page. Beverage labels showed 445 in the markup and $435 on the page.

**Why:**

1. The server priced die-cut labels from the sample image file's proportions.
2. After load, the browser traced the artwork's real cut line and priced from that.
3. Labels are priced on area, so different proportions give a different price.
4. Stickers are priced on their longest side, which is why every sticker page already matched.

Google renders JavaScript, so it read the second price.

**Fix:**

- Each sample artwork's traced proportion is now stored in the catalogue as `image.label.aspect` in `src/lib/products.ts`.
- The server, the Product markup and the configurator all start from that number. The configurator no longer re-measures the sample (uploads are still measured).
- `scripts/measure-label-art.mjs` re-measures the artwork with the site's own tracing code and flags stale values. It matched all 12 artworks.
- A catalogue test checks that every product has one.

As a side effect, "Add to cart" is ready at once on die-cut pages instead of showing "Preparing preview…" for a moment.

**After:** markup, server HTML and hydrated page agree on all 25 products, 0 mismatches ([after](raw/price-parity-after.json)).

**Found along the way, not fixed:** the coffee sample artwork is a black label with only tiny transparent corners. The tracer therefore takes the black as background and cuts around the cream lettering. The traced proportion is landscape (1.20), while the artwork is portrait (0.80). The page's default size and price follow that traced outline. The same tracer handles customer uploads, so changing it needs its own review. The fix is probably either new coffee sample art with a transparent background, or a tracer rule for near-opaque images.

## Currency by visitor location (owner decision)

The same URL serves Canada and the US. `src/proxy.ts` sets `lb_cur=usd` for visitors outside Canada, and the page then shows USD, while the Product markup always says CAD.

Rendered as a US visitor with a Googlebot user agent ([evidence](raw/currency-us-render.json)), `/shop/food-labels` shows "$154 USD" while its markup says 212 CAD.

Google's guidance (read 2026-12-09):

- Product snippet and merchant listing docs: "When offering products for sale in multiple currencies, have a distinct URL per currency." Their example is Canadian and US dollars, "use two distinct URLs, one per currency".
- Locale-adaptive pages doc: Googlebot's default IPs "appear to be based in the USA", and a crawler coming from a country should be treated "like you would treat any other user from that country".

So showing Googlebot CAD while US visitors see USD would be cloaking. That is not an option.

Options for the owner:

1. **Keep as is.** Canada is the main market and the markup says CAD. Risk: Google may read the page's USD price against the CAD markup and limit price-rich results. No work.
2. **Show CAD to everyone by default; let visitors switch to USD themselves** (the "Shipping to" switch already exists). Page and markup then always agree. This changes what US visitors see first. Small code change.
3. **Separate US URLs** (for example `/us/shop/...`) with USD markup and `hreflang` en-CA / en-US. This matches Google's guidance fully. Larger build, and worth it only if US sales matter enough.

Recommendation: option 2 now, and option 3 only if US orders grow.

## International targeting

`lang="en"`, `og:locale` en_CA, and no `hreflang` alternates. There is only one URL set, so there is nothing to annotate today. Hreflang becomes relevant only with option 3 above.

## Performance

Lighthouse mobile on the production build ([runs](raw/lighthouse-mobile.json)):

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Home (3 runs) | 85, 100, 100 | 100 | 100 | 100 | 1.4 s | 0 |
| /shop/food-labels | 99 | 100 | 100 | 100 | 1.6 s | 0 |

The one 85 came from 560 ms of blocking time in one run. That fits the hero's sticker table, which loads after first paint, landing inside the measurement window. The median is 100.

Real-visitor Core Web Vitals (Search Console or CrUX) were not available to check.

## Favicon and site identity

The only icon is `/icon.svg`: square, 64×64 view box, which Google supports. `/favicon.ico` returns 404. That is harmless for Google, though some tools still ask for it.

Optional: add a 48×48-multiple PNG or ICO fallback and an apple-touch-icon.
