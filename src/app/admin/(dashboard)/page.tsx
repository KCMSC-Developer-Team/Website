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
  FiShield,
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
    complaints,
    newComplaints,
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
    prisma.complaint.count(),
    prisma.complaint.count({ where: { status: "NEW", isArchived: false } }),
  ]);

  const firstName =
    user.name?.trim().split(/\s+/)[0] ||
    user.email?.split("@")[0] ||
    "Administrator";

  const stats = [
    { label: "New complaints", value: newComplaints, href: "/admin/complaints?status=NEW", alert: true },
    { label: "Blogger applications", value: blogApplications, href: "/admin/blog/applications" },
    { label: "Career applications", value: careerApplications, href: "/admin/careers" },
    { label: "Total complaints", value: complaints, href: "/admin/complaints" },
  ];

  const reviewQueues = [
    {
      label: "New complaints",
      description: "Anonymous reports awaiting review",
      value: newComplaints,
      href: "/admin/complaints?status=NEW",
      icon: FiShield,
      alert: true,
    },
    {
      label: "Blogger applications",
      description: "Writer requests to review",
      value: blogApplications,
      href: "/admin/blog/applications",
      icon: FiBookOpen,
    },
    {
      label: "Career applications",
      description: "Applications linked to vacancies",
      value: careerApplications,
      href: "/admin/careers",
      icon: FiBriefcase,
    },
  ];

  const recordGroups = [
    {
      title: "Website",
      items: [
        { label: "Notices & news", value: notices, href: "/admin/notices" },
        { label: "Events", value: events, href: "/admin/events" },
        { label: "Galleries", value: galleries, href: "/admin/galleries" },
        { label: "Blog articles", value: blogArticles, href: "/admin/blog/articles" },
      ],
    },
    {
      title: "People & school",
      items: [
        { label: "Teachers & faculty", value: teachers, href: "/admin/teachers" },
        { label: "Administrators", value: administrators, href: "/admin/administrators" },
        { label: "Blogger profiles", value: bloggerProfiles, href: "/admin/blog/profiles" },
        { label: "Clubs", value: clubs, href: "/admin/clubs" },
        { label: "Facilities", value: facilities, href: "/admin/facilities" },
        { label: "Achievements", value: achievements, href: "/admin/achievements" },
        { label: "Alumni messages", value: alumni, href: "/admin/alumni" },
        { label: "Help articles", value: helpArticles, href: "/admin/help" },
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
        <div className="admin-dashboard-header-meta">
          <span>Signed in as</span>
          <strong>{firstName}</strong>
        </div>
      </header>

      <section className="admin-stats" aria-label="Record counts">
        {stats.map((stat) => (
          <Link className={`admin-stat${stat.alert ? " is-alert" : ""}`} href={stat.href} key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value.toLocaleString()}</strong>
          </Link>
        ))}
      </section>

      <section>
        <div className="admin-section-heading">
          <div>
            <h2>Work queue</h2>
            <p>Items that need an administrator&apos;s attention.</p>
          </div>
        </div>
        <div className="admin-workbench">
          <section className="admin-panel">
            <header className="admin-panel-header">
              <div>
                <h2>Review queue</h2>
                <p>Open the record to take action.</p>
              </div>
              <Link href="/admin/complaints">View complaints</Link>
            </header>
            <ul className="admin-review-list">
              {reviewQueues.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <Link href={item.href}>
                      <span className="admin-review-icon"><Icon aria-hidden="true" /></span>
                      <span className="admin-review-copy">
                        <span>{item.label}</span>
                        <small>{item.description}</small>
                      </span>
                      <span className={`admin-review-count${item.alert ? " is-alert" : ""}`}>
                        {item.value.toLocaleString()}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="admin-panel">
            <header className="admin-panel-header">
              <div>
                <h2>Quick actions</h2>
                <p>Common administrative tasks.</p>
              </div>
            </header>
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
      </section>

      <section>
        <div className="admin-section-heading">
          <div>
            <h2>Records overview</h2>
            <p>Compact access to frequently managed records.</p>
          </div>
        </div>
        <div className="admin-record-grid">
          {recordGroups.map((group) => (
            <section className="admin-panel" key={group.title}>
              <header className="admin-panel-header">
                <h2>{group.title}</h2>
              </header>
              <ul className="admin-record-list">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href}>
                      <span>{item.label}</span>
                      <span className="admin-record-count">{item.value.toLocaleString()}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
