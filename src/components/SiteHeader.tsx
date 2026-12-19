"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Menu, X } from "lucide-react";

const navLinks = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/privacy", label: "Privacy" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white shadow-xs">
            <FileText className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            Resume Builder
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="nav-link text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/improve"
            aria-current={pathname === "/improve" ? "page" : undefined}
            className={`hidden rounded-lg px-3 py-2 text-sm font-medium transition-colors sm:inline-flex ${
              pathname === "/improve"
                ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            Upload Resume
          </Link>
          <Link
            href="/build"
            aria-current={pathname === "/build" ? "page" : undefined}
            className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-800"
          >
            Start Building
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            {menuOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible mobile nav */}
      {menuOpen && (
        <nav
          id="mobile-site-menu"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 shadow-sm md:hidden"
        >
          <ul className="space-y-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-1">
              <Link
                href="/improve"
                aria-current={pathname === "/improve" ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Upload Resume
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
