"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { DeveloperWorkspaceData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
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

export default function WorkspaceAdminPage() {
  const editor = useSingletonEditor<DeveloperWorkspaceData>("developerWorkspace");
  const [tilt, setTilt] = useState("");

  if (editor.loading || !editor.form || !editor.record) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-96" />
      </div>
    );
  }

  const form = editor.form;

  return (
    <div>
      <PublishBar
        title="Developer Workspace"
        subtitle="Customize the 3D workbench cards, code preview text, dashboard bars, and floating badge."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="developerWorkspace"
        previewSection=""
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          {/* Visibility & Header */}
          <Card>
            <CardHeader
              title="Labels & Element Visibility"
              description="Toggle individual workbench layers without losing saved content"
            />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Section Number">
                  <TextInput
                    value={form.sectionNumber}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        sectionNumber: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Section Label">
                  <TextInput
                    value={form.sectionLabel}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        sectionLabel: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Developer Desk Title">
                  <TextInput
                    value={form.deskTitle}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        deskTitle: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <ToggleSwitch
                  label="Show Section Label"
                  checked={form.showSectionLabel}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showSectionLabel: v }))
                  }
                />
                <ToggleSwitch
                  label="Show Red Base Plate"
                  checked={form.showBasePlate}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showBasePlate: v }))
                  }
                />
                <ToggleSwitch
                  label="Show Code Editor Card"
                  checked={form.showCodeCard}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showCodeCard: v }))
                  }
                />
                <ToggleSwitch
                  label="Show Dashboard Card"
                  checked={form.showDashboardCard}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showDashboardCard: v }))
                  }
                />
                <ToggleSwitch
                  label="Show Floating Badge"
                  checked={form.showFloatingBadge}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showFloatingBadge: v }))
                  }
                />
                <ToggleSwitch
                  label="Show Instructional Caption"
                  checked={form.showInstructionText}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showInstructionText: v }))
                  }
                />
              </div>
            </CardBody>
          </Card>

          {/* Code Editor Card */}
          <Card>
            <CardHeader
              title="Code Editor Card"
              description="Displayed safely as formatted static text only — never executed"
            />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Filename">
                  <TextInput
                    value={form.codeFilename}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        codeFilename: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Syntax Language">
                  <SelectInput
                    value={form.codeLanguage}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        codeLanguage: e.target.value,
                      }))
                    }
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="javascript">JavaScript</option>
                    <option value="tsx">TSX</option>
                    <option value="python">Python</option>
                    <option value="css">CSS</option>
                  </SelectInput>
                </Field>
                <Field label="Code Comment Label">
                  <TextInput
                    value={form.codeComment}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        codeComment: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
              <Field
                label="Code Content"
                valueLength={form.codeContent.length}
                recommendedMax={220}
              >
                <TextArea
                  rows={7}
                  className="font-mono text-xs"
                  value={form.codeContent}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      codeContent: e.target.value,
                    }))
                  }
                />
              </Field>
            </CardBody>
          </Card>

          {/* Dashboard Card */}
          <Card>
            <CardHeader
              title="Dashboard Card & Charts"
              description="Customize chart bars, ring progress, and labels"
            />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Dashboard Filename">
                  <TextInput
                    value={form.dashboardFilename}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        dashboardFilename: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Dashboard Title">
                  <TextInput
                    value={form.dashboardTitle}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        dashboardTitle: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Dashboard Label (Optional)">
                  <TextInput
                    value={form.dashboardLabel}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        dashboardLabel: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <ToggleSwitch
                  label="Show Bar Chart"
                  checked={form.showChart}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showChart: v }))
                  }
                />
                <ToggleSwitch
                  label="Show Progress Ring"
                  checked={form.showProgressRing}
                  onChange={(v) =>
                    editor.setForm((p) => ({ ...p, showProgressRing: v }))
                  }
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text)]">
                    Chart Bar Values ({form.chartBars.length} bars, 5%–100%)
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={form.chartBars.length >= 10}
                    onClick={() =>
                      editor.setForm((p) => ({
                        ...p,
                        chartBars: [...p.chartBars, 60],
                      }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Bar
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {form.chartBars.map((val, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>Bar {idx + 1}</span>
                        {form.chartBars.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              editor.setForm((p) => ({
                                ...p,
                                chartBars: p.chartBars.filter(
                                  (_, i) => i !== idx,
                                ),
                              }))
                            }
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
                          </button>
                        )}
                      </div>
                      <TextInput
                        type="number"
                        min={5}
                        max={100}
                        value={val}
                        onChange={(e) => {
                          const num = Math.max(
                            5,
                            Math.min(100, Number(e.target.value) || 5),
                          );
                          editor.setForm((p) => ({
                            ...p,
                            chartBars: p.chartBars.map((b, i) =>
                              i === idx ? num : b,
                            ),
                          }));
                        }}
                        className="mt-1 py-1 text-xs font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Progress Indicator (%)">
                  <TextInput
                    type="number"
                    min={0}
                    max={100}
                    value={form.progressValue}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        progressValue: Math.max(
                          0,
                          Math.min(100, Number(e.target.value) || 0),
                        ),
                      }))
                    }
                  />
                </Field>
                <Field label="Floating Badge Text">
                  <TextInput
                    value={form.floatingBadgeText}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        floatingBadgeText: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
            </CardBody>
          </Card>

          {/* Bottom Instructional Captions */}
          <Card>
            <CardHeader title="Instructional & Supporting Captions" />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Instruction Line 1">
                  <TextInput
                    value={form.instructionLine1}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        instructionLine1: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Instruction Line 2">
                  <TextInput
                    value={form.instructionLine2}
                    onChange={(e) =>
                      editor.setForm((p) => ({
                        ...p,
                        instructionLine2: e.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
              <Field label="Supporting Caption (Optional)">
                <TextInput
                  value={form.supportingCaption}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      supportingCaption: e.target.value,
                    }))
                  }
                />
              </Field>
            </CardBody>
          </Card>
        </div>

        {/* Live 3D Interactive Workbench Preview */}
        <div className="xl:col-span-5">
          <div className="sticky top-36">
            <Card>
              <CardHeader
                title="Live Workbench Preview"
                description="Hover over the preview to test 3D pointer perspective"
              />
              <CardBody className="flex min-h-[460px] items-center justify-center overflow-hidden bg-[var(--bg)] p-6">
                <div
                  className="relative aspect-[1.18] w-full max-w-[420px] transition-transform duration-300 ease-out"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: tilt || undefined,
                  }}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    setTilt(
                      `perspective(900px) rotateY(${
                        ((e.clientX - r.x) / r.width - 0.5) * 21
                      }deg) rotateX(${
                        (0.5 - (e.clientY - r.y) / r.height) * 16
                      }deg)`,
                    );
                  }}
                  onPointerLeave={() => setTilt("")}
                >
                  {form.showSectionLabel && (
                    <div className="absolute left-0 top-1 font-mono text-[11px] font-bold uppercase text-[var(--text-muted)]">
                      {form.sectionNumber} — {form.sectionLabel}
                    </div>
                  )}

                  {form.showBasePlate && (
                    <div
                      className="absolute left-[6%] top-[19%] h-[67%] w-[84%] rounded-2xl shadow-xl"
                      style={{
                        background: "linear-gradient(120deg, #a70724, #ff354b)",
                        transform: "rotateZ(-8deg) rotateY(-10deg)",
                      }}
                    />
                  )}

                  {form.showCodeCard && (
                    <div
                      className="absolute left-[2%] top-[22%] h-[65%] w-[59%] overflow-hidden rounded-2xl border border-white/20 text-[#ffbdc4] shadow-2xl"
                      style={{
                        background: "linear-gradient(135deg, #26262d, #121215)",
                        transform: "rotateY(-12deg) rotateZ(-4deg)",
                      }}
                    >
                      <div className="border-b border-white/15 px-3 py-2 font-mono text-[10px] text-zinc-400">
                        ● ● ● {form.codeFilename}
                      </div>
                      <pre className="overflow-hidden p-3 font-mono text-[10px] leading-relaxed">
                        {form.codeContent}
                      </pre>
                    </div>
                  )}

                  {form.showDashboardCard && (
                    <div
                      className="absolute right-[4%] top-[8%] h-[64%] w-[67%] overflow-hidden rounded-2xl border border-black/10 bg-white text-[#201b1d] shadow-2xl"
                      style={{
                        transform: "rotateY(-12deg) rotateZ(4deg)",
                      }}
                    >
                      <div className="border-b border-zinc-200 px-3 py-2 font-mono text-[10px] text-zinc-500">
                        ● ● ● {form.dashboardFilename}
                      </div>
                      <div className="p-3">
                        <div className="text-sm font-bold tracking-tight">
                          {form.dashboardTitle}
                        </div>
                        {form.dashboardLabel && (
                          <div className="text-[10px] text-zinc-500">
                            {form.dashboardLabel}
                          </div>
                        )}
                        <div className="my-2 h-1 w-3/4 rounded bg-zinc-200" />
                        <div className="my-2 flex h-20 gap-2">
                          {form.showChart && (
                            <div className="flex flex-1 items-end gap-1 rounded bg-zinc-100 p-2">
                              {form.chartBars.map((h, i) => (
                                <span
                                  key={i}
                                  className="flex-1 rounded-xs bg-gradient-to-b from-[#fd3a52] to-[#b6122a]"
                                  style={{ height: `${h}%` }}
                                />
                              ))}
                            </div>
                          )}
                          {form.showProgressRing && (
                            <div className="flex flex-1 items-center justify-center rounded bg-zinc-100">
                              <div
                                className="h-10 w-10 rounded-full"
                                style={{
                                  background: `conic-gradient(#ff243e ${form.progressValue * 0.52}%, #271e20 ${form.progressValue * 0.52}% ${form.progressValue}%, #cfc6c8 ${form.progressValue}%)`,
                                  WebkitMask:
                                    "radial-gradient(transparent 47%, black 49%)",
                                  mask: "radial-gradient(transparent 47%, black 49%)",
                                }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="h-1 w-1/3 rounded bg-zinc-200" />
                      </div>
                    </div>
                  )}

                  {form.showFloatingBadge && (
                    <div
                      className="absolute bottom-[5%] right-[14%] rounded-lg border border-[#ff8193] bg-[#fd223f] px-4 py-2 font-mono text-xs font-bold tracking-wide text-[#170508] shadow-lg"
                      style={{ transform: "rotateZ(-5deg)" }}
                    >
                      {form.floatingBadgeText}
                    </div>
                  )}

                  {form.showInstructionText && (
                    <div className="absolute -bottom-5 right-2 text-right font-mono text-[10px] text-[var(--text-muted)]">
                      {form.instructionLine1}
                      <br />
                      {form.instructionLine2}
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
