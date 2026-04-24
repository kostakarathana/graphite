import { NextResponse } from "next/server";
import { toFile } from "openai";
import { buildCanvasExecutionPrompt } from "@/lib/prompt";
import { getOpenAIClient } from "@/lib/openai";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_QUALITIES = ["low", "medium", "high", "auto"] as const;
const ALLOWED_FORMATS = ["png", "jpeg", "webp"] as const;
const ALLOWED_BACKGROUNDS = ["auto", "opaque"] as const;
const ALLOWED_SIZES = ["auto", "1024x1024", "1536x1024", "1024x1536"] as const;

type Quality = (typeof ALLOWED_QUALITIES)[number];
type OutputFormat = (typeof ALLOWED_FORMATS)[number];
type Background = (typeof ALLOWED_BACKGROUNDS)[number];
type OutputSize = (typeof ALLOWED_SIZES)[number];

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function validatedChoice<T extends string>(value: string, allowed: readonly T[], fallback: T) {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function isUpload(value: FormDataEntryValue | null): value is File {
  return value instanceof File;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!isUpload(image)) {
      return NextResponse.json({ error: "Upload a PNG, JPEG, or WebP image." }, { status: 400 });
    }

    if (!ALLOWED_IMAGE_TYPES.has(image.type)) {
      return NextResponse.json({ error: "Unsupported image type. Use PNG, JPEG, or WebP." }, { status: 400 });
    }

    if (image.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Image is too large. Keep uploads under 50 MB." }, { status: 400 });
    }

    const brief = formText(formData, "brief");
    const finalCopy = formText(formData, "finalCopy");
    const brandNotes = formText(formData, "brandNotes");

    if (!brief.trim() && !finalCopy.trim() && !brandNotes.trim()) {
      return NextResponse.json(
        { error: "Add a brief, brand notes, or final copy before generating." },
        { status: 400 },
      );
    }

    const prompt = buildCanvasExecutionPrompt({
      brief,
      brandNotes,
      finalCopy,
      preserveNotes: formText(formData, "preserveNotes"),
      avoidNotes: formText(formData, "avoidNotes"),
    });

    const quality: Quality = validatedChoice(formText(formData, "quality"), ALLOWED_QUALITIES, "low");
    const outputFormat: OutputFormat = validatedChoice(formText(formData, "outputFormat"), ALLOWED_FORMATS, "png");
    const background: Background = validatedChoice(formText(formData, "background"), ALLOWED_BACKGROUNDS, "auto");
    const size: OutputSize = validatedChoice(formText(formData, "size"), ALLOWED_SIZES, "auto");

    const openai = getOpenAIClient();
    const buffer = Buffer.from(await image.arrayBuffer());
    const upload = await toFile(buffer, image.name || "canvas-plan.png", { type: image.type });

    const result = await openai.images.edit({
      model: "gpt-image-2",
      image: upload,
      prompt,
      quality,
      size,
      background,
      output_format: outputFormat,
    });

    const b64 = result.data?.[0]?.b64_json;

    if (!b64) {
      return NextResponse.json({ error: "OpenAI did not return an image." }, { status: 502 });
    }

    return NextResponse.json({
      imageBase64: b64,
      mimeType: `image/${outputFormat}`,
      prompt,
      model: "gpt-image-2",
      usage: result.usage ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image generation failed.";
    return NextResponse.json({ error: message }, { status: message.includes("OPENAI_API_KEY") ? 400 : 500 });
  }
}
