import Script from "next/script";
import { GTM_ID } from "@/lib/site";

/*
 * Google Tag Manager's container (GTM_ID in lib/site.ts), loaded once the page is interactive;
 * Google Analytics 4 is a tag inside it, and GA4 counts the shop's in-page navigation itself
 * (enhanced measurement: page changes based on browser history). Never on private pages: the
 * back office, proofs, order pages and unsubscribe links carry order numbers and tokens in their
 * addresses, which must not reach Google.
 */
const PRIVATE = String.raw`^\/(admin|proof|order|unsubscribe)(\/|$)`;

export function TagManager() {
  if (!GTM_ID) return null;
  const snippet =
    `if(!/${PRIVATE}/.test(location.pathname)){` +
    `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});` +
    `var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';` +
    `j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);` +
    `})(window,document,'script','dataLayer','${GTM_ID}');}`;
  return (
    <Script id="gtm" strategy="afterInteractive">
      {snippet}
    </Script>
  );
}
