"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark, Icon, type IconName } from "./icons";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/distribution", label: "Give ration", icon: "give" },
  { href: "/families", label: "Register a family", icon: "register" },
  { href: "/stock", label: "Stock", icon: "stock" },
  { href: "/approvals", label: "Supervisor Approval", icon: "approval" },
  { href: "/report", label: "Monthly report", icon: "report" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <aside className="rail">
      <Link href="/" className="brand">
        <BrandMark />
        <span>
          Ration Desk
          <small>Monthly ration, Karachi</small>
        </span>
      </Link>
      <nav className="nav" aria-label="Main">
        {LINKS.map(({ href, label, icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            <Icon name={icon} size={20} />
            <span className="label">{label}</span>
          </Link>
        ))}
      </nav>
      <p className="rail-foot">Made-up demo data only.</p>
    </aside>
  );
}
