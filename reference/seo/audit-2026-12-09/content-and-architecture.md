# Content, on-page and site structure review

Label Bros, local build of 2026-12-09. Lanes: seo-page, seo-content, seo-research, seo-architecture, seo-images, seo-programmatic, seo-local. Site copy is the client's own and was not reworded; only casing changed in headings.

## Headings and meta (verified)

The fixes made for the SEO manager's complaint were re-checked with `node reference/seo/check-headings.mjs` at 1440 px and 390 px. All 37 sitemap pages pass at both widths:

- one H1, and it is the first heading;
- no skipped heading levels;
- H1 larger than every H2, and H2 larger than every H3;
- titles 30 to 60 characters;
- descriptions 120 to 158 characters.

No two pages share a title or a description. Lighthouse gives SEO 100 and accessibility 100 on the pages tested.

## Placeholders visible on live pages

Four policy pages show 24 visible `[[...]]` placeholders ([list](raw/placeholders.json)):

| Page | Placeholders | Examples |
| --- | --- | --- |
| /shipping | 8 | `[[CANADA CARRIERS, e.g. Canada Post, UPS or Purolator]]`, `[[CONFIRM: the tracking number]]`, `[[CONFIRM: rush fee]]` |
| /privacy | 7 | `[[ARTWORK RETENTION, e.g. 2 years]]`, `[[DRAFT: have a lawyer review before launch]]` |
| /reprints | 5 | `[[CONFIRM: refund when a reprint can't fix it]]`, `[[RESPONSE TIME, e.g. one business day]]` |
| /terms | 4 | `[[CONFIRM: who owns artwork our designers make]]`, `[[DRAFT: have a lawyer review before launch]]` |

Google indexes these pages, so searchers and reviewers can see "have a lawyer review before launch" on a live shop. This is the most visible trust problem on the site.

Only the client can supply these facts; they must not be guessed. Once they are filled in, shipping and return details can also go into the Product markup.

## Duplicate and thin content

Product pages were compared on their main text (5-word shingles):

- The median overlap between two product pages is 19%.
- The closest pairs are:
  - holographic and glitter stickers, 65%;
  - custom labels and food labels, 58%;
  - coffee and wine/beer labels, 57%;
  - the two sticker deals, 57%;
  - sticker sheets and thank-you stickers, 55%.

Product pages run from 475 to 927 words, so none is thin.

The shared part is the configurator, the order guide and the FAQ. The product-specific "about" text is what tells the pages apart, so the closest pairs need more of it. That means client copy, so it is a request for the client, not a change made here.

## Query-to-page ownership

`reference/seo/keyword-tracker.csv` maps 69 queries to pages. Nine are planned pages, such as guides and seasonal pages, which aren't built yet.

Only the sticker terms have volumes (Semrush public US figures). The label terms have none, and none were invented. Keyword Planner should fill them before any ranking priorities are set.

For 29 queries, not every word of the query appears in the target page's title or H1. Where the words appear nowhere on the page:

- **/labels** (owns "custom labels", "custom product labels", "label printing", "custom labels canada"): the page never says "printing" or "Canada". Its H1 is "Find the right label for your product."
- **/stickers**: never says "printing" or "Canada".
- **/business**: never says "wholesale" or "small business".
- **/about**: owns "label printing toronto/brampton" but doesn't mention either city. Caledon and Ontario are there.
- **/labels** for "custom gold foil labels": not mentioned. The material is called "metallic" or "silver & gold".

Two more points:

- **Possible overlap:** the home page title ("Custom product labels for business") and /labels ("Custom product labels on rolls and sheets") both aim at "custom product labels". The tracker gives that term to /labels. If so, the home page could lean on the brand plus the broader "custom labels and stickers".
- **Home H1:** "Print your brand. Make it stick." contains no search term. It is client copy, so changing it needs approval.

All of these are copy changes for the client to approve.

## Internal links

Every sitemap page is linked from at least one other page, so there are no orphans. Header and footer links reach most hubs from all 36 other pages.

Two weak spots:

- **/shop** ("Shop everything") gets just one internal link, from /contact. It is in the sitemap, yet the header and footer don't link to it.
- **The two sticker deal pages** (50 and 250 three-inch stickers) get two in-content links each.

/about and /terms are linked only from the footer, which is normal for those pages.

## Images

2,701 image tags across 37 pages (product cards repeat across pages):

- Every image has an alt attribute, and decorative ones are empty on purpose.
- The 108 images without width and height attributes are Next.js `fill` images sized by their containers. Measured CLS is 0.
- Every page has an OG image, 27 different ones in all.
- No oversized image files were found.
- Off-screen images load lazily, as they should.

No video on the site, so seo-video doesn't apply.

## Local, and name, address and phone

The address (12545 Coleraine Dr, Unit 9, Caledon, ON L7E 3B5) and the phone number (647 549 7017) are the same everywhere they appear.

The "Printed in Bolton" mark and the Caledon address agree: Bolton is a community within the Town of Caledon. The Organization markup now carries the same address and phone (see [technical-and-commerce.md](technical-and-commerce.md#fixed-organization-address-and-phone)).

The public email is `info@deegeegraphics.com`, a different domain from labelbros.ca. It works, but an address on the shop's own domain would make the brand look consistent. That is the owner's choice.

A Google Business Profile, its category and hours couldn't be checked from here. If Label Bros takes walk-in pickups, a profile matching the address above is worth having.
