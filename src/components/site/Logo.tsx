import Image from "next/image";
import { CHRISTMAS, CHRISTMAS_LOGO } from "@/lib/site";

/**
 * The same outlined artwork is used on the site and in the downloadable brand files. In December
 * (CHRISTMAS in lib/site.ts) it wears a Santa hat on its top-left corner. The wrapper takes the
 * size and tilt each place gives the logo, so the hat scales and turns with it.
 */
export function Logo({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <span className={`logo ${className}`.trim()}>
      <Image
        src="/brand/label-bros-logo.svg"
        alt={decorative ? "" : "Label Bros"}
        width={480}
        height={288}
        className="logo-art"
        unoptimized
        loading="eager"
        draggable={false}
      />
      {CHRISTMAS && CHRISTMAS_LOGO && <SantaHat />}
    </span>
  );
}

function SantaHat() {
  return (
    <svg className="logo-hat" viewBox="0 0 64 52" aria-hidden="true" focusable="false">
      {/* the hat, flopping over to the right */}
      <path fill="#d42a33" d="M8 41Q13 13 37 8Q55 5 59 27L54 29Q49 19 41 21Q50 31 53 41Z" />
      {/* the fold's shade */}
      <path fill="#a3141f" d="M41 21Q50 31 53 41H46Q45 30 41 21Z" />
      {/* fur brim and bobble */}
      <rect x="3" y="36" width="54" height="13" rx="6.5" fill="#f5f1e8" stroke="#ddd4c1" strokeWidth="1.2" />
      <circle cx="57.5" cy="30" r="6.4" fill="#f5f1e8" stroke="#ddd4c1" strokeWidth="1.2" />
    </svg>
  );
}
