"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAdmin } from "@/components/providers";

export interface SingletonState<T> {
  id: string;
  status: "draft" | "published";
  draft: T;
  published: T;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
}

export function useSingletonEditor<T>(type: string) {
  const { toast, setDirty } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [record, setRecord] = useState<SingletonState<T> | null>(null);
  const [form, setFormState] = useState<T | null>(null);
  const baselineRef = useRef<string>("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/singleton/${type}`);
      const json = (await res.json()) as {
        item?: SingletonState<T>;
        error?: string;
      };
      if (!res.ok || !json.item) {
        throw new Error(json.error || "Failed to load content");
      }
      setRecord(json.item);
      setFormState(json.item.draft);
      baselineRef.current = JSON.stringify(json.item.draft);
      setDirty(false);
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Failed to load data",
      });
    } finally {
      setLoading(false);
    }
  }, [type, setDirty, toast]);

  useEffect(() => {
    void load();
    return () => setDirty(false);
  }, [load, setDirty]);

  const setForm = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setFormState((prev) => {
        if (!prev) return prev;
        return typeof updater === "function"
          ? (updater as (p: T) => T)(prev)
          : updater;
      });
    },
    [],
  );

  const isDirty = Boolean(
    form && JSON.stringify(form) !== baselineRef.current,
  );

  // React may run form updaters during render. Notify Providers after commit.
  useEffect(() => {
    setDirty(isDirty);
  }, [isDirty, setDirty]);

  const submit = useCallback(
    async (mode: "draft" | "publish", silent = false) => {
      if (!form || !record) return;
      setSaving(true);
      try {
        const res = await fetch(`/api/singleton/${type}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            data: form,
            expectedVersion: record.version,
          }),
        });
        const json = (await res.json()) as {
          item?: SingletonState<T>;
          revalidated?: boolean;
          error?: string;
        };
        if (!res.ok || !json.item) {
          throw new Error(json.error || "Save failed");
        }
        setRecord(json.item);
        setFormState(json.item.draft);
        baselineRef.current = JSON.stringify(json.item.draft);
        setDirty(false);
        if (!silent) {
          toast({
            kind: "success",
            title:
              mode === "publish"
                ? "Published to live portfolio"
                : "Draft saved to MongoDB",
            description:
              mode === "publish" && json.revalidated
                ? "Public portfolio cache refreshed immediately."
                : undefined,
          });
        }
      } catch (err) {
        if (!silent) {
          toast({
            kind: "error",
            title: err instanceof Error ? err.message : "Save failed",
          });
        }
      } finally {
        setSaving(false);
      }
    },
    [form, record, setDirty, toast, type],
  );

  // Automatic debounced draft saving after 6 seconds of inactivity
  useEffect(() => {
    if (!autoSave || !isDirty || saving) return;
    const timer = setTimeout(() => {
      void submit("draft", true);
    }, 6000);
    return () => clearTimeout(timer);
  }, [autoSave, isDirty, saving, submit]);

  const discard = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/singleton/${type}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        item?: SingletonState<T>;
        error?: string;
      };
      if (!res.ok || !json.item) {
        throw new Error(json.error || "Discard failed");
      }
      setRecord(json.item);
      setFormState(json.item.draft);
      baselineRef.current = JSON.stringify(json.item.draft);
      setDirty(false);
      toast({ kind: "info", title: "Draft reverted to published version" });
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Discard failed",
      });
    } finally {
      setSaving(false);
    }
  }, [setDirty, toast, type]);

  return {
    loading,
    saving,
    record,
    form,
    setForm,
    isDirty,
    autoSave,
    setAutoSave,
    saveDraft: () => submit("draft", false),
    publish: () => submit("publish", false),
    discard,
    reload: load,
  };
}
