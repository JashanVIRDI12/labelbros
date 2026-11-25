import Image from "next/image";

/** The same outlined artwork is used on the site and in the downloadable brand files. */
export function Logo({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <Image
      src="/brand/label-bros-logo.svg"
      alt={decorative ? "" : "Label Bros"}
      width={480}
      height={288}
      className={`logo ${className}`.trim()}
      unoptimized
      loading="eager"
      draggable={false}
    />
  );
}
