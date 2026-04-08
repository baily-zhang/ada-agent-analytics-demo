"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/", label: "Overview" },
  { href: "/diagnostics", label: "Diagnostics" },
  { href: "/recommendations", label: "Recommendations" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-main">
        <div className="brand-block">
          <span className="brand-kicker">Prototype</span>
          <strong>Agent Performance Console</strong>
          <p>
            Manager-facing product prototype for diagnosing AI quality, root causes,
            and next actions.
          </p>
        </div>
        <nav className="sidebar-nav" aria-label="Primary">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pathname === item.href ? "sidebar-link active" : "sidebar-link"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="sidebar-card sidebar-floating-card">
        <span className="sidebar-card-label">Operating thesis</span>
        <strong className="sidebar-card-title">Answer accountability</strong>
        <p>
          The product value is not just generating answers. It is giving teams a
          credible way to inspect, trust, and improve them.
        </p>
        <div className="sidebar-points">
          <span>Signal before storytelling</span>
          <span>Root cause before recommendations</span>
          <span>Actions before reporting</span>
        </div>
      </div>
    </aside>
  );
}
