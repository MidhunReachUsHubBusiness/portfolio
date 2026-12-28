import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { CmsError, findMediaReferences, logActivity } from "@/lib/cms-service";
import { storeUploadedFile } from "@/lib/media-storage";
import { connectDB } from "@portfolio/cms/db";
import { MediaModel } from "@portfolio/cms/models";
import { sanitizePlainText } from "@portfolio/cms/sanitize";

export async function GET(req: NextRequest) {
  return withAdmin(req, async () => {
    await connectDB();
    const kind = req.nextUrl.searchParams.get("kind");
    const category = req.nextUrl.searchParams.get("category");
    const search = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";

    const filter: Record<string, unknown> = {};
    if (kind && ["image", "pdf", "video"].includes(kind)) filter.kind = kind;
    if (category && category !== "all") filter.category = category;

    const docs = await MediaModel.find(filter).sort({ createdAt: -1 }).lean();
    const filtered = search
      ? docs.filter(
          (d) =>
            d.originalName.toLowerCase().includes(search) ||
            d.alt.toLowerCase().includes(search) ||
            d.category.toLowerCase().includes(search) ||
            d.tags.some((t) => t.toLowerCase().includes(search)),
        )
      : docs;

    const items = await Promise.all(
      filtered.map(async (d) => {
        const refs = await findMediaReferences(d.url);
        return {
          id: String(d._id),
          filename: d.filename,
          originalName: d.originalName,
          mimeType: d.mimeType,
          kind: d.kind,
          category: d.category,
          size: d.size,
          width: d.width ?? null,
          height: d.height ?? null,
          url: d.url,
          storageProvider: d.storageProvider,
          alt: d.alt,
          caption: d.caption,
          tags: d.tags,
          uploadedBy: d.uploadedBy,
          references: refs,
          createdAt: d.createdAt.toISOString(),
          updatedAt: d.updatedAt.toISOString(),
        };
      }),
    );

    return NextResponse.json({ items });
  });
}

export async function POST(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      await connectDB();
      const formData = await req.formData();
      const files = formData.getAll("files");
      const single = formData.get("file");
      const uploadList = [
        ...files,
        ...(single ? [single] : []),
      ].filter((f): f is File => f instanceof File);

      if (uploadList.length === 0) {
        throw new CmsError("No files uploaded", 400);
      }

      const category = sanitizePlainText(
        String(formData.get("category") || "general"),
        60,
      );
      const alt = sanitizePlainText(String(formData.get("alt") || ""), 200);
      const caption = sanitizePlainText(
        String(formData.get("caption") || ""),
        240,
      );
      const width = Number(formData.get("width") || 0) || null;
      const height = Number(formData.get("height") || 0) || null;

      const created = [];
      for (const file of uploadList) {
        const arrayBuf = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);
        const stored = await storeUploadedFile({
          buffer,
          originalName: file.name,
          mimeType: file.type,
          category,
        });

        const doc = await MediaModel.create({
          filename: stored.filename,
          originalName: sanitizePlainText(file.name, 180),
          mimeType: file.type,
          kind: stored.kind,
          category: category || "general",
          size: stored.size,
          width,
          height,
          url: stored.url,
          storageProvider: stored.storageProvider,
          storageKey: stored.storageKey,
          alt,
          caption,
          tags: [],
          uploadedBy: actor.email,
        });

        await logActivity({
          action: "media.upload",
          entityType: "media",
          entityId: String(doc._id),
          summary: `Uploaded ${stored.kind}: ${file.name}`,
          actor,
        });

        created.push({
          id: String(doc._id),
          filename: doc.filename,
          originalName: doc.originalName,
          mimeType: doc.mimeType,
          kind: doc.kind,
          category: doc.category,
          size: doc.size,
          width: doc.width ?? null,
          height: doc.height ?? null,
          url: doc.url,
          storageProvider: doc.storageProvider,
          alt: doc.alt,
          caption: doc.caption,
          tags: doc.tags,
          uploadedBy: doc.uploadedBy,
          references: [],
          createdAt: doc.createdAt.toISOString(),
        });
      }

      return NextResponse.json({ items: created }, { status: 201 });
    },
    { mutate: true },
  );
}
