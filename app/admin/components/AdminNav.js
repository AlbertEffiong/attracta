"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview", key: null },
  { href: "/admin/products", label: "Clothes", key: "products" },
  { href: "/admin/orders", label: "Orders", key: "orders" },
  { href: "/admin/payments", label: "Payments", key: "payments" },
  { href: "/admin/messages", label: "Messages", key: "messages" },
  { href: "/admin/subscribers", label: "Subscribers", key: "subscribers" },
  { href: "/admin/content", label: "Site content", key: null }
];

export default function AdminNav({ counts }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <nav className="admin-nav" aria-label="Admin navigation">
      <span className="admin-nav__label">Manage</span>
      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`admin-nav__link${active ? " is-active" : ""}`}
          >
            {link.label}
            {link.key && counts?.[link.key] != null && (
              <span className="admin-nav__count">{counts[link.key]}</span>
            )}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={logout}
        className="admin-nav__link"
        style={{
          background: "none",
          border: 0,
          borderTop: "1px solid rgba(247,242,234,0.16)",
          borderLeft: "2px solid transparent",
          width: "100%",
          textAlign: "left",
          cursor: "pointer",
          fontFamily: "var(--sans)",
          marginTop: "0.6rem"
        }}
      >
        Sign out
      </button>
    </nav>
  );
}
