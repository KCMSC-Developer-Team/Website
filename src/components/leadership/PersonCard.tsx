import { LeadershipPortrait } from "@/components/leadership/LeadershipPortrait";

/**
 * A portrait card for one person, shared by the About and Leadership pages.
 * `wide` gives advisory cards a larger photo; `compact` tightens tile grids.
 */
export function PersonCard({
  person,
  wide = false,
  compact = false,
}: {
  person: { name: string; role: string; detail?: string; image: string };
  wide?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="group kc-sub-panel flex h-full flex-col overflow-hidden p-4">
      <div className={wide ? "sm:grid sm:grid-cols-[1fr_1.1fr] sm:gap-6" : ""}>
        <LeadershipPortrait src={person.image} alt={person.name} label={person.role} />
        <div className={`flex flex-1 flex-col px-2 pb-3 pt-5 ${wide ? "sm:justify-center" : ""}`}>
          <p className="text-[12px] font-semibold uppercase tracking-[.16em] text-[#1f8a5b]">
            {person.role}
          </p>
          <h3
            className={`mt-2 font-heading leading-snug text-[#124c36] ${
              compact ? "text-xl" : "text-2xl"
            }`}
          >
            {person.name}
          </h3>
          {person.detail && (
            <p className="mt-2 text-sm leading-6 text-[#69716b]">{person.detail}</p>
          )}
        </div>
      </div>
    </div>
  );
}
