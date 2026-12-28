"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Monitor,
  Moon,
  Plus,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
} from "lucide-react";
import { type HeroData, type HeroCtaButton } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
import { SortableList } from "@/components/sortable-list";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  SelectInput,
  SkeletonBlock,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

function renderHeroPhrase(
  text: string,
  phrase: string,
  emphasisStyle: HeroData["emphasisStyle"],
) {
  if (!phrase || !text.toLowerCase().includes(phrase.toLowerCase())) {
    return text;
  }
  const idx = text.toLowerCase().indexOf(phrase.toLowerCase());
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + phrase.length);
  const after = text.slice(idx + phrase.length);
  const cls =
    emphasisStyle === "italic-serif-red"
      ? "font-editorial text-[#ff243e]"
      : emphasisStyle === "serif-red"
        ? "font-serif text-[#ff243e]"
        : emphasisStyle === "bold-accent"
          ? "font-bold text-[#ff243e]"
          : "underline decoration-[#ff243e] decoration-2 underline-offset-4";

  return (
    <>
      {before}
      <span className={cls}>{match}</span>
      {after}
    </>
  );
}

export default function HeroAdminPage() {
  const editor = useSingletonEditor<HeroData>("hero");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">("light");

  if (editor.loading || !editor.form || !editor.record) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-96" />
      </div>
    );
  }

  const form = editor.form;
  const overflowWarnings: string[] = [];
  if (form.headingLine1.length > 16) {
    overflowWarnings.push("Heading Line 1 exceeds 16 chars and may wrap on 390px mobile.");
  }
  if (form.headingLine2.length > 16) {
    overflowWarnings.push("Heading Line 2 exceeds 16 chars and may wrap on 390px mobile.");
  }
  if (form.highlightedLine3.length > 14) {
    overflowWarnings.push("Highlighted Line 3 exceeds 14 chars and may wrap.");
  }
  if (form.descriptionPrimary.length > 90) {
    overflowWarnings.push("Primary description exceeds 90 chars and may push hero CTAs down.");
  }
  if (form.ctaButtons.filter((b) => b.isVisible).length > 3) {
    overflowWarnings.push("More than 3 visible CTA buttons may wrap onto multiple lines.");
  }

  const orderedButtons = [...form.ctaButtons].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  const highlightClass =
    form.emphasisStyle === "italic-serif-red"
      ? "font-editorial font-normal text-[#ff243e]"
      : form.emphasisStyle === "serif-red"
        ? "font-serif font-normal text-[#ff243e]"
        : form.emphasisStyle === "bold-accent"
          ? "font-bold text-[#ff243e]"
          : "underline decoration-[#ff243e] decoration-4 underline-offset-4";

  const previewWidthClass =
    viewport === "mobile"
      ? "max-w-[360px]"
      : viewport === "tablet"
        ? "max-w-[680px]"
        : "w-full";

  return (
    <div>
      <PublishBar
        title="Home / Hero"
        subtitle="Manage identity label, structured hero display lines, description, and CTA buttons."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="hero"
        previewSection=""
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Form Column */}
        <div className="space-y-5 xl:col-span-7">
          {overflowWarnings.length > 0 && (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-500">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4" /> Layout Length Advisory
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                {overflowWarnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Identity */}
          <Card>
            <CardHeader
              title="Identity"
              description="Appears above the hero headline with optional availability badge"
            />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Display Name"
                  required
                  valueLength={form.displayName.length}
                  recommendedMax={28}
                >
                  <TextInput
                    value={form.displayName}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        displayName: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field
                  label="Professional Designation"
                  required
                  valueLength={form.designation.length}
                  recommendedMax={34}
                >
                  <TextInput
                    value={form.designation}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        designation: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Top Introductory Label"
                  hint="Leave blank to automatically format as Display Name · Designation"
                  valueLength={form.introLabel.length}
                  recommendedMax={55}
                >
                  <TextInput
                    value={form.introLabel}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        introLabel: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field
                  label="Availability Status (Optional)"
                  valueLength={form.availabilityStatus.length}
                  recommendedMax={32}
                >
                  <TextInput
                    value={form.availabilityStatus}
                    placeholder="e.g. Open for roles"
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        availabilityStatus: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
              <ToggleSwitch
                label="Show Glowing Status Indicator Dot"
                description="Controls the signature neon-red pulse dot beside the top label"
                checked={form.showStatusIndicator}
                onChange={(v) =>
                  editor.setForm((p) => ({ ...p, showStatusIndicator: v }))
                }
              />
            </CardBody>
          </Card>

          {/* Main Hero Heading */}
          <Card>
            <CardHeader
              title="Main Hero Heading"
              description="Edit each display line independently while keeping typography intact"
            />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  label="Heading Line 1"
                  valueLength={form.headingLine1.length}
                  recommendedMax={16}
                >
                  <TextInput
                    value={form.headingLine1}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        headingLine1: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field
                  label="Heading Line 2"
                  valueLength={form.headingLine2.length}
                  recommendedMax={16}
                >
                  <TextInput
                    value={form.headingLine2}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        headingLine2: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field
                  label="Highlighted Line 3"
                  valueLength={form.highlightedLine3.length}
                  recommendedMax={14}
                >
                  <TextInput
                    value={form.highlightedLine3}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        highlightedLine3: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Emphasis Style"
                  hint="Applies to Highlighted Line 3 and highlighted phrases"
                >
                  <SelectInput
                    value={form.emphasisStyle}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        emphasisStyle: e.target
                          .value as HeroData["emphasisStyle"],
                      }))
                    }
                  >
                    <option value="italic-serif-red">
                      Editorial Red Italic Serif (Default)
                    </option>
                    <option value="serif-red">Editorial Red Serif</option>
                    <option value="bold-accent">Bold Neon Red Sans</option>
                    <option value="underline-accent">
                      Red Underline Accent
                    </option>
                  </SelectInput>
                </Field>
                <Field
                  label="Inline Highlighted Word/Phrase (Optional)"
                  hint="Highlights a matching phrase inside Line 1 or Line 2"
                >
                  <TextInput
                    value={form.highlightedPhrase}
                    placeholder="e.g. make things"
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        highlightedPhrase: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>

              {/* Additional heading lines */}
              <div className="space-y-2 border-t border-[var(--border)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text)]">
                    Additional Heading Lines ({form.extraHeadingLines.length})
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={form.extraHeadingLines.length >= 5}
                    onClick={() =>
                      editor.setForm((p) => ({
                        ...p,
                        extraHeadingLines: [
                          ...p.extraHeadingLines,
                          {
                            id: `line-${Date.now()}`,
                            text: "New line",
                            isHighlighted: false,
                          },
                        ],
                      }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Line
                  </Button>
                </div>
                {form.extraHeadingLines.map((extra, idx) => (
                  <div
                    key={extra.id}
                    className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5"
                  >
                    <TextInput
                      value={extra.text}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          extraHeadingLines: p.extraHeadingLines.map((l, i) =>
                            i === idx ? { ...l, text: e.target.value } : l,
                          ),
                        }))
                      }
                    />
                    <label className="flex shrink-0 items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <input
                        type="checkbox"
                        checked={extra.isHighlighted}
                        onChange={(e) =>
                          editor.setForm((p) => ({
                            ...p,
                            extraHeadingLines: p.extraHeadingLines.map((l, i) =>
                              i === idx
                                ? { ...l, isHighlighted: e.target.checked }
                                : l,
                            ),
                          }))
                        }
                      />
                      Highlight
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        editor.setForm((p) => ({
                          ...p,
                          extraHeadingLines: p.extraHeadingLines.filter(
                            (_, i) => i !== idx,
                          ),
                        }))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Hero Description */}
          <Card>
            <CardHeader
              title="Hero Description & Footer"
              description="Supporting copy below the headline and bottom scroll hint"
            />
            <CardBody className="space-y-4">
              <Field
                label="Primary Description"
                valueLength={form.descriptionPrimary.length}
                recommendedMax={75}
              >
                <TextArea
                  rows={2}
                  value={form.descriptionPrimary}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      descriptionPrimary: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field
                label="Secondary / Emphasized Line"
                valueLength={form.descriptionSecondary.length}
                recommendedMax={55}
              >
                <TextInput
                  value={form.descriptionSecondary}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      descriptionSecondary: e.target.value,
                    }))
                  }
                />
              </Field>
              <ToggleSwitch
                label="Bold Secondary Line"
                checked={form.descriptionSecondaryBold}
                onChange={(v) =>
                  editor.setForm((p) => ({
                    ...p,
                    descriptionSecondaryBold: v,
                  }))
                }
              />
              <Field
                label="Supporting Caption (Optional)"
                valueLength={form.supportingCaption.length}
                recommendedMax={120}
              >
                <TextInput
                  value={form.supportingCaption}
                  placeholder="Optional third caption line"
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      supportingCaption: e.target.value,
                    }))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Footer Label">
                  <TextInput
                    value={form.footerLabel}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        footerLabel: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Footer Scroll Hint">
                  <TextInput
                    value={form.footerHint}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        footerHint: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
            </CardBody>
          </Card>

          {/* CTA Buttons */}
          <Card>
            <CardHeader
              title="Call-to-Action Buttons"
              description="Drag to reorder, edit URLs, or toggle visibility"
              action={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={form.ctaButtons.length >= 6}
                  onClick={() =>
                    editor.setForm((p) => ({
                      ...p,
                      ctaButtons: [
                        ...p.ctaButtons,
                        {
                          id: `cta-${Date.now()}`,
                          label: "New action",
                          url: "/contact",
                          isInternal: true,
                          variant: "secondary",
                          isVisible: true,
                          openInNewTab: false,
                          displayOrder: p.ctaButtons.length,
                        },
                      ],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add CTA
                </Button>
              }
            />
            <CardBody>
              <SortableList
                items={orderedButtons}
                getId={(b) => b.id}
                onReorder={(next) =>
                  editor.setForm((p) => ({
                    ...p,
                    ctaButtons: next.map((b, i) => ({
                      ...b,
                      displayOrder: i,
                    })),
                  }))
                }
                renderItem={(btn) => (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Label">
                        <TextInput
                          value={btn.label}
                          onChange={(e) =>
                            editor.setForm((p) => ({
                              ...p,
                              ctaButtons: p.ctaButtons.map((b) =>
                                b.id === btn.id
                                  ? { ...b, label: e.target.value }
                                  : b,
                              ),
                            }))
                          }
                        />
                      </Field>
                      <Field label="Destination URL">
                        <TextInput
                          value={btn.url}
                          onChange={(e) =>
                            editor.setForm((p) => ({
                              ...p,
                              ctaButtons: p.ctaButtons.map((b) =>
                                b.id === btn.id
                                  ? { ...b, url: e.target.value }
                                  : b,
                              ),
                            }))
                          }
                        />
                      </Field>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <SelectInput
                          value={btn.variant}
                          onChange={(e) =>
                            editor.setForm((p) => ({
                              ...p,
                              ctaButtons: p.ctaButtons.map((b) =>
                                b.id === btn.id
                                  ? {
                                      ...b,
                                      variant: e.target
                                        .value as HeroCtaButton["variant"],
                                    }
                                  : b,
                              ),
                            }))
                          }
                          className="!w-auto py-1 text-xs"
                        >
                          <option value="primary">Primary (Red Accent)</option>
                          <option value="secondary">Secondary (Pill)</option>
                        </SelectInput>
                        <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <input
                            type="checkbox"
                            checked={btn.isVisible}
                            onChange={(e) =>
                              editor.setForm((p) => ({
                                ...p,
                                ctaButtons: p.ctaButtons.map((b) =>
                                  b.id === btn.id
                                    ? { ...b, isVisible: e.target.checked }
                                    : b,
                                ),
                              }))
                            }
                          />
                          Visible
                        </label>
                        <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <input
                            type="checkbox"
                            checked={btn.isInternal}
                            onChange={(e) =>
                              editor.setForm((p) => ({
                                ...p,
                                ctaButtons: p.ctaButtons.map((b) =>
                                  b.id === btn.id
                                    ? { ...b, isInternal: e.target.checked }
                                    : b,
                                ),
                              }))
                            }
                          />
                          Internal Route
                        </label>
                        <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <input
                            type="checkbox"
                            checked={btn.openInNewTab}
                            onChange={(e) =>
                              editor.setForm((p) => ({
                                ...p,
                                ctaButtons: p.ctaButtons.map((b) =>
                                  b.id === btn.id
                                    ? { ...b, openInNewTab: e.target.checked }
                                    : b,
                                ),
                              }))
                            }
                          />
                          New Tab
                        </label>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          editor.setForm((p) => ({
                            ...p,
                            ctaButtons: p.ctaButtons.filter(
                              (b) => b.id !== btn.id,
                            ),
                          }))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </Button>
                    </div>
                  </div>
                )}
              />
            </CardBody>
          </Card>
        </div>

        {/* Live Hero Preview Column */}
        <div className="xl:col-span-5">
          <div className="sticky top-36 space-y-3">
            <Card>
              <CardHeader
                title="Live Hero Preview"
                description="Matches actual portfolio typography and responsive framing"
                action={
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={viewport === "desktop" ? "primary" : "ghost"}
                      onClick={() => setViewport("desktop")}
                      aria-label="Desktop preview"
                    >
                      <Monitor className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={viewport === "tablet" ? "primary" : "ghost"}
                      onClick={() => setViewport("tablet")}
                      aria-label="Tablet preview"
                    >
                      <Tablet className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={viewport === "mobile" ? "primary" : "ghost"}
                      onClick={() => setViewport("mobile")}
                      aria-label="Mobile preview"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPreviewTheme((t) =>
                          t === "light" ? "dark" : "light",
                        )
                      }
                      aria-label="Toggle preview theme"
                    >
                      {previewTheme === "light" ? (
                        <Moon className="h-3.5 w-3.5" />
                      ) : (
                        <Sun className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                }
              />
              <CardBody className="flex justify-center bg-[var(--bg)] p-4">
                <div
                  className={`${previewWidthClass} rounded-2xl border p-6 transition-all ${
                    previewTheme === "dark"
                      ? "border-[#39393f] bg-[#101012] text-[#f8f6f3]"
                      : "border-[#d8d4cf] bg-[#f8f6f2] text-[#19181a]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8a8386]">
                    {form.showStatusIndicator && (
                      <span className="h-2 w-2 rounded-full bg-[#ff243e] shadow-[0_0_12px_#ff243e]" />
                    )}
                    <span>
                      {form.introLabel ||
                        `${form.displayName} · ${form.designation}`}
                    </span>
                    {form.availabilityStatus && (
                      <span className="rounded-full border border-[#ff243e]/30 px-2 py-0.5 text-[10px] text-[#ff243e]">
                        {form.availabilityStatus}
                      </span>
                    )}
                  </div>

                  <h2
                    className={`mt-4 font-semibold tracking-[-0.07em] leading-[0.96] ${
                      viewport === "mobile" ? "text-4xl" : "text-5xl"
                    }`}
                  >
                    {form.headingLine1 && (
                      <>
                        {renderHeroPhrase(
                          form.headingLine1,
                          form.highlightedPhrase,
                          form.emphasisStyle,
                        )}
                        <br />
                      </>
                    )}
                    {form.headingLine2 && (
                      <>
                        {renderHeroPhrase(
                          form.headingLine2,
                          form.highlightedPhrase,
                          form.emphasisStyle,
                        )}
                        <br />
                      </>
                    )}
                    {form.highlightedLine3 && (
                      <span className={highlightClass}>
                        {form.highlightedLine3}
                      </span>
                    )}
                    {form.extraHeadingLines.map((line) => (
                      <React.Fragment key={line.id}>
                        <br />
                        <span
                          className={
                            line.isHighlighted ? highlightClass : undefined
                          }
                        >
                          {line.text}
                        </span>
                      </React.Fragment>
                    ))}
                  </h2>

                  <p
                    className={`mt-5 text-sm leading-relaxed ${
                      previewTheme === "dark"
                        ? "text-[#bdb9bc]"
                        : "text-[#605b5b]"
                    }`}
                  >
                    {form.descriptionPrimary}
                    {form.descriptionSecondary && (
                      <>
                        <br />
                        <span
                          className={`${
                            form.descriptionSecondaryBold ? "font-semibold" : ""
                          } ${
                            previewTheme === "dark"
                              ? "text-[#f8f6f3]"
                              : "text-[#19181a]"
                          }`}
                        >
                          {form.descriptionSecondary}
                        </span>
                      </>
                    )}
                    {form.supportingCaption && (
                      <>
                        <br />
                        <span className="text-xs opacity-80">
                          {form.supportingCaption}
                        </span>
                      </>
                    )}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {orderedButtons
                      .filter((b) => b.isVisible)
                      .map((b) => (
                        <span
                          key={b.id}
                          className={`rounded-full border px-4 py-2 text-xs font-semibold ${
                            b.variant === "primary"
                              ? "border-transparent bg-[#bd1029] text-white"
                              : previewTheme === "dark"
                                ? "border-[#39393f] text-[#f8f6f3]"
                                : "border-[#d8d4cf] text-[#19181a]"
                          }`}
                        >
                          {b.label}
                        </span>
                      ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-current/10 pt-3 font-mono text-[10px] uppercase tracking-wider opacity-75">
                    <span>
                      <b>{form.footerLabel}</b> · {form.footerHint}
                    </span>
                    <span className="text-[#ff5366]">Motion on</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
