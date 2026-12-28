"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  BookOpen,
  Briefcase,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Grid3X3,
  History,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Share2,
  Shield,
  Sun,
  Terminal,
  User,
  X,
} from "lucide-react";
import { useAdmin } from "./providers";

interface NavGroup {
  label: string;
  items: Array<{
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    external?: boolean;
  }>;
}

const PORTFOLIO_URL = (
  process.env.NEXT_PUBLIC_PORTFOLIO_URL || "http://localhost:3000"
).replace(/\/$/, "");

const NAV_GROUPS: NavGroup[] = [
  {
    label: "DASHBOARD",
    items: [{ label: "Overview", href: "/", icon: LayoutDashboard }],
  },
  {
    label: "PORTFOLIO CONTENT",
    items: [
      { label: "Home / Hero", href: "/content/hero", icon: Home },
      {
        label: "Developer Workspace",
        href: "/content/workspace",
        icon: Terminal,
      },
      { label: "About Me", href: "/content/about", icon: User },
      { label: "Projects", href: "/content/projects", icon: FolderKanban },
      { label: "Experience", href: "/content/experience", icon: Briefcase },
      { label: "Education", href: "/content/education", icon: GraduationCap },
      { label: "Skills", href: "/content/skills", icon: Grid3X3 },
      { label: "Learning", href: "/content/learning", icon: BookOpen },
      { label: "Achievements", href: "/content/achievements", icon: Award },
      { label: "Contact", href: "/content/contact", icon: Mail },
    ],
  },
  {
    label: "ASSETS",
    items: [
      { label: "Media Library", href: "/assets/media", icon: ImageIcon },
      { label: "Resume Management", href: "/assets/resume", icon: FileText },
    ],
  },
  {
    label: "CONFIGURATION",
    items: [
      { label: "Navigation", href: "/config/navigation", icon: Compass },
      { label: "Social Links", href: "/config/social", icon: Share2 },
      { label: "SEO Management", href: "/config/seo", icon: Globe },
      { label: "Website Settings", href: "/config/settings", icon: Settings },
      { label: "Account Settings", href: "/config/account", icon: Shield },
    ],
  },
];

const BREADCRUMB_MAP: Record<string, string> = {
  content: "Portfolio Content",
  assets: "Assets",
  config: "Configuration",
  hero: "Home / Hero",
  workspace: "Developer Workspace",
  about: "About Me",
  projects: "Projects",
  new: "New Project",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  learning: "Learning",
  achievements: "Achievements",
  contact: "Contact",
  media: "Media Library",
  resume: "Resume Management",
  navigation: "Navigation",
  social: "Social Links",
  seo: "SEO Management",
  settings: "Website Settings",
  account: "Account Settings",
  revisions: "Revision History",
  preview: "Preview Portfolio",
};

