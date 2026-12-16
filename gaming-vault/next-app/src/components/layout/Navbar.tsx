"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bot,
  Compass,
  Gamepad2,
  Heart,
  Home,
  Library,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";

export interface NavbarUser {
  id: string;
  email: string | null;
}

interface NavbarProps {
  user: NavbarUser | null;
  unreadCount?: number;
  isAdmin?: boolean;
}

interface NavItem {
  label: string;
  href: string;
  icon: typeof Home;
  badge?: number;
}

const BASE_NAV_LINKS: readonly NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Library", href: "/library", icon: Library },
  { label: "Community", href: "/community", icon: MessageSquare },
  { label: "AI Assistant", href: "/assistant", icon: Bot },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Account", href: "/account", icon: User },
];

export function Navbar({
  user,
  unreadCount = 0,
  isAdmin = false,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const navLinks: NavItem[] = [
    ...BASE_NAV_LINKS.map((item) =>
      item.href === "/notifications" && unreadCount > 0
        ? { ...item, badge: unreadCount }
        : item
    ),
    ...(isAdmin ? [{ label: "Admin", href: "/admin", icon: Shield }] : []),
  ];

  const closeDrawer = () => {
    setMobileOpen(false);
    toggleButtonRef.current?.focus();
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const getFocusableElements = (): HTMLElement[] => {
      if (!drawerRef.current) return [];
      const selector =
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      return Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(selector)
      ).filter((el) => !el.hasAttribute("aria-hidden"));
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        toggleButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab") {
        const focusable = getFocusableElements();
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const activeEl = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (
            !activeEl ||
            activeEl === first ||
            !drawerRef.current?.contains(activeEl)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          !activeEl ||
          activeEl === last ||
          !drawerRef.current?.contains(activeEl)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-vault-border bg-vault-bg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight text-vault-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-blue"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-electric-blue/40 bg-electric-blue/10 text-electric-blue">
            <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            GameVault <span className="text-electric-blue">2.0</span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue ${
                  active
                    ? "bg-vault-surface text-electric-blue"
                    : "text-slate-300 hover:bg-vault-surface hover:text-vault-text"
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className="inline-flex min-w-5 items-center justify-center rounded-full bg-crimson px-1.5 py-0.5 text-[11px] font-bold leading-none text-white"
                    aria-label={`${item.badge} unread`}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                href="/account"
                className="max-w-[160px] truncate rounded-lg border border-vault-border bg-vault-surface px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-electric-blue/50 hover:text-vault-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                title={user.email ?? "Account"}
              >
                {user.email ?? "Signed in"}
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-crimson/60 hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-vault-border bg-vault-surface px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-electric-blue/50 hover:text-vault-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-electric-blue px-3 py-2 text-sm font-semibold text-vault-bg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Register
              </Link>
            </>
          )}
        </div>

        <button
          ref={toggleButtonRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-vault-border bg-vault-surface text-slate-200 transition-colors hover:border-electric-blue/50 hover:text-vault-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/75"
            aria-hidden="true"
            onClick={closeDrawer}
          />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-y-auto border-l border-vault-border bg-vault-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-vault-border pb-4">
              <span className="text-base font-bold text-vault-text">
                GameVault <span className="text-electric-blue">2.0</span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-vault-border bg-vault-elevated text-slate-200 hover:border-electric-blue/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile links" className="mt-6 flex flex-col gap-1.5">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue ${
                      active
                        ? "bg-vault-elevated text-electric-blue"
                        : "text-slate-200 hover:bg-vault-elevated hover:text-vault-text"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-crimson px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-vault-border pt-6">
              {user ? (
                <div className="space-y-3">
                  <p className="truncate text-xs text-slate-400">
                    Signed in as{" "}
                    <span className="font-medium text-vault-text">
                      {user.email ?? "User"}
                    </span>
                  </p>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-vault-border bg-vault-elevated px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-crimson/60 hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-vault-border bg-vault-elevated px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-electric-blue/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-electric-blue px-4 py-2.5 text-sm font-semibold text-vault-bg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
