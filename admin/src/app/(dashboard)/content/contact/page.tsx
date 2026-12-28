"use client";

import React from "react";
import type { ContactSettingsData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
import {
  Card,
  CardBody,
  CardHeader,
  Field,
  SkeletonBlock,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

export default function ContactAdminPage() {
  const editor = useSingletonEditor<ContactSettingsData>("contactSettings");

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
    <div className="space-y-5">
      <PublishBar
        title="Contact Section"
        subtitle="Manage section copy, field labels, placeholders, and local validation feedback."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="contactSettings"
        previewSection="contact"
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs text-sky-400">
        The public contact form remains a local interactive demonstration with
        your 3D Ember character. It validates inputs client-side without SMTP
        delivery or storing visitor messages.
      </div>

      <Card>
        <CardHeader title="Section Header & Visibility" />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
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
            <Field label="Heading Line 1">
              <TextInput
                value={form.sectionTitle}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    sectionTitle: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Highlighted Title">
              <TextInput
                value={form.highlightedTitle}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    highlightedTitle: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Supporting Description">
              <TextArea
                rows={2}
                value={form.supportingDescription}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    supportingDescription: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Contact Instructions">
              <TextArea
                rows={2}
                value={form.contactInstructions}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    contactInstructions: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ToggleSwitch
              label="Contact Section Visibility"
              checked={form.isVisible}
              onChange={(v) =>
                editor.setForm((p) => ({ ...p, isVisible: v }))
              }
            />
            <ToggleSwitch
              label="Show Social Links Below Contact"
              checked={form.showSocialLinks}
              onChange={(v) =>
                editor.setForm((p) => ({ ...p, showSocialLinks: v }))
              }
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Interactive Form Labels & Validation Copy" />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Form Heading">
              <TextInput
                value={form.formHeading}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    formHeading: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Form Subheading / Notice">
              <TextInput
                value={form.formSubheading}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    formSubheading: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Name Field Label">
              <TextInput
                value={form.nameLabel}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, nameLabel: e.target.value }))
                }
              />
            </Field>
            <Field label="Name Placeholder">
              <TextInput
                value={form.namePlaceholder}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    namePlaceholder: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Name Validation Message">
              <TextInput
                value={form.nameError}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, nameError: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Email Field Label">
              <TextInput
                value={form.emailLabel}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, emailLabel: e.target.value }))
                }
              />
            </Field>
            <Field label="Email Placeholder">
              <TextInput
                value={form.emailPlaceholder}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    emailPlaceholder: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Email Validation Message">
              <TextInput
                value={form.emailError}
                onChange={(e) =>
                  editor.setForm((p) => ({ ...p, emailError: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Subject Field Label">
              <TextInput
                value={form.subjectLabel}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    subjectLabel: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Subject Placeholder">
              <TextInput
                value={form.subjectPlaceholder}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    subjectPlaceholder: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Subject Validation Message">
              <TextInput
                value={form.subjectError}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    subjectError: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Message Field Label">
              <TextInput
                value={form.messageLabel}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    messageLabel: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Message Placeholder">
              <TextInput
                value={form.messagePlaceholder}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    messagePlaceholder: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Message Validation Message">
              <TextInput
                value={form.messageError}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    messageError: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Submit Button Text">
              <TextInput
                value={form.submitButtonText}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    submitButtonText: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Validation Completion Message">
              <TextInput
                value={form.completionMessage}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    completionMessage: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