interface SearchHit {
  label: string;
  group: string;
  href: string;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, toggleTheme, isDirty, confirm, setDirty } = useAdmin();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  // Cmd/Ctrl + K focuses global search
  useEffect(() => {
    const inputId = "admin-global-search";
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById(inputId)?.focus();
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchHits([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const json = (await res.json()) as { results?: SearchHit[] };
        setSearchHits(json.results || []);
      } catch {
        setSearchHits([]);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function safeNavigate(href: string) {
    if (isDirty) {
      const ok = await confirm({
        title: "Leave with unsaved changes?",
        description:
          "You have unsaved changes on this page. Leaving now will discard local unsaved form edits.",
        confirmLabel: "Leave Page",
        destructive: true,
      });
      if (!ok) return;
      setDirty(false);
    }
    setMobileOpen(false);
    setSearchOpen(false);
    setProfileOpen(false);
    router.push(href);
  }

  const segments = pathname.split("/").filter(Boolean);

  function renderSidebarNav(isMobile = false) {
    return (
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-4">
          <button
            type="button"
            onClick={() => void safeNavigate("/")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--text)] text-[var(--bg)] shadow-xs">
              <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M10 45V20h7l8 12 8-12h7v25h-7V31l-8 11-8-11v14Z"
                  fill="currentColor"
                />
                <circle cx="50" cy="41" r="5" fill="#ff243e" />
              </svg>
            </span>
            {(!collapsed || isMobile) && (
              <div>
                <div className="text-xs font-semibold tracking-tight text-[var(--text)]">
                  Midhun <span className="font-editorial text-[var(--accent-bright)]">CMS</span>
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-quiet)]">
                  Studio Admin
                </div>
              </div>
            )}
          </button>
          {isMobile && (
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Admin sidebar navigation"
          className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {(!collapsed || isMobile) && (
                <div className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold tracking-widest text-[var(--text-quiet)]">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      title={collapsed && !isMobile ? item.label : undefined}
                      onClick={() => void safeNavigate(item.href)}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent-bright)]"
                          : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-[var(--accent-bright)]" : ""
                        }`}
                      />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Additional Actions */}
          <div className="border-t border-[var(--border)] pt-4">
            {(!collapsed || isMobile) && (
              <div className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold tracking-widest text-[var(--text-quiet)]">
                ADDITIONAL ACTIONS
              </div>
            )}
            <div className="space-y-0.5">
              <button
                type="button"
                title={collapsed && !isMobile ? "Preview Portfolio" : undefined}
                onClick={() => void safeNavigate("/preview")}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                  pathname.startsWith("/preview")
                    ? "bg-[var(--accent-soft)] text-[var(--accent-bright)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                }`}
              >
                <Eye className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>Preview Portfolio</span>}
              </button>

              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                title={collapsed && !isMobile ? "View Live Portfolio" : undefined}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>View Live Portfolio</span>}
              </a>

              <button
                type="button"
                title={collapsed && !isMobile ? "Logout" : undefined}
                onClick={() => void signOut({ callbackUrl: "/login" })}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-red-500 transition-colors hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>Logout</span>}
              </button>
            </div>
          </div>
        </nav>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-200 lg:block ${
          collapsed ? "w-[68px]" : "w-64"
        }`}
      >
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative z-10 h-full w-64 border-r border-[var(--border)] bg-[var(--surface)]"
            >
              {renderSidebarNav(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Open mobile navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
              className="hidden rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {/* Breadcrumbs */}
            <nav
              aria-label="Breadcrumb"
              className="hidden items-center gap-1.5 text-xs text-[var(--text-muted)] sm:flex"
            >
              <Link
                href="/"
                className="font-medium hover:text-[var(--text)]"
              >
                Dashboard
              </Link>
              {segments.map((seg, i) => (
                <React.Fragment key={seg + i}>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-quiet)]" />
                  <span
                    className={
                      i === segments.length - 1
                        ? "font-medium text-[var(--text)]"
                        : ""
                    }
                  >
                    {BREADCRUMB_MAP[seg] || seg}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs">
                <Search className="h-3.5 w-3.5 text-[var(--text-quiet)]" />
                <input
                  id="admin-global-search"
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search CMS... (⌘K)"
                  className="w-24 bg-transparent text-[var(--text)] placeholder:text-[var(--text-quiet)] focus:outline-none sm:w-52"
                />
              </div>

              {searchOpen && searchQuery.trim() && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
                  {searchHits.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-[var(--text-muted)]">
                      No matching content found.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto py-1">
                      {searchHits.map((hit, idx) => (
                        <button
                          key={hit.href + hit.label + idx}
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            void safeNavigate(hit.href);
                          }}
                          className="flex w-full items-center justify-between px-3.5 py-2 text-left text-xs hover:bg-[var(--surface-elevated)]"
                        >
                          <span className="truncate font-medium text-[var(--text)]">
                            {hit.label}
                          </span>
                          <span className="ml-2 shrink-0 rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                            {hit.group}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void safeNavigate("/preview")}
              className="hidden items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] md:inline-flex"
            >
              <Eye className="h-3.5 w-3.5 text-[var(--accent-bright)]" />
              Preview
            </button>

            <button
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={toggleTheme}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">
                  {(session?.user?.name || "M").slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline">
                  {session?.user?.name || "Admin"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] py-1 shadow-[var(--shadow-lg)]">
                  <div className="border-b border-[var(--border)] px-3.5 py-2.5">
                    <p className="text-xs font-semibold text-[var(--text)]">
                      {session?.user?.name || "Admin"}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {session?.user?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void safeNavigate("/config/revisions")}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                  >
                    <History className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    Revision History
                  </button>
                  <button
                    type="button"
                    onClick={() => void safeNavigate("/config/account")}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                  >
                    <Layers className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    Account Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut({ callbackUrl: "/login" })}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs text-red-500 hover:bg-red-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
