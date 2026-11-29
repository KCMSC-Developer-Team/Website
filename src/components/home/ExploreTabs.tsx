import Image from "next/image";
import Link from "next/link";

export type ExploreItem = {
  title: string;
  body: string;
  image: string;
  href: string;
  link: string;
};

export function ExploreTabs({
  items,
  kicker,
}: {
  items: ExploreItem[];
  kicker: string;
}) {
  return (
    <div className="kc-explore-grid">
      {items.map((item, index) => (
        <Link
          key={item.title}
          href={item.href}
          className="kc-explore-card group flex flex-col justify-between p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#176b45] sm:p-6 lg:p-7"
        >
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 34vw, (min-width: 640px) 33vw, 100vw"
            className="kc-explore-card-image object-cover"
          />
          <span
            aria-hidden="true"
            className="kc-explore-card-shade absolute inset-0 -z-0"
          />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <span className="rounded-full border border-white/35 bg-[#0b3328]/30 px-3 py-1 text-[9px] font-semibold uppercase tracking-[.15em] text-white/85 backdrop-blur-md sm:text-[10px]">
              {kicker}
            </span>
            <span className="kc-explore-card-index font-heading text-6xl font-normal leading-none sm:text-7xl">
              0{index + 1}
            </span>
          </div>

          <div className="relative z-10">
            <h3 className="font-heading text-2xl leading-tight tracking-[-.02em] text-white sm:text-[clamp(1.65rem,2.4vw,2.5rem)]">
              {item.title}
            </h3>
            <p className="mt-3 line-clamp-4 max-w-md text-[12px] leading-5 text-white/80 sm:text-[13px] sm:leading-6">
              {item.body}
            </p>
            <span className="mt-5 flex items-center justify-between border-t border-white/30 pt-3 text-xs font-semibold tracking-wide text-white sm:mt-6 sm:pt-4 sm:text-sm">
              {item.link}
              <span
                aria-hidden="true"
                className="grid h-8 w-8 place-items-center rounded-full border border-white/50 text-base transition-all duration-300 group-hover:translate-x-1 group-hover:bg-white group-hover:text-[#124c36]"
              >
                ↗
              </span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default ExploreTabs;
