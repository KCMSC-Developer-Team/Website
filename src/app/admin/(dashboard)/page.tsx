import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import {
  FiArrowUpRight,
  FiBell,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiLayers,
  FiUsers,
} from "react-icons/fi";

export const metadata = adminPageMetadata("Admin Dashboard | KCMSC Admin", "Overview of KCMSC website administration.");

export default async function DashboardOverviewPage() {
  const user = await requireAdmin();
  const [
    teachers,
    notices,
    alumni,
    careers,
    careerApplications,
    helpArticles,
    blogApplications,
    administrators,
    clubs,
    facilities,
    achievements,
    bloggerProfiles,
    blogArticles,
    events,
    galleries,
  ] = await Promise.all([
    prisma.teacherProfile.count(),
    prisma.notice.count(),
    prisma.alumniMessage.count(),
    prisma.career.count(),
    prisma.careerApplication.count(),
    prisma.helpArticle.count(),
    prisma.blogApplication.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.club.count(),
    prisma.facility.count(),
    prisma.achievement.count(),
    prisma.bloggerProfile.count(),
    prisma.blogArticle.count(),
    prisma.event.count(),
    prisma.gallery.count(),
  ]);

  const firstName =
    user.name?.trim().split(/\s+/)[0] ||
    user.email?.split("@")[0] ||
    "Administrator";

  const stats = [
    { label: "Faculty profiles", value: teachers, href: "/admin/teachers" },
    { label: "Notices & news", value: notices, href: "/admin/notices" },
    { label: "School events", value: events, href: "/admin/events" },
    { label: "Vacancies", value: careers, href: "/admin/careers" },
    { label: "Career applications", value: careerApplications, href: "/admin/careers" },
    { label: "Blogger applications", value: blogApplications, href: "/admin/blog/applications" },
  ];

  const sections = [
    {
      title: "People & accounts",
      description: "Manage staff and administrator access.",
      icon: FiUsers,
      items: [
        { label: "Teachers & faculty", value: teachers, href: "/admin/teachers" },
        { label: "Administrators", value: administrators, href: "/admin/administrators" },
        { label: "Blogger profiles", value: bloggerProfiles, href: "/admin/blog/profiles" },
        { label: "Blogger applications", value: blogApplications, href: "/admin/blog/applications" },
      ],
    },
    {
      title: "Website content",
      description: "Maintain published information and media.",
      icon: FiLayers,
      items: [
        { label: "Notices & news", value: notices, href: "/admin/notices" },
        { label: "Events", value: events, href: "/admin/events" },
        { label: "Galleries", value: galleries, href: "/admin/galleries" },
        { label: "Alumni messages", value: alumni, href: "/admin/alumni" },
        { label: "Help articles", value: helpArticles, href: "/admin/help" },
        { label: "Blog articles", value: blogArticles, href: "/admin/blog/articles" },
        { label: "Site pop-up", href: "/admin/site-popup" },
      ],
    },
    {
      title: "School operations",
      description: "Keep campus programmes and services current.",
      icon: FiBriefcase,
      items: [
        { label: "Careers & vacancies", value: careers, href: "/admin/careers" },
        { label: "Career applications", value: careerApplications, href: "/admin/careers" },
        { label: "Clubs", value: clubs, href: "/admin/clubs" },
        { label: "Facilities", value: facilities, href: "/admin/facilities" },
        { label: "Achievements", value: achievements, href: "/admin/achievements" },
      ],
    },
  ];

  const shortcuts = [
    { label: "Create a notice", href: "/admin/notices/new", icon: FiBell },
    { label: "Create an event", href: "/admin/events/new", icon: FiCalendar },
    { label: "Add a vacancy", href: "/admin/careers/new", icon: FiBriefcase },
    { label: "Review blog requests", href: "/admin/blog/applications", icon: FiBookOpen },
  ];

  return (
    <div className="admin-dashboard">
      <header className="admin-page-heading">
        <div>
          <p className="admin-page-kicker">Administration overview</p>
          <h1>Dashboard</h1>
          <p>
            Welcome back, {firstName}. Select a section to manage KCMSC website
            records and services.
          </p>
        </div>
      </header>

      <section className="admin-stats" aria-label="Record counts">
        {stats.map((stat) => (
          <Link className="admin-stat" href={stat.href} key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value.toLocaleString()}</strong>
          </Link>
        ))}
      </section>

      <section className="admin-modules">
        <div className="admin-section-heading">
          <div>
            <h2>Management sections</h2>
            <p>Records are grouped by the work they support.</p>
          </div>
          <span>{sections.length} sections</span>
        </div>

        <div className="admin-module-grid">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section className="admin-module" key={section.title}>
                <header className="admin-module-header">
                  <span className="admin-module-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{section.title}</h3>
                    <p>{section.description}</p>
                  </div>
                </header>
                <ul>
                  {section.items.map((item) => (
                    <li key={item.label}>
                      <Link href={item.href}>
                        <span>{item.label}</span>
                        <span className="admin-module-value">
                          {item.value !== undefined ? item.value.toLocaleString() : "Manage"}
                          <FiArrowUpRight aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      <section className="admin-shortcuts">
        <div className="admin-section-heading">
          <div>
            <h2>Quick actions</h2>
            <p>Common tasks, one click away.</p>
          </div>
        </div>
        <div className="admin-shortcut-list">
          {shortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            return (
              <Link href={shortcut.href} key={shortcut.label}>
                <Icon aria-hidden="true" />
                <span>{shortcut.label}</span>
                <FiArrowUpRight aria-hidden="true" className="admin-shortcut-arrow" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
