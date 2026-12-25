"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";

const navLinks = [
  { href: "/build", label: "Builder" },
  { href: "/improve", label: "Upload & review" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E4E1D9] bg-[#FAF9F6]/92 backdrop-blur-md dark:border-[#2C2B27] dark:bg-[#111110]/92">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-baseline gap-2 text-[#141413] transition-opacity hover:opacity-75 dark:text-[#F4F3EE]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-[1px] bg-[#1B4332] dark:bg-[#74C69D]"
          />
          <span className="font-serif text-[21px] font-medium tracking-[-0.02em]">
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
                className="nav-link text-[13.5px] font-medium text-[#57534E] transition-colors hover:text-[#141413] dark:text-[#A6A29A] dark:hover:text-[#F4F3EE]"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E1D9] text-[#57534E] transition-colors hover:border-[#141413]/30 hover:text-[#141413] dark:border-[#2C2B27] dark:text-[#A6A29A] dark:hover:border-[#F4F3EE]/30 dark:hover:text-[#F4F3EE]"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/build"
            className="hidden rounded-md bg-[#1B4332] px-3.5 py-1.5 text-[13px] font-medium text-[#FAF9F6] transition-colors hover:bg-[#143225] dark:bg-[#74C69D] dark:text-[#111110] dark:hover:bg-[#95D5B2] sm:inline-flex"
          >
            Open editor
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E1D9] text-[#141413] dark:border-[#2C2B27] dark:text-[#F4F3EE] md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-site-menu"
          aria-label="Mobile navigation"
          className="border-t border-[#E4E1D9] bg-[#FAF9F6] px-4 py-3 dark:border-[#2C2B27] dark:bg-[#111110] md:hidden"
        >
          <ul className="divide-y divide-[#E4E1D9] dark:divide-[#2C2B27]">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`block py-2.5 text-sm font-medium ${
                      active
                        ? "text-[#1B4332] dark:text-[#74C69D]"
                        : "text-[#141413] dark:text-[#F4F3EE]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
