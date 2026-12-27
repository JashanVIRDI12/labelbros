/*
 * Shared by the two ends of a page change (app/transitions.css): the link that starts it and the
 * page it lands on.
 */

/** On links that open a product from its photo: the photo itself travels to the product page. */
export const MATCH_CUT = "match-cut";
/** The photo's name while it travels. Only one card per product may carry it on a page. */
export const photoName = (slug: string) => `photo-${slug}`;
/** The product page's photo, at the sizes it asks for (site/ReadyAhead fetches the same file early). */
export const STAGE_PHOTO = { sizes: "(min-width: 1600px) 600px, (min-width: 1024px) 45vw, (min-width: 768px) 600px, 94vw", quality: 62 };
