"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Clock,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Grid3X3,
  Home,
  Image as ImageIcon,
  Plus,
  Sparkles,
  User,
} from "lucide-react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  SkeletonBlock,
  StatusBadge,
} from "@/components/ui";

interface OverviewData {
  stats: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    totalSkills: number;
    totalExperiences: number;
    totalEducation: number;
    totalAchievements: number;
    totalLearning: number;
    uploadedMediaCount: number;
    lastPortfolioUpdate: string | null;
  };
  pendingDrafts: Array<{
    type: string;
    label: string;
    href: string;
    state: string;
    updatedAt: string | null;
  }>;
  recentlyEdited: Array<{
    id: string;
    entityType: string;
    entityLabel: string;
    action: string;
    version: number;
    actorEmail: string;
    createdAt: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    actorEmail: string;
    createdAt: string;
  }>;
}

export default function DashboardOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/overview")
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error || "Failed to load overview");
        setData(json as OverviewData);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Could not load MongoDB overview",
        );
      });
  }, []);

  if (error) {
    return (
      <Card>
        <CardBody className="py-10 text-center">
          <p className="text-sm font-medium text-[var(--accent-bright)]">
            {error}
          </p>
        </CardBody>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
        </div>
      </div>
    );
  }

  const { stats } = data;
  const statCards = [
    {
      label: "Total Projects",
      value: stats.totalProjects,
      icon: FolderKanban,
      href: "/content/projects",
    },
    {
      label: "Published Projects",
      value: stats.publishedProjects,
      icon: Sparkles,
      href: "/content/projects",
    },
    {
      label: "Draft Projects",
      value: stats.draftProjects,
      icon: FileText,
      href: "/content/projects",
    },
    {
      label: "Total Skills",
      value: stats.totalSkills,
      icon: Grid3X3,
      href: "/content/skills",
    },
    {
      label: "Experience Entries",
      value: stats.totalExperiences,
      icon: Briefcase,
      href: "/content/experience",
    },
    {
      label: "Education Entries",
      value: stats.totalEducation,
      icon: GraduationCap,
      href: "/content/education",
    },
    {
      label: "Achievements",
      value: stats.totalAchievements,
      icon: Award,
      href: "/content/achievements",
    },
    {
      label: "Learning Topics",
      value: stats.totalLearning,
      icon: BookOpen,
      href: "/content/learning",
    },
    {
      label: "Uploaded Media",
      value: stats.uploadedMediaCount,
      icon: ImageIcon,
      href: "/assets/media",
    },
    {
      label: "Last Portfolio Update",
      value: stats.lastPortfolioUpdate
        ? new Date(stats.lastPortfolioUpdate).toLocaleDateString()
        : "Not published",
      icon: Clock,
      href: "/config/revisions",
      small: true,
    },
  ];

  const quickActions = [
    { label: "Add Project", href: "/content/projects/new", icon: Plus },
    { label: "Edit Homepage", href: "/content/hero", icon: Home },
    { label: "Edit About Section", href: "/content/about", icon: User },
    { label: "Add Experience", href: "/content/experience", icon: Briefcase },
    { label: "Add Achievement", href: "/content/achievements", icon: Award },
    { label: "Add Skill", href: "/content/skills", icon: Grid3X3 },
    { label: "Upload Resume", href: "/assets/resume", icon: FileText },
    { label: "Preview Website", href: "/preview", icon: Eye },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Live MongoDB Status
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Portfolio <span className="font-editorial text-[var(--accent-bright)]">Overview</span>
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Real-time counts, pending drafts, and activity directly from your
            database.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/preview">
            <Button variant="secondary" size="sm">
              <Eye className="h-3.5 w-3.5" /> Preview Draft Site
            </Button>
          </Link>
          <Link href="/content/projects/new">
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" /> New Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Real MongoDB Stats Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/50"
            >
              <div className="flex items-center justify-between text-[var(--text-quiet)]">
                <Icon className="h-4 w-4 group-hover:text-[var(--accent-bright)]" />
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div
                className={`mt-3 font-semibold tracking-tight text-[var(--text)] ${
                  item.small ? "text-sm" : "text-2xl"
                }`}
              >
                {item.value}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {item.label}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader
          title="Quick Actions"
          description="Jump directly into common content updates"
        />
        <CardBody>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <Link
                  key={qa.label}
                  href={qa.href}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--surface-subtle)]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--accent-bright)]" />
                  <span>{qa.label}</span>
                </Link>
              );
            })}
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Drafts awaiting publication */}
        <Card>
          <CardHeader
            title="Draft Content Awaiting Publication"
            description="Changes saved in MongoDB not yet live"
          />
          <CardBody className="space-y-2.5">
            {data.pendingDrafts.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                All sections and projects match live published content.
              </p>
            ) : (
              data.pendingDrafts.map((d, i) => (
                <Link
                  key={d.href + i}
                  href={d.href}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 hover:border-[var(--accent)]/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text)]">
                      {d.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {d.state}
                    </p>
                  </div>
                  <StatusBadge tone="dirty">Review</StatusBadge>
                </Link>
              ))
            )}
          </CardBody>
        </Card>

        {/* Recently Edited */}
        <Card>
          <CardHeader
            title="Recently Edited Content"
            description="Latest revisions saved to MongoDB"
            action={
              <Link
                href="/config/revisions"
                className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
              >
                All revisions
              </Link>
            }
          />
          <CardBody className="space-y-2.5">
            {data.recentlyEdited.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No revisions recorded yet.
              </p>
            ) : (
              data.recentlyEdited.slice(0, 7).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[var(--text)]">
                      {r.entityLabel}
                    </p>
                    <p className="text-[11px] text-[var(--text-quiet)]">
                      v{r.version} · {r.action} ·{" "}
                      {new Date(r.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge
                    tone={
                      r.action === "publish"
                        ? "published"
                        : r.action === "draft"
                          ? "draft"
                          : "neutral"
                    }
                  >
                    {r.action}
                  </StatusBadge>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* Recent Activity History */}
        <Card>
          <CardHeader
            title="Recent Activity History"
            description="Authenticated admin actions"
          />
          <CardBody className="space-y-2.5">
            {data.recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No activity logged yet.
              </p>
            ) : (
              data.recentActivity.slice(0, 7).map((a) => (
                <div
                  key={a.id}
                  className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-3 py-2.5"
                >
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-bright)]" />
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text)]">{a.summary}</p>
                    <p className="text-[10px] text-[var(--text-quiet)]">
                      {a.actorEmail || "system"} ·{" "}
                      {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
