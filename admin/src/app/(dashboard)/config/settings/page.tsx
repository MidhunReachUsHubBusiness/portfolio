"use client";

import React from "react";
import type { SiteSettingsData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
import { MediaPickerField } from "@/components/media-picker";
import {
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

export default function WebsiteSettingsPage() {
  const editor = useSingletonEditor<SiteSettingsData>("siteSettings");

  if (editor.loading || !editor.form || !editor.record) {
    return <SkeletonBlock className="h-96" />;
  }

  const form = editor.form;

  return (
    <div className="space-y-5">
      <PublishBar
        title="Website Settings"
        subtitle="Global identity, branding, theme/motion defaults, section visibility, and section headings."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="siteSettings"
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      {/* General Site Identity */}
      <Card>
        <CardHeader title="General Identity & Branding" />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Portfolio Owner Name" required>
              <TextInput
                value={form.ownerName}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, ownerName: e.target.value }))
                }
              />
            </Field>
            <Field label="Default Professional Title" required>
              <TextInput
                value={form.defaultTitle}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    defaultTitle: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Website Name" required>
              <TextInput
                value={form.websiteName}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, websiteName: e.target.value }))
                }
              />
            </Field>
          </div>

          <Field label="Website Description">
            <TextArea
              rows={2}
              value={form.websiteDescription}
              onChange={(e) =>
                editor.setForm((p) => ({
                  ...p,
                  websiteDescription: e.target.value,
                }))
              }
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Navbar Logo Style">
              <SelectInput
                value={form.navbarLogoType}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    navbarLogoType: e.target
                      .value as SiteSettingsData["navbarLogoType"],
                  }))
                }
              >
                <option value="svg">Signature M Monogram SVG</option>
                <option value="text">Custom Monogram Text</option>
                <option value="image">Custom Logo Image</option>
              </SelectInput>
            </Field>
            <Field label="Monogram Text">
              <TextInput
                value={form.navbarMonogramText}
                maxLength={10}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    navbarMonogramText: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Default Theme">
              <SelectInput
                value={form.defaultTheme}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    defaultTheme: e.target
                      .value as SiteSettingsData["defaultTheme"],
                  }))
                }
              >
                <option value="system">System Preference</option>
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </SelectInput>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <MediaPickerField
              label="Navbar Custom Logo Image (if Image selected)"
              value={form.navbarLogoUrl}
              category="logos"
              onChange={(url) =>
                editor.setForm((p) => ({ ...p, navbarLogoUrl: url }))
              }
            />
            <MediaPickerField
              label="Favicon Override (Optional)"
              value={form.faviconUrl}
              category="logos"
              onChange={(url) =>
                editor.setForm((p) => ({ ...p, faviconUrl: url }))
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Footer Owner / Brand Text">
              <TextInput
                value={form.footerText}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, footerText: e.target.value }))
                }
              />
            </Field>
            <Field label="Copyright Text (Optional)">
              <TextInput
                value={form.copyrightText}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    copyrightText: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Back To Top Button Label">
              <TextInput
                value={form.backToTopLabel}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    backToTopLabel: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
        </CardBody>
      </Card>

      {/* Section Visibility Manager */}
      <Card>
        <CardHeader
          title="Section Visibility Manager"
          description="Hide any portfolio section cleanly without deleting its content from MongoDB"
        />
        <CardBody className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {form.sections.map((sec) => (
            <ToggleSwitch
              key={sec.key}
              label={sec.topNavLabel || sec.key}
              description={`Route /${sec.key} & section #${sec.key === "projects" ? "work" : sec.key}`}
              checked={sec.isVisible}
              onChange={(v) =>
                editor.setForm((p) => ({
                  ...p,
                  sections: p.sections.map((s) =>
                    s.key === sec.key ? { ...s, isVisible: v } : s,
                  ),
                }))
              }
            />
          ))}
        </CardBody>
      </Card>

      {/* Section Headers & Journey CTA */}
      <Card>
        <CardHeader
          title="Section Headings & Subtitles"
          description="Edit headings for Skills, Work, Learning, Journey, and Achievements"
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Projects Eyebrow Label">
              <TextInput
                value={form.sectionHeaders.projectsEyebrow}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      projectsEyebrow: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Skills Eyebrow Label">
              <TextInput
                value={form.sectionHeaders.skillsEyebrow}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      skillsEyebrow: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Skills Heading Prefix">
              <TextInput
                value={form.sectionHeaders.skillsHeadingPrefix}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      skillsHeadingPrefix: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Skills Heading Highlight">
              <TextInput
                value={form.sectionHeaders.skillsHeadingHighlight}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      skillsHeadingHighlight: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Learning Heading Line 1">
              <TextInput
                value={form.sectionHeaders.learningHeadingLine1}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      learningHeadingLine1: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Learning Heading Highlight">
              <TextInput
                value={form.sectionHeaders.learningHeadingHighlight}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      learningHeadingHighlight: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Journey Heading Prefix">
              <TextInput
                value={form.sectionHeaders.journeyHeadingPrefix}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      journeyHeadingPrefix: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Journey Heading Highlight">
              <TextInput
                value={form.sectionHeaders.journeyHeadingHighlight}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      journeyHeadingHighlight: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Achievements Heading Prefix">
              <TextInput
                value={form.sectionHeaders.achievementsHeadingPrefix}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      achievementsHeadingPrefix: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Achievements Heading Highlight">
              <TextInput
                value={form.sectionHeaders.achievementsHeadingHighlight}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionHeaders: {
                      ...p.sectionHeaders,
                      achievementsHeadingHighlight: e.target.value,
                    },
                  }))
                }
              />
            </Field>
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <ToggleSwitch
              label="Show Final CTA Node on Journey Timeline"
              checked={form.sectionHeaders.journeyCtaVisible}
              onChange={(v) =>
                editor.setForm((p) => ({
                  ...p,
                  sectionHeaders: {
                    ...p.sectionHeaders,
                    journeyCtaVisible: v,
                  },
                }))
              }
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="CTA Year Marker">
                <TextInput
                  value={form.sectionHeaders.journeyCtaYear}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      sectionHeaders: {
                        ...p.sectionHeaders,
                        journeyCtaYear: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
              <Field label="CTA Title">
                <TextInput
                  value={form.sectionHeaders.journeyCtaTitle}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      sectionHeaders: {
                        ...p.sectionHeaders,
                        journeyCtaTitle: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
              <Field label="CTA Button Label">
                <TextInput
                  value={form.sectionHeaders.journeyCtaButtonLabel}
                  onChange={(e) =>
                    editor.setForm((p) => ({
                      ...p,
                      sectionHeaders: {
                        ...p.sectionHeaders,
                        journeyCtaButtonLabel: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
