import { Link } from "@inertiajs/react";

/** Brand: inline SVG mark + wordmark, used on the app shell and auth pages. */
export default function Brand({
  href,
  className,
}: {
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 font-bold text-foreground tracking-tight hover:no-underline ${className ?? ""}`}
    >
      {/* Dulak logo mark: the “D” glyph from the favicon in
          `src/server/inertia.ts` (canonical logo). Geometry verbatim;
          fills use beUI tokens (primary/primary-foreground) instead of
          fixed #171717/white so the mark inverts correctly in dark mode. */}
      <svg
        className="shrink-0"
        viewBox="0 0 32 32"
        width="28"
        height="28"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="var(--primary)" />
        <path
          d="M12 9h2.2c5.6 0 9.3 3.1 9.3 7s-3.7 7-9.3 7H12V9Z"
          fill="none"
          stroke="var(--primary-foreground)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="16"
          y="18.2"
          width="4.4"
          height="2.2"
          rx="1.1"
          fill="var(--primary)"
        />
      </svg>
      {/* Hidden in the collapsed sidebar rail (group/sidebar ancestor);
          inert outside the app shell (auth pages, home). */}
      <span className="group-data-[state=collapsed]/sidebar:hidden">Dulak</span>
    </Link>
  );
}
