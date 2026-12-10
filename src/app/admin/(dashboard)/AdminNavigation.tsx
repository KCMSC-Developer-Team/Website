"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiAward,
  FiBell,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiChevronRight,
  FiExternalLink,
  FiGrid,
  FiHelpCircle,
  FiImage,
  FiMaximize2,
  FiMenu,
  FiMessageSquare,
  FiShield,
  FiSettings,
  FiUsers,
  FiUserCheck,
  FiX,
} from "react-icons/fi";
import { SignOutButton } from "./SignOutButton";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: FiGrid },
      { href: "/admin/complaints", label: "Complaints & Reports", icon: FiShield },
    ],
  },
  {
    label: "Content management",
    items: [
      { href: "/admin/notices", label: "Notices & news", icon: FiBell },
      { href: "/admin/events", label: "Events", icon: FiCalendar },
      { href: "/admin/galleries", label: "Galleries", icon: FiImage },
      { href: "/admin/alumni", label: "Alumni messages", icon: FiMessageSquare },
      { href: "/admin/blog/articles", label: "Blog articles", icon: FiBookOpen },
      { href: "/admin/help", label: "Help center", icon: FiHelpCircle },
      { href: "/admin/site-popup", label: "Site pop-up", icon: FiMaximize2 },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/teachers", label: "Teachers & faculty", icon: FiUserCheck },
      { href: "/admin/administrators", label: "Administrators", icon: FiUsers },
      { href: "/admin/blog/applications", label: "Blogger applications", icon: FiBookOpen },
      { href: "/admin/blog/profiles", label: "Blogger profiles", icon: FiUsers },
    ],
  },
  {
    label: "School operations",
    items: [
      { href: "/admin/careers", label: "Careers", icon: FiBriefcase },
      { href: "/admin/clubs", label: "Clubs", icon: FiUsers },
      { href: "/admin/facilities", label: "Facilities", icon: FiGrid },
      { href: "/admin/achievements", label: "Achievements", icon: FiAward },
    ],
  },
  {
    label: "Account",
    items: [{ href: "/admin/settings", label: "My account", icon: FiSettings }],
  },
];

function isActive(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavigation({
  email,
  initialNewComplaintCount,
}: {
  email: string;
  initialNewComplaintCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [newComplaintCount, setNewComplaintCount] = useState(initialNewComplaintCount);
  const activeItem =
    NAV_GROUPS.flatMap((group) => group.items).find((item) =>
      isActive(pathname, item.href),
    ) ?? NAV_GROUPS[0]!.items[0]!;

  useEffect(() => {
    let active = true;
    const refreshCount = async () => {
      try {
        const response = await fetch("/api/admin/complaints/count", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const result = (await response.json()) as { count?: number };
        if (active && typeof result.count === "number") setNewComplaintCount(result.count);
      } catch {
        // Keep the last successful count when a polling request fails.
      }
    };
    refreshCount();
    const interval = window.setInterval(refreshCount, 15_000);
    const handleFocus = () => refreshCount();
    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const sidebar = (
    <div className="admin-sidebar-inner">
      <div className="admin-brand">
        <Link
          href="/admin"
          className="admin-brand-link"
          onClick={() => setOpen(false)}
        >
          <span className="admin-brand-mark">
            <img src="/kcmsc/kcmsc-logo.png" alt="" />
          </span>
          <span className="admin-brand-copy">
            <strong>K C Model School</strong>
            <small>Administration</small>
          </span>
        </Link>
        <span className="admin-brand-tag">CMS</span>
      </div>

      <nav className="admin-nav" aria-label="Administration sections">
        {NAV_GROUPS.map((group) => (
          <section className="admin-nav-group" key={group.label}>
            <h2>{group.label}</h2>
            <div className="admin-nav-items">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`admin-nav-link${active ? " is-active" : ""}`}
                  >
                    <Icon aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.href === "/admin/complaints" && newComplaintCount > 0 ? (
                      <span className="admin-nav-badge" aria-label={`${newComplaintCount} new complaints`}>
                        {newComplaintCount} NEW
                      </span>
                    ) : null}
                    {active ? <FiChevronRight aria-hidden="true" className="admin-nav-current" /> : null}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <p>Signed in as</p>
        <strong title={email}>{email}</strong>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <>
      <aside className="admin-sidebar admin-sidebar-desktop">{sidebar}</aside>

      <div className="admin-mobile-bar">
        <Link href="/admin" className="admin-mobile-brand">
          <span className="admin-brand-mark">
            <img src="/kcmsc/kcmsc-logo.png" alt="" />
          </span>
          <span>KCMSC <small>Admin</small></span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin navigation"
          className="admin-menu-button"
        >
          <FiMenu aria-hidden="true" />
        </button>
      </div>

      <header className="admin-topbar">
        <div className="admin-breadcrumb">
          <Link href="/admin">Administration</Link>
          <FiChevronRight aria-hidden="true" />
          <span>{activeItem.label}</span>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="admin-view-site"
        >
          <FiExternalLink aria-hidden="true" />
          View website
        </a>
      </header>

      {open ? (
        <div className="admin-drawer">
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setOpen(false)}
            className="admin-drawer-backdrop"
          />
          <aside className="admin-sidebar admin-sidebar-mobile">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close admin navigation"
              className="admin-drawer-close"
            >
              <FiX aria-hidden="true" />
            </button>
            {sidebar}
          </aside>
        </div>
      ) : null}
    </>
  );
}
