import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";

export type FacultyCard = {
  id: string;
  name: string;
  designation: string;
  wing: string;
  photoUrl: string | null;
  subjects: string[];
};

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function FacultyCardFace({
  card,
  isCenter,
}: {
  card: FacultyCard;
  isCenter: boolean;
}) {
  return (
    <>
      <div
        className={`relative ${
          isCenter ? "aspect-[4/4.8]" : "aspect-[4/3.8]"
        } overflow-hidden bg-gradient-to-br from-[#e3f2e9] via-white to-[#f3eac8]`}
      >
        {card.photoUrl ? (
          <img
            src={card.photoUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-top transition duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="grid h-full place-items-center font-heading text-4xl text-[#176b45] sm:text-5xl">
            {initials(card.name)}
          </div>
        )}
        <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-white/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-[.08em] text-[#8a7740] backdrop-blur sm:left-3 sm:top-3 sm:px-3 sm:text-[11px] sm:tracking-[.12em]">
          {card.wing}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5 sm:gap-1.5 sm:p-4">
        <h3 className="line-clamp-2 font-heading text-[13px] leading-snug text-[#124c36] sm:text-base">
          {card.name}
        </h3>
        <p className="line-clamp-2 text-[10px] font-semibold leading-snug text-[#1f8a5b] sm:text-xs">
          {card.designation}
        </p>
        {card.subjects.length > 0 && (
          <p className="mt-auto line-clamp-1 pt-1.5 text-[9px] text-[#69716b] sm:pt-2 sm:text-[11px]">
            {card.subjects.slice(0, 2).join(" · ")}
          </p>
        )}
      </div>
    </>
  );
}

const cardClass =
  "kc-faculty-card group flex w-full flex-col overflow-hidden rounded-xl border border-[#d3e3d8] bg-white shadow-[var(--kc-shadow-card)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-[#1f8a5b] hover:shadow-[var(--kc-shadow-lift)]";

/**
 * Three vertical faculty columns. The center column is taller and runs in the
 * opposite direction; duplicate cards are hidden from assistive technology.
 */
export function FacultyShowcase({
  locale,
  faculty,
  ariaLabel,
}: {
  locale: Locale;
  faculty: FacultyCard[];
  ariaLabel: string;
}) {
  if (faculty.length === 0) return null;

  const columns = [0, 1, 2].map((columnIndex) => {
    const members = faculty.filter((_, index) => index % 3 === columnIndex);
    const source = members.length > 0 ? members : faculty;
    const loop: FacultyCard[] = [];

    while (loop.length < Math.max(2, source.length)) loop.push(...source);
    return loop;
  });

  return (
    <div className="kc-faculty-columns" role="region" aria-label={ariaLabel}>
      {columns.map((loop, columnIndex) => {
        const isCenter = columnIndex === 1;
        const style = {
          "--kc-faculty-duration": `${Math.max(36, loop.length * 7)}s`,
        } as CSSProperties;

        return (
          <div
            key={`column-${columnIndex}`}
            className={`kc-faculty-column ${isCenter ? "is-center" : "is-side"}`}
          >
            <div
              className={`kc-faculty-column-track ${
                isCenter ? "is-reversed" : ""
              }`}
              style={style}
            >
              {loop.map((card, index) => (
                <Link
                  key={`a-${card.id}-${index}`}
                  href={`/${locale}/teachers/${card.id}`}
                  className={cardClass}
                >
                  <FacultyCardFace card={card} isCenter={isCenter} />
                </Link>
              ))}
              {loop.map((card, index) => (
                <div
                  key={`b-${card.id}-${index}`}
                  aria-hidden="true"
                  className={cardClass}
                >
                  <FacultyCardFace card={card} isCenter={isCenter} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default FacultyShowcase;
