/*
 * Customer reviews: REAL ones only, copied word for word with the customer's permission
 * (client rule: never invent reviews or ratings). While this list is empty the site shows
 * visible [[REAL REVIEW]] placeholders and sends search engines no review data at all; add
 * reviews here and the reviews section, its stars and its structured data all follow.
 *
 * Example (delete the slashes to use; every field is shown on the page):
 *   { name: "Sam R.", business: "Fire Escape Hot Sauce", rating: 5, date: "2026-10-30",
 *     text: "Proof came the next morning and the stickers look great.", product: "Die-cut stickers" },
 */

export type Review = {
  /** the customer's name; the sample reviews give only the kind of business */
  name?: string;
  business?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** when it was written, YYYY-MM-DD */
  date: string;
  text: string;
  product?: string;
};

export const REVIEWS: Review[] = [];

/**
 * Stand-ins so the section can be seen designed until real reviews arrive (client, 2026-11-12:
 * "add some for now, I will add real ones later"; reworded by the client 2026-11-23). They are not
 * from real customers, so the section's intro says they are samples (site/Reviews.tsx; keep that line
 * for as long as these show), and they never reach the star average or search engines.
 * They disappear as soon as REVIEWS has anything in it.
 */
export const SAMPLE_REVIEWS: Review[] = [
  {
    business: "Small-batch jam maker",
    rating: 5,
    date: "2026-11-01",
    text: "Our strawberry illustration sat too close to the cut line. The Labelbros team caught it on the proof and moved it in before printing. All 1,000 labels came back with the artwork exactly where we wanted it.",
    product: "Food labels",
  },
  {
    business: "Cold brew producer",
    rating: 5,
    date: "2026-10-22",
    text: "We switched to roll labels for our cold brew bottling line. They confirmed which way the labels needed to unwind before printing, so we loaded the rolls straight onto the applicator and got back to bottling.",
    product: "Roll labels",
  },
  {
    business: "Candle studio",
    rating: 4,
    date: "2026-10-09",
    text: "We started with 500 kraft labels to see how they’d look on our candle jars. A month later, we ordered 2,000. The lower price per label made it easier to stock up, and we could pay the larger order by invoice.",
    product: "Kraft candle labels",
  },
];

export const averageRating = (list: Review[]) =>
  list.length ? Math.round((list.reduce((n, r) => n + r.rating, 0) / list.length) * 10) / 10 : 0;
