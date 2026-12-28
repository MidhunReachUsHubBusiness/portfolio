"use client";

import React from "react";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)] ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-[var(--text)]">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function CardBody({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-9 px-4 text-sm rounded-xl gap-2",
    lg: "h-10 px-5 text-sm rounded-xl gap-2",
  };
  const variants = {
    primary:
      "bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-bright)] shadow-xs disabled:opacity-50",
    secondary:
      "bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-subtle)] disabled:opacity-50",
    outline:
      "bg-transparent border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-50",
    ghost:
      "bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-50",
    danger:
      "bg-red-600/15 border border-red-500/30 text-red-500 hover:bg-red-600 hover:text-white disabled:opacity-50",
  };
  return (
    <button
      {...props}
      className={`inline-flex cursor-pointer items-center justify-center font-medium transition-colors ${sizes[size]} ${variants[variant]} ${className}`}
    />
  );
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: "published" | "draft" | "archived" | "dirty" | "neutral";
  children: React.ReactNode;
}) {
  const styles = {
    published:
      "bg-emerald-500/12 text-emerald-500 border-emerald-500/25",
    draft: "bg-amber-500/12 text-amber-500 border-amber-500/25",
    archived: "bg-zinc-500/12 text-zinc-400 border-zinc-500/25",
    dirty:
      "bg-[var(--accent-soft)] text-[var(--accent-bright)] border-[var(--accent)]/30",
    neutral:
      "bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border)]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function Field({
  label,
  hint,
  error,
  valueLength,
  recommendedMax,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  valueLength?: number;
  recommendedMax?: number;
  required?: boolean;
  children: React.ReactNode;
}) {
  const overRecommended =
    typeof valueLength === "number" &&
    typeof recommendedMax === "number" &&
    valueLength > recommendedMax;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-[var(--text)]">
          {label}
          {required && (
            <span className="ml-1 text-[var(--accent-bright)]">*</span>
          )}
        </label>
        {typeof valueLength === "number" && (
          <span
            className={`font-mono text-[11px] ${
              overRecommended
                ? "text-amber-500"
                : "text-[var(--text-quiet)]"
            }`}
          >
            {valueLength}
            {recommendedMax ? ` / ${recommendedMax} rec.` : ""}
          </span>
        )}
      </div>
      {children}
      {overRecommended && !error && (
        <p className="text-[11px] text-amber-500">
          Text is longer than recommended ({recommendedMax} chars) and may wrap
          or overflow in tight layouts.
        </p>
      )}
      {hint && !error && (
        <p className="text-[11px] text-[var(--text-quiet)]">{hint}</p>
      )}
      {error && (
        <p className="text-[11px] font-medium text-[var(--accent-bright)]">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-quiet)] focus:border-[var(--accent)] focus:outline-none";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`${inputClass} ${props.className || ""}`}
    />
  );
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      {...props}
      className={`${inputClass} min-h-[88px] resize-y ${props.className || ""}`}
    />
  );
}

export function SelectInput(
  props: React.SelectHTMLAttributes<HTMLSelectElement>,
) {
  return (
    <select
      {...props}
      className={`${inputClass} ${props.className || ""}`}
    />
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-3.5 py-2.5">
      <div>
        <div className="text-xs font-medium text-[var(--text)]">{label}</div>
        {description && (
          <div className="text-[11px] text-[var(--text-muted)]">
            {description}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
          checked
            ? "border-[var(--accent)] bg-[var(--accent)]"
            : "border-[var(--border-strong)] bg-[var(--surface-subtle)]"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[var(--surface-subtle)] ${className}`}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-elevated)] text-[var(--text-muted)]">
        {icon}
      </div>
      <h3 className="mt-3 text-sm font-semibold text-[var(--text)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
