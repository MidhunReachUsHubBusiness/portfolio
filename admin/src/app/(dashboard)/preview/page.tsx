"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  Monitor,
  Moon,
  RefreshCw,
  Smartphone,
  Sun,
  Tablet,
} from "lucide-react";
import {
  Button,
  Card,
  CardBody,
  SelectInput,
} from "@/components/ui";

export default function PreviewPortfolioPage() {
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [section, setSection] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  const issueToken = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/preview-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, theme }),
      });
      const json = (await res.json()) as { previewUrl?: string };
      if (json.previewUrl) {
        setPreviewUrl(json.previewUrl);
      }
    } finally {
      setLoading(false);
    }
  }, [section, theme]);

  useEffect(() => {
    void issueToken();
  }, [issueToken, nonce]);

  const frameWidth =
    viewport === "mobile"
      ? "390px"
      : viewport === "tablet"
        ? "768px"
        : "100%";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Protected Draft Preview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Preview Portfolio
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Inspect saved MongoDB draft content in the actual public portfolio
            before publishing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SelectInput
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="!w-auto text-xs"
            aria-label="Preview section"
          >
            <option value="">Hero / Top</option>
            <option value="about">About &amp; ID Card</option>
            <option value="skills">Skills Table</option>
            <option value="projects">Projects Ribbon</option>
            <option value="learning">Learning</option>
            <option value="journey">Journey Timeline</option>
            <option value="achievements">Achievements</option>
            <option value="contact">Contact &amp; Ember</option>
          </SelectInput>

          <Button
            type="button"
            size="sm"
            variant={viewport === "desktop" ? "primary" : "outline"}
            onClick={() => setViewport("desktop")}
          >
            <Monitor className="h-3.5 w-3.5" /> Desktop
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewport === "tablet" ? "primary" : "outline"}
            onClick={() => setViewport("tablet")}
          >
            <Tablet className="h-3.5 w-3.5" /> Tablet
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewport === "mobile" ? "primary" : "outline"}
            onClick={() => setViewport("mobile")}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
          >
            {theme === "light" ? (
              <>
                <Moon className="h-3.5 w-3.5" /> Dark
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" /> Light
              </>
            )}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setNonce((n) => n + 1)}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          {previewUrl && (
            <a href={previewUrl} target="_blank" rel="noopener noreferrer">
              <Button type="button" size="sm" variant="outline">
                <ExternalLink className="h-3.5 w-3.5" /> Open Tab
              </Button>
            </a>
          )}
        </div>
      </div>

      <Card>
        <CardBody className="flex justify-center overflow-x-auto bg-[var(--bg)] p-4">
          {loading || !previewUrl ? (
            <div className="flex h-[68vh] w-full items-center justify-center text-xs text-[var(--text-muted)]">
              Signing protected draft preview session...
            </div>
          ) : (
            <iframe
              key={previewUrl + nonce}
              src={previewUrl}
              title="Draft portfolio preview"
              style={{ width: frameWidth }}
              className="h-[74vh] rounded-2xl border border-[var(--border-strong)] bg-white shadow-[var(--shadow-lg)] transition-all duration-200"
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
