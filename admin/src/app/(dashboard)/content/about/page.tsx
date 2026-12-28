"use client";

import React, { useState } from "react";
import { Plus, RotateCw, Trash2 } from "lucide-react";
import type { AboutData, SiteSettingsData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
import { MediaPickerField } from "@/components/media-picker";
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

type TabId = "personal" | "content" | "idcard" | "facts" | "links";

export default function AboutAdminPage() {
  const aboutEditor = useSingletonEditor<AboutData>("about");
  const settingsEditor = useSingletonEditor<SiteSettingsData>("siteSettings");
  const [tab, setTab] = useState<TabId>("personal");
  const [cardFlipped, setCardFlipped] = useState(false);

  if (
    aboutEditor.loading ||
    !aboutEditor.form ||
    !aboutEditor.record ||
    settingsEditor.loading ||
    !settingsEditor.form ||
    !settingsEditor.record
  ) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-96" />
      </div>
    );
  }

  const form = aboutEditor.form;
  const settings = settingsEditor.form;
  const activeEditor = tab === "links" ? settingsEditor : aboutEditor;

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "personal", label: "Personal Information" },
    { id: "content", label: "About Content" },
    { id: "idcard", label: "Interactive ID Card" },
    { id: "facts", label: "Quick Facts" },
    { id: "links", label: "Buttons & Social Links" },
  ];

  const sortedFacts = [...form.quickFacts].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const backPreviewItems = form.idCard.backUseQuickFacts
    ? sortedFacts
        .filter((f) => f.isVisible)
        .map((f) => ({ id: f.id, label: f.label, value: f.value }))
    : form.idCard.backItems;

  const resolvedCardPhoto =
    form.idCard.useProfilePhoto
      ? form.idCard.profilePhotoUrl ||
        form.personal.profileImageUrl ||
        form.idCard.avatarImageUrl ||
        ""
      : "";

  const sortedLinks = [...settings.socialLinks].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  return (
    <div>
      <PublishBar
        title={
          tab === "links"
            ? "About Me — Buttons & Social Links"
            : "About Me & Interactive ID Card"
        }
        subtitle="Manage biography, interactive 3D developer badge, quick facts, and social/resume links."
        status={activeEditor.record!.status}
        hasUnpublishedChanges={activeEditor.record!.hasUnpublishedChanges}
        isDirty={activeEditor.isDirty}
        version={activeEditor.record!.version}
        lastEditedAt={activeEditor.record!.lastEditedAt}
        publishedAt={activeEditor.record!.publishedAt}
        saving={activeEditor.saving}
        entityType={tab === "links" ? "siteSettings" : "about"}
        previewSection="about"
        onSaveDraft={activeEditor.saveDraft}
        onPublish={activeEditor.publish}
        onDiscard={activeEditor.discard}
        onRestored={activeEditor.reload}
      />

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="About management tabs"
        className="mb-6 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
              tab === t.id
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Personal Information */}
      {tab === "personal" && (
        <Card>
          <CardHeader
            title="Personal Information"
            description="Core profile identity used across About and fallback settings"
          />
          <CardBody className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Full Name" required>
                <TextInput
                  value={form.personal.fullName}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: { ...p.personal, fullName: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Short Name">
                <TextInput
                  value={form.personal.shortName}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: { ...p.personal, shortName: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Initials">
                <TextInput
                  value={form.personal.initials}
                  maxLength={6}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: { ...p.personal, initials: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Professional Title">
                <TextInput
                  value={form.personal.professionalTitle}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: {
                        ...p.personal,
                        professionalTitle: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Designation">
                <TextInput
                  value={form.personal.designation}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: { ...p.personal, designation: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Location">
                <TextInput
                  value={form.personal.location}
                  placeholder="e.g. Bengaluru, India"
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: { ...p.personal, location: e.target.value },
                    }))
                  }
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <MediaPickerField
                label="Profile Image"
                value={form.personal.profileImageUrl}
                enableCrop
                cropAspect={1}
                category="profile"
                onChange={(url) =>
                  aboutEditor.setForm((p) => ({
                    ...p,
                    personal: { ...p.personal, profileImageUrl: url },
                  }))
                }
              />
              <MediaPickerField
                label="Avatar Image (Optional)"
                value={form.personal.avatarUrl}
                enableCrop
                cropAspect={1}
                category="profile"
                onChange={(url) =>
                  aboutEditor.setForm((p) => ({
                    ...p,
                    personal: { ...p.personal, avatarUrl: url },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Availability Status">
                <TextInput
                  value={form.personal.availabilityStatus}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: {
                        ...p.personal,
                        availabilityStatus: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Short Introduction">
                <TextInput
                  value={form.personal.shortIntroduction}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      personal: {
                        ...p.personal,
                        shortIntroduction: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
            </div>
          </CardBody>
        </Card>
      )}

      {/* TAB 2: About Content */}
      {tab === "content" && (
        <div className="space-y-5">
          <Card>
            <CardHeader title="About Headings & Statements" />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <Field label="Section Number">
                  <TextInput
                    value={form.content.sectionNumber}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          sectionNumber: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
                <Field label="Section Label">
                  <TextInput
                    value={form.content.sectionLabel}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        content: { ...p.content, sectionLabel: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="Greeting Text">
                  <TextInput
                    value={form.content.greetingText}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        content: { ...p.content, greetingText: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="Highlighted Name">
                  <TextInput
                    value={form.content.highlightedName}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          highlightedName: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
              </div>
              <Field label="Main Heading Fallback">
                <TextInput
                  value={form.content.mainHeading}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      content: { ...p.content, mainHeading: e.target.value },
                    }))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Personal Quote (shown below Quick Facts)">
                  <TextArea
                    rows={2}
                    value={form.content.personalQuote}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          personalQuote: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
                <Field label="Closing Statement (Optional)">
                  <TextArea
                    rows={2}
                    value={form.content.closingStatement}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          closingStatement: e.target.value,
                        },
                      }))
                    }
                  />
                </Field>
              </div>
              <Field label="Highlighted Callout Text (Optional)">
                <TextInput
                  value={form.content.highlightedText}
                  onChange={(e) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      content: {
                        ...p.content,
                        highlightedText: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="About Paragraphs"
              description="Add, delete, and drag-and-drop reorder biography paragraphs"
              action={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      content: {
                        ...p.content,
                        paragraphs: [
                          ...p.content.paragraphs,
                          {
                            id: `p-${Date.now()}`,
                            text: "",
                            isHighlighted: false,
                            isVisible: true,
                          },
                        ],
                      },
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add Paragraph
                </Button>
              }
            />
            <CardBody>
              <SortableList
                items={form.content.paragraphs}
                getId={(item) => item.id}
                onReorder={(next) =>
                  aboutEditor.setForm((p) => ({
                    ...p,
                    content: { ...p.content, paragraphs: next },
                  }))
                }
                renderItem={(para, idx) => (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[var(--text-quiet)]">
                        Paragraph {idx + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <input
                            type="checkbox"
                            checked={para.isVisible}
                            onChange={(e) =>
                              aboutEditor.setForm((p) => ({
                                ...p,
                                content: {
                                  ...p.content,
                                  paragraphs: p.content.paragraphs.map((x) =>
                                    x.id === para.id
                                      ? { ...x, isVisible: e.target.checked }
                                      : x,
                                  ),
                                },
                              }))
                            }
                          />
                          Visible
                        </label>
                        <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <input
                            type="checkbox"
                            checked={para.isHighlighted}
                            onChange={(e) =>
                              aboutEditor.setForm((p) => ({
                                ...p,
                                content: {
                                  ...p.content,
                                  paragraphs: p.content.paragraphs.map((x) =>
                                    x.id === para.id
                                      ? {
                                          ...x,
                                          isHighlighted: e.target.checked,
                                        }
                                      : x,
                                  ),
                                },
                              }))
                            }
                          />
                          Highlight
                        </label>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            aboutEditor.setForm((p) => ({
                              ...p,
                              content: {
                                ...p.content,
                                paragraphs: p.content.paragraphs.filter(
                                  (x) => x.id !== para.id,
                                ),
                              },
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                    <TextArea
                      rows={3}
                      value={para.text}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            paragraphs: p.content.paragraphs.map((x) =>
                              x.id === para.id
                                ? { ...x, text: e.target.value }
                                : x,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                )}
              />
            </CardBody>
          </Card>
        </div>
      )}

      {/* TAB 3: Interactive Developer ID Card */}
      {tab === "idcard" && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-7">
            <Card>
              <CardHeader
                title="ID Card Front & Lanyard"
                description="Physics, strap, drag, bounce and dimensions stay preserved; all displayed content comes from MongoDB"
              />
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Card Title">
                    <TextInput
                      value={form.idCard.cardTitle}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: { ...p.idCard, cardTitle: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Card Subtitle">
                    <TextInput
                      value={form.idCard.cardSubtitle}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: { ...p.idCard, cardSubtitle: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Lanyard Strap Text">
                    <TextInput
                      value={form.idCard.lanyardText}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: { ...p.idCard, lanyardText: e.target.value },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Header Initials">
                    <TextInput
                      value={form.idCard.headerInitials}
                      maxLength={6}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            headerInitials: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Developer ID Label">
                    <TextInput
                      value={form.idCard.developerIdLabel}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            developerIdLabel: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Portfolio Edition">
                    <TextInput
                      value={form.idCard.portfolioEdition}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            portfolioEdition: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <MediaPickerField
                  label="Header Logo (Optional)"
                  value={form.idCard.headerLogoUrl}
                  category="id-card"
                  onChange={(url) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      idCard: { ...p.idCard, headerLogoUrl: url },
                    }))
                  }
                />

                <ToggleSwitch
                  label="Display Profile Photo on ID Card"
                  description="Turn off to display the stylized initials fallback even when a photo URL exists"
                  checked={form.idCard.useProfilePhoto}
                  onChange={(v) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      idCard: { ...p.idCard, useProfilePhoto: v },
                    }))
                  }
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <MediaPickerField
                    label="Card Profile Photograph"
                    value={form.idCard.profilePhotoUrl}
                    enableCrop
                    cropAspect={1}
                    category="id-card"
                    hint="Crop square for the laminate badge frame"
                    onChange={(url) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        idCard: { ...p.idCard, profilePhotoUrl: url },
                      }))
                    }
                  />
                  <Field label="Initials Fallback">
                    <TextInput
                      value={form.idCard.initialsFallback}
                      maxLength={6}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            initialsFallback: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full Name on Card">
                    <TextInput
                      value={form.idCard.fullName}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: { ...p.idCard, fullName: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Professional Designation">
                    <TextInput
                      value={form.idCard.professionalDesignation}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            professionalDesignation: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Developer ID No.">
                    <TextInput
                      value={form.idCard.developerIdNumber}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            developerIdNumber: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Area of Expertise">
                    <TextInput
                      value={form.idCard.areaOfExpertise}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            areaOfExpertise: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Edition Number">
                    <TextInput
                      value={form.idCard.editionNumber}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            editionNumber: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Barcode Value">
                    <TextInput
                      value={form.idCard.barcodeValue}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: { ...p.idCard, barcodeValue: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <ToggleSwitch
                    label="Show Barcode"
                    checked={form.idCard.showBarcode}
                    onChange={(v) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        idCard: { ...p.idCard, showBarcode: v },
                      }))
                    }
                  />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="ID Card Back Side" />
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Back Side Heading">
                    <TextInput
                      value={form.idCard.backTitle}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: { ...p.idCard, backTitle: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Back Signature">
                    <TextInput
                      value={form.idCard.backSignature}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          idCard: {
                            ...p.idCard,
                            backSignature: e.target.value,
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <ToggleSwitch
                  label="Sync Back Items from Quick Facts"
                  description="When enabled, the reverse side displays your visible Quick Facts automatically"
                  checked={form.idCard.backUseQuickFacts}
                  onChange={(v) =>
                    aboutEditor.setForm((p) => ({
                      ...p,
                      idCard: { ...p.idCard, backUseQuickFacts: v },
                    }))
                  }
                />

                {!form.idCard.backUseQuickFacts && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">
                        Custom Back Items
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          aboutEditor.setForm((p) => ({
                            ...p,
                            idCard: {
                              ...p.idCard,
                              backItems: [
                                ...p.idCard.backItems,
                                {
                                  id: `bi-${Date.now()}`,
                                  label: "Label",
                                  value: "Value",
                                },
                              ],
                            },
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Item
                      </Button>
                    </div>
                    {form.idCard.backItems.map((item, idx) => (
                      <div key={item.id} className="flex gap-2">
                        <TextInput
                          value={item.label}
                          placeholder="Category"
                          onChange={(e) =>
                            aboutEditor.setForm((p) => ({
                              ...p,
                              idCard: {
                                ...p.idCard,
                                backItems: p.idCard.backItems.map((x, i) =>
                                  i === idx
                                    ? { ...x, label: e.target.value }
                                    : x,
                                ),
                              },
                            }))
                          }
                        />
                        <TextInput
                          value={item.value}
                          placeholder="Value"
                          onChange={(e) =>
                            aboutEditor.setForm((p) => ({
                              ...p,
                              idCard: {
                                ...p.idCard,
                                backItems: p.idCard.backItems.map((x, i) =>
                                  i === idx
                                    ? { ...x, value: e.target.value }
                                    : x,
                                ),
                              },
                            }))
                          }
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            aboutEditor.setForm((p) => ({
                              ...p,
                              idCard: {
                                ...p.idCard,
                                backItems: p.idCard.backItems.filter(
                                  (_, i) => i !== idx,
                                ),
                              },
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Field label="Back Extra Metadata Note (Optional)">
                  <TextInput
                    value={form.idCard.backExtraText}
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        idCard: { ...p.idCard, backExtraText: e.target.value },
                      }))
                    }
                  />
                </Field>
              </CardBody>
            </Card>
          </div>

          {/* Live 2-Sided ID Card Preview */}
          <div className="xl:col-span-5">
            <div className="sticky top-36">
              <Card>
                <CardHeader
                  title="Live Front & Back ID Card Preview"
                  description="Click the card or Flip button to inspect both faces"
                  action={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setCardFlipped(!cardFlipped)}
                    >
                      <RotateCw className="h-3.5 w-3.5" /> Flip Card
                    </Button>
                  }
                />
                <CardBody className="flex flex-col items-center justify-center bg-[var(--bg)] py-10">
                  {/* Lanyard */}
                  <div
                    className="flex h-16 w-8 items-center justify-center rounded-t-md bg-[#bc102a] font-mono text-[10px] tracking-widest text-white shadow-md"
                    style={{ writingMode: "vertical-rl" }}
                  >
                    {form.idCard.lanyardText}
                  </div>
                  <div className="h-3 w-10 rounded-sm bg-gradient-to-r from-zinc-500 via-zinc-200 to-zinc-500 shadow" />

                  {/* Flippable Laminate */}
                  <div
                    className="relative mt-1 w-full max-w-[270px]"
                    style={{ aspectRatio: "0.66", perspective: "1000px" }}
                  >
                    <button
                      type="button"
                      onClick={() => setCardFlipped(!cardFlipped)}
                      className="relative h-full w-full cursor-pointer transition-transform duration-700"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: cardFlipped
                          ? "rotateY(180deg)"
                          : "rotateY(0deg)",
                      }}
                    >
                      {/* Front Face */}
                      <div
                        className="absolute inset-0 flex flex-col items-center overflow-hidden rounded-2xl bg-[#fffef9] text-[#231c20] shadow-2xl"
                        style={{ backfaceVisibility: "hidden" }}
                      >
                        <div className="flex w-full items-center gap-3 bg-[#bc102a] px-4 py-4 text-left text-white">
                          {form.idCard.headerLogoUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={form.idCard.headerLogoUrl}
                              alt=""
                              className="h-8 w-8 rounded-full bg-white object-cover p-0.5"
                            />
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-[#bc102a]">
                              {form.idCard.headerInitials}
                            </span>
                          )}
                          <div className="text-xs font-bold uppercase leading-tight">
                            {form.idCard.cardTitle}
                            <div className="font-normal normal-case opacity-90">
                              {form.idCard.cardSubtitle}
                            </div>
                          </div>
                        </div>

                        {resolvedCardPhoto ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={resolvedCardPhoto}
                            alt={form.idCard.fullName}
                            className="my-4 h-28 w-28 rounded-2xl border-2 border-[#231c20] object-cover"
                          />
                        ) : (
                          <div className="my-4 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#ffadac] via-[#ffe2c4] to-[#c4b0cd] text-4xl font-bold tracking-tight text-[#bc102a]">
                            {form.idCard.initialsFallback}
                          </div>
                        )}

                        <div className="text-sm font-bold uppercase">
                          {form.idCard.fullName}
                        </div>
                        <div className="text-xs text-[#55494d]">
                          {form.idCard.professionalDesignation}
                        </div>

                        <div className="mt-auto flex w-[87%] justify-between text-left text-[11px]">
                          <div>
                            <div className="font-mono text-[9px] uppercase text-[#55494d]">
                              ID No.
                            </div>
                            {form.idCard.developerIdNumber}
                          </div>
                          <div>
                            <div className="font-mono text-[9px] uppercase text-[#55494d]">
                              Area
                            </div>
                            {form.idCard.areaOfExpertise}
                          </div>
                          <div>
                            <div className="font-mono text-[9px] uppercase text-[#55494d]">
                              Edition
                            </div>
                            {form.idCard.editionNumber}
                          </div>
                        </div>

                        <div className="my-3 flex w-[87%] items-center justify-between text-sm">
                          {form.idCard.showBarcode ? (
                            <div
                              className="h-5 w-1/2"
                              title={form.idCard.barcodeValue}
                              style={{
                                background:
                                  "repeating-linear-gradient(90deg, #253249 0 1px, transparent 1px 3px, #253249 3px 6px, transparent 6px 8px)",
                              }}
                            />
                          ) : (
                            <span />
                          )}
                          <span>↻</span>
                        </div>
                      </div>

                      {/* Back Face */}
                      <div
                        className="absolute inset-0 flex flex-col items-start justify-evenly rounded-2xl bg-gradient-to-br from-white to-[#f1e9e6] p-6 text-left text-[#231c20] shadow-2xl"
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                        }}
                      >
                        <div className="text-sm font-bold uppercase">
                          {form.idCard.backTitle}
                        </div>
                        <div className="w-full space-y-2.5">
                          {backPreviewItems.slice(0, 6).map((item, i) => (
                            <div
                              key={item.id + i}
                              className="flex items-center gap-2.5 text-xs"
                            >
                              <span className="rounded-full bg-[#231c20] px-1.5 py-0.5 font-mono text-[10px] text-white">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              <div>
                                <div className="font-medium">{item.value}</div>
                                <div className="font-mono text-[9px] uppercase text-[#55494d]">
                                  {item.label}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        {form.idCard.backExtraText && (
                          <div className="text-[10px] text-[#55494d]">
                            {form.idCard.backExtraText}
                          </div>
                        )}
                        <div className="flex w-full items-center justify-between">
                          <span className="font-editorial text-xl text-[#bc102a]">
                            {form.idCard.backSignature}
                          </span>
                          <span>↻</span>
                        </div>
                      </div>
                    </button>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Quick Facts */}
      {tab === "facts" && (
        <Card>
          <CardHeader
            title="Quick Facts"
            description="Drag to reorder, edit labels/values, or toggle individual facts"
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  aboutEditor.setForm((p) => ({
                    ...p,
                    quickFacts: [
                      ...p.quickFacts,
                      {
                        id: `fact-${Date.now()}`,
                        label: "Focus",
                        value: "Full-stack",
                        isVisible: true,
                        displayOrder: p.quickFacts.length,
                      },
                    ],
                  }))
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Fact
              </Button>
            }
          />
          <CardBody className="space-y-4">
            <Field label="Quick Facts Section Heading">
              <TextInput
                value={form.quickFactsHeading}
                onChange={(e) =>
                  aboutEditor.setForm((p) => ({
                    ...p,
                    quickFactsHeading: e.target.value,
                  }))
                }
              />
            </Field>
            <SortableList
              items={sortedFacts}
              getId={(f) => f.id}
              onReorder={(next) =>
                aboutEditor.setForm((p) => ({
                  ...p,
                  quickFacts: next.map((item, idx) => ({
                    ...item,
                    displayOrder: idx,
                  })),
                }))
              }
              renderItem={(fact) => (
                <div className="flex flex-wrap items-center gap-3">
                  <TextInput
                    value={fact.label}
                    placeholder="Label"
                    className="flex-1 min-w-[140px]"
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        quickFacts: p.quickFacts.map((f) =>
                          f.id === fact.id
                            ? { ...f, label: e.target.value }
                            : f,
                        ),
                      }))
                    }
                  />
                  <TextInput
                    value={fact.value}
                    placeholder="Value"
                    className="flex-1 min-w-[180px]"
                    onChange={(e) =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        quickFacts: p.quickFacts.map((f) =>
                          f.id === fact.id
                            ? { ...f, value: e.target.value }
                            : f,
                        ),
                      }))
                    }
                  />
                  <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <input
                      type="checkbox"
                      checked={fact.isVisible}
                      onChange={(e) =>
                        aboutEditor.setForm((p) => ({
                          ...p,
                          quickFacts: p.quickFacts.map((f) =>
                            f.id === fact.id
                              ? { ...f, isVisible: e.target.checked }
                              : f,
                          ),
                        }))
                      }
                    />
                    Visible
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      aboutEditor.setForm((p) => ({
                        ...p,
                        quickFacts: p.quickFacts.filter(
                          (f) => f.id !== fact.id,
                        ),
                      }))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              )}
            />
          </CardBody>
        </Card>
      )}

      {/* TAB 5: Buttons and Social Links */}
      {tab === "links" && (
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Resume PDF Management"
              description="Upload or replace your resume PDF directly; syncs automatically with the Résumé button"
            />
            <CardBody className="space-y-4">
              <MediaPickerField
                label="Resume PDF File"
                kind="pdf"
                accept="application/pdf"
                category="resume"
                value={settings.resumeUrl}
                onChange={(url, meta) =>
                  settingsEditor.setForm((p) => ({
                    ...p,
                    resumeUrl: url,
                    resumeFileName: meta?.originalName || p.resumeFileName,
                    resumeMediaId: meta?.id || p.resumeMediaId,
                    resumeComingSoon: !url,
                    socialLinks: p.socialLinks.map((l) =>
                      l.kind === "resume"
                        ? { ...l, url, comingSoon: !url }
                        : l,
                    ),
                  }))
                }
              />
              <ToggleSwitch
                label="Mark Resume as Coming Soon"
                checked={settings.resumeComingSoon}
                onChange={(v) =>
                  settingsEditor.setForm((p) => ({
                    ...p,
                    resumeComingSoon: v,
                    socialLinks: p.socialLinks.map((l) =>
                      l.kind === "resume" ? { ...l, comingSoon: v } : l,
                    ),
                  }))
                }
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Social Profiles & Action Buttons"
              description="Drag to reorder buttons across About and Contact sections"
              action={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    settingsEditor.setForm((p) => ({
                      ...p,
                      socialLinks: [
                        ...p.socialLinks,
                        {
                          id: `link-${Date.now()}`,
                          label: "Custom Link",
                          url: "",
                          icon: "link",
                          kind: "custom",
                          comingSoon: false,
                          isVisible: true,
                          showInAbout: true,
                          showInContact: true,
                          openInNewTab: true,
                          displayOrder: p.socialLinks.length,
                        },
                      ],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add Button
                </Button>
              }
            />
            <CardBody>
              <SortableList
                items={sortedLinks}
                getId={(l) => l.id}
                onReorder={(next) =>
                  settingsEditor.setForm((p) => ({
                    ...p,
                    socialLinks: next.map((item, idx) => ({
                      ...item,
                      displayOrder: idx,
                    })),
                  }))
                }
                renderItem={(link) => (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="Label">
                        <TextInput
                          value={link.label}
                          onChange={(e) =>
                            settingsEditor.setForm((p) => ({
                              ...p,
                              socialLinks: p.socialLinks.map((l) =>
                                l.id === link.id
                                  ? { ...l, label: e.target.value }
                                  : l,
                              ),
                            }))
                          }
                        />
                      </Field>
                      <Field label="URL">
                        <TextInput
                          value={link.url}
                          placeholder="https://... or mailto:..."
                          onChange={(e) =>
                            settingsEditor.setForm((p) => ({
                              ...p,
                              socialLinks: p.socialLinks.map((l) =>
                                l.id === link.id
                                  ? { ...l, url: e.target.value }
                                  : l,
                              ),
                            }))
                          }
                        />
                      </Field>
                      <Field label="Type">
                        <SelectInput
                          value={link.kind}
                          onChange={(e) =>
                            settingsEditor.setForm((p) => ({
                              ...p,
                              socialLinks: p.socialLinks.map((l) =>
                                l.id === link.id
                                  ? {
                                      ...l,
                                      kind: e.target
                                        .value as SiteSettingsData["socialLinks"][number]["kind"],
                                    }
                                  : l,
                              ),
                            }))
                          }
                        >
                          <option value="resume">Resume</option>
                          <option value="github">GitHub</option>
                          <option value="linkedin">LinkedIn</option>
                          <option value="website">Personal Website</option>
                          <option value="email">Email</option>
                          <option value="custom">Custom</option>
                        </SelectInput>
                      </Field>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <div className="flex flex-wrap gap-3">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={link.isVisible}
                            onChange={(e) =>
                              settingsEditor.setForm((p) => ({
                                ...p,
                                socialLinks: p.socialLinks.map((l) =>
                                  l.id === link.id
                                    ? { ...l, isVisible: e.target.checked }
                                    : l,
                                ),
                              }))
                            }
                          />
                          Visible
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={link.comingSoon}
                            onChange={(e) =>
                              settingsEditor.setForm((p) => ({
                                ...p,
                                socialLinks: p.socialLinks.map((l) =>
                                  l.id === link.id
                                    ? { ...l, comingSoon: e.target.checked }
                                    : l,
                                ),
                              }))
                            }
                          />
                          Coming Soon
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={link.showInAbout}
                            onChange={(e) =>
                              settingsEditor.setForm((p) => ({
                                ...p,
                                socialLinks: p.socialLinks.map((l) =>
                                  l.id === link.id
                                    ? { ...l, showInAbout: e.target.checked }
                                    : l,
                                ),
                              }))
                            }
                          />
                          Show in About
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={link.showInContact}
                            onChange={(e) =>
                              settingsEditor.setForm((p) => ({
                                ...p,
                                socialLinks: p.socialLinks.map((l) =>
                                  l.id === link.id
                                    ? { ...l, showInContact: e.target.checked }
                                    : l,
                                ),
                              }))
                            }
                          />
                          Show in Contact
                        </label>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          settingsEditor.setForm((p) => ({
                            ...p,
                            socialLinks: p.socialLinks.filter(
                              (l) => l.id !== link.id,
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
      )}
    </div>
  );
}
