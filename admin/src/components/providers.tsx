"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type AdminTheme = "light" | "dark";

interface ToastItem {
  id: string;
  kind: "success" | "error" | "info";
  title: string;
  description?: string;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface AdminContextValue {
  theme: AdminTheme;
  toggleTheme: () => void;
  setTheme: (theme: AdminTheme) => void;
  toast: (item: Omit<ToastItem, "id">) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  isDirty: boolean;
  setDirty: (dirty: boolean) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AdminTheme>("dark");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isDirty, setDirty] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (v: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("admin-theme");
    const initial: AdminTheme =
      saved === "light" || saved === "dark"
        ? saved
        : window.matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark";
    setThemeState(initial);
    document.documentElement.setAttribute("data-admin-theme", initial);
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const setTheme = useCallback((next: AdminTheme) => {
    setThemeState(next);
    localStorage.setItem("admin-theme", next);
    document.documentElement.setAttribute("data-admin-theme", next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const toast = useCallback((item: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...item, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  function resolveConfirm(value: boolean) {
    if (confirmState) {
      confirmState.resolve(value);
      setConfirmState(null);
    }
  }

  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">
        <AdminContext.Provider
          value={{
            theme,
            toggleTheme,
            setTheme,
            toast,
            confirm,
            isDirty,
            setDirty,
          }}
        >
          {children}

          {/* Toast Stack */}
          <div
            aria-live="polite"
            className="fixed bottom-4 right-4 z-[90] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
          >
            {toasts.map((t) => (
              <div
                key={t.id}
                role="status"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm shadow-[var(--shadow-lg)]"
              >
                {t.kind === "success" && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                )}
                {t.kind === "error" && (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bright)]" />
                )}
                {t.kind === "info" && (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--text)]">{t.title}</p>
                  {t.description && (
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {t.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() =>
                    setToasts((prev) => prev.filter((x) => x.id !== t.id))
                  }
                  className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Confirmation Dialog */}
          {confirmState && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            >
              <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]">
                <h3
                  id="confirm-title"
                  className="text-base font-semibold text-[var(--text)]"
                >
                  {confirmState.options.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {confirmState.options.description}
                </p>
                <div className="mt-6 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => resolveConfirm(false)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                  >
                    {confirmState.options.cancelLabel || "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveConfirm(true)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
                      confirmState.options.destructive
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-[var(--accent)] hover:bg-[var(--accent-bright)]"
                    }`}
                  >
                    {confirmState.options.confirmLabel || "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </AdminContext.Provider>
      </MotionConfig>
    </SessionProvider>
  );
}
