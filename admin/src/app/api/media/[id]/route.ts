import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { CmsError, findMediaReferences, logActivity } from "@/lib/cms-service";
import { removeStoredFile, storeUploadedFile } from "@/lib/media-storage";
import { connectDB } from "@portfolio/cms/db";
import { MediaModel } from "@portfolio/cms/models";
import { sanitizePlainText } from "@portfolio/cms/sanitize";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      await connectDB();
      const { id } = await context.params;
      const doc = await MediaModel.findById(id);
      if (!doc) throw new CmsError("Media file not found", 404);

      const contentType = req.headers.get("content-type") || "";
      if (contentType.includes("multipart/form-data")) {
        const formData = await req.formData();
        const file = formData.get("file");
        if (!(file instanceof File)) {
          throw new CmsError("Replacement file is required", 400);
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        const stored = await storeUploadedFile({
          buffer,
          originalName: file.name,
          mimeType: file.type,
          category: doc.category,
        });

        await removeStoredFile({
          storageProvider: doc.storageProvider,
          storageKey: doc.storageKey,
          kind: doc.kind,
        });

        doc.filename = stored.filename;
        doc.originalName = sanitizePlainText(file.name, 180);
        doc.mimeType = file.type;
        doc.kind = stored.kind;
        doc.size = stored.size;
        doc.url = stored.url;
        doc.storageProvider = stored.storageProvider;
        doc.storageKey = stored.storageKey;
        await doc.save();

        await logActivity({
          action: "media.replace",
          entityType: "media",
          entityId: id,
          summary: `Replaced media file: ${doc.originalName}`,
          actor,
        });
      } else {
        const body = (await req.json()) as {
          alt?: string;
          caption?: string;
          category?: string;
          tags?: string[];
        };
        if (typeof body.alt === "string") {
          doc.alt = sanitizePlainText(body.alt, 200);
        }
        if (typeof body.caption === "string") {
          doc.caption = sanitizePlainText(body.caption, 240);
        }
        if (typeof body.category === "string") {
          doc.category = sanitizePlainText(body.category, 60) || "general";
        }
        if (Array.isArray(body.tags)) {
          doc.tags = body.tags
            .slice(0, 15)
            .map((t) => sanitizePlainText(String(t), 40))
            .filter(Boolean);
        }
        await doc.save();
        await logActivity({
          action: "media.update",
          entityType: "media",
          entityId: id,
          summary: `Updated media metadata: ${doc.originalName}`,
          actor,
        });
      }

      const refs = await findMediaReferences(doc.url);
      return NextResponse.json({
        item: {
          id: String(doc._id),
          filename: doc.filename,
          originalName: doc.originalName,
          mimeType: doc.mimeType,
          kind: doc.kind,
          category: doc.category,
          size: doc.size,
          url: doc.url,
          storageProvider: doc.storageProvider,
          alt: doc.alt,
          caption: doc.caption,
          tags: doc.tags,
          references: refs,
        },
      });
    },
    { mutate: true },
  );
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      await connectDB();
      const { id } = await context.params;
      const doc = await MediaModel.findById(id);
      if (!doc) throw new CmsError("Media file not found", 404);

      const refs = await findMediaReferences(doc.url);
      const publishedRefs = refs.filter((r) => r.isPublished);
      if (publishedRefs.length > 0) {
        const names = publishedRefs.map((r) => r.label).join(", ");
        throw new CmsError(
          `Cannot delete "${doc.originalName}" while it is referenced by published content: ${names}`,
          409,
        );
      }

      const force = req.nextUrl.searchParams.get("force") === "true";
      if (refs.length > 0 && !force) {
        const names = refs.map((r) => r.label).join(", ");
        throw new CmsError(
          `File is referenced in draft content (${names}). Unlink it or confirm deletion.`,
          409,
        );
      }

      await removeStoredFile({
        storageProvider: doc.storageProvider,
        storageKey: doc.storageKey,
        kind: doc.kind,
      });
      await MediaModel.deleteOne({ _id: doc._id });

      await logActivity({
        action: "media.delete",
        entityType: "media",
        entityId: id,
        summary: `Deleted media: ${doc.originalName}`,
        actor,
      });

      return NextResponse.json({ deleted: true, id });
    },
    { mutate: true },
  );
}
