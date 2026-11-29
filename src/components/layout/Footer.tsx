import Link from "next/link";
import { getDictionary } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa6";

const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/kcmsc.edu.bd", icon: <FaFacebookF /> },
  { name: "YouTube", href: "https://www.youtube.com/@kcmscofficial", icon: <FaYoutube /> },
  { name: "Instagram", href: "https://www.instagram.com/kcmscofficial/", icon: <FaInstagram /> },
];

const headingClass =
  "text-[12px] font-semibold uppercase tracking-[.14em] text-[#176b45]";
const linkClass =
  "w-fit text-[13px] leading-5 text-[#58645c] transition-colors duration-200 hover:text-[#176b45] hover:underline hover:underline-offset-4";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const isBangla = locale === "bn";

  const groups = [
    {
      title: isBangla ? "পরিচিতি" : "EXPLORE",
      links: [
        [isBangla ? "হোম" : "Home", ""],
        [isBangla ? "আমাদের গল্প" : "Our story", "about"],
        [isBangla ? "নেতৃত্বের বার্তা" : "Leadership messages", "leadership-messages"],
        [isBangla ? "নেতৃত্ব ও ট্রাস্টি" : "Leadership & trustees", "about/leadership"],
        [isBangla ? "কেন কেসিএমএসসি" : "Why KCMSC", "why-kcmsc"],
        [isBangla ? "প্রাক্তন শিক্ষার্থী" : "Alumni", "alumni"],
        [isBangla ? "ক্যারিয়ার" : "Careers", "careers"],
      ] as const,
    },
    {
      title: isBangla ? "শিক্ষা" : "LEARNING",
      links: [
        [isBangla ? "একাডেমিক" : "Academics", "academics"],
        [isBangla ? "ভর্তি" : "Admissions", "admissions"],
        [isBangla ? "পোশাকবিধি" : "Uniform", "admissions/uniform"],
        [isBangla ? "ক্লাস রুটিন" : "Class routine", "class-routine"],
        [isBangla ? "বৃত্তি" : "Scholarships", "scholarships"],
        [isBangla ? "ফলাফল ও অর্জন" : "Achievements", "achievements"],
        [isBangla ? "ডাউনলোড" : "Downloads", "downloads"],
      ] as const,
    },
    {
      title: isBangla ? "ক্যাম্পাস" : "CAMPUS",
      links: [
        [isBangla ? "শিক্ষাজীবন" : "Student life", "student-life"],
        [isBangla ? "ক্লাব" : "Clubs", "clubs"],
        [isBangla ? "সুযোগ-সুবিধা" : "Facilities", "facilities"],
        [isBangla ? "ক্যালেন্ডার" : "Calendar", "calendar"],
        [isBangla ? "ইভেন্ট" : "Events", "events"],
        [isBangla ? "গ্যালারি" : "Gallery", "gallery"],
        [isBangla ? "ভার্চুয়াল ক্যাম্পাস" : "Virtual campus", "virtual-campus"],
      ] as const,
    },
    {
      title: isBangla ? "আমাদের মানুষ" : "PEOPLE",
      links: [
        [isBangla ? "শিক্ষক" : "Teachers", "teachers"],
        [isBangla ? "কর্মকর্তা ও কর্মচারী" : "Staff", "staffs"],
        [isBangla ? "যোগাযোগ" : "Contact", "contact"],
        [isBangla ? "সহায়তা কেন্দ্র" : "Help center", "help"],
      ] as const,
    },
    {
      title: isBangla ? "আপডেট" : "UPDATES",
      links: [
        [isBangla ? "নোটিশ" : "Notices", "notices"],
        [isBangla ? "ব্লগ" : "Blog", "blog"],
        [isBangla ? "ব্লগে লিখুন" : "Apply to write", "blog/apply"],
      ] as const,
    },
  ];

  return (
    <footer className="relative isolate overflow-hidden border-t border-[#d9d8cf] bg-[#f5f4ee] text-[#69716b]">
      <img
        src="/kcmsc/footer-building-outline.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[-8%] z-0 w-[min(90vw,520px)] max-w-none select-none object-contain opacity-25 sm:right-[-4%] lg:right-0"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-8 lg:px-10">
        <div className="kc-footer-main grid gap-8 border-b border-[#d9d8cf] pb-6">
          <div className="min-w-0">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2.5 text-[#124c36]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center">
                <img
                  src="/kcmsc/kcmsc-logo.png"
                  alt="K C Model School & College logo"
                  className="block h-11 w-11 object-contain"
                />
              </span>
              <span className="font-heading text-[17px] font-normal">
                {dict.site.name}
              </span>
            </Link>

            <p className="mt-3 max-w-xs text-[13px] leading-5">
              {isBangla
                ? "প্লে গ্রুপ থেকে দ্বাদশ শ্রেণি পর্যন্ত বাংলা ও ইংরেজি ভার্সনে শিক্ষা।"
                : "Education from Play Group to Grade Twelve in Bangla and English Versions."}
            </p>

            <address className="mt-3 space-y-1 text-[12px] not-italic leading-5">
              <p>{dict.footer.address}</p>
              <p className="tabular-nums">
                {dict.footer.phone} · {dict.footer.mobile}
              </p>
              <a
                href={`mailto:${dict.footer.email}`}
                className="block transition-colors hover:text-[#176b45]"
              >
                {dict.footer.email}
              </a>
              <a
                href="https://maps.google.com/?q=K+C+Model+School+%26+College+Dhaka"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-semibold text-[#176b45] transition-colors hover:text-[#124c36]"
              >
                {isBangla ? "দিকনির্দেশনা দেখুন ↗" : "Get directions ↗"}
              </a>
            </address>

            <div className="mt-3 flex items-center gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`K C Model School & College on ${social.name}`}
                  title={social.name}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d5d5cc] bg-white/80 text-[14px] text-[#14583d] transition-colors hover:border-[#14583d] hover:bg-[#14583d] hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <nav
            aria-label={isBangla ? "ফুটার নেভিগেশন" : "Footer navigation"}
            className="kc-footer-links grid gap-x-4 gap-y-6"
          >
            {groups.map((group) => (
              <div key={group.title} className="min-w-0">
                <p className={headingClass}>{group.title}</p>
                <div className="mt-2 flex flex-col gap-1">
                  {group.links.map(([label, href]) => (
                    <Link
                      key={href || "home"}
                      href={href ? `/${locale}/${href}` : `/${locale}`}
                      className={linkClass}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-1 pt-4 text-[12px] leading-5 text-[#858b84] sm:flex-row sm:justify-between">
          <p>{dict.footer.website}</p>
          <p className="sm:text-right">
            © 2014 – {new Date().getFullYear()} {dict.site.shortName}.{" "}
            {dict.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
