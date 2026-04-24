type PromptInput = {
  brief: string;
  brandNotes: string;
  finalCopy: string;
  preserveNotes: string;
  avoidNotes: string;
};

const emptyFallback = "Not specified.";

function field(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : emptyFallback;
}

export function buildCanvasExecutionPrompt(input: PromptInput) {
  return [
    "Goal:",
    "Transform the uploaded rough Canva planning image into a polished, production-ready final graphic.",
    "",
    "How to read the uploaded image:",
    "- Treat handwritten-looking notes, placeholder labels, rectangles, arrows, and temporary captions as design instructions unless the user explicitly says they are final copy.",
    "- Treat shapes and boxes as layout placeholders that describe composition, scale, and hierarchy.",
    "- Preserve the canvas aspect ratio, broad composition, and intended placement relationships from the uploaded image.",
    "- Replace scaffolding, labels, boxes, and instruction text with finished imagery, polished typography, clean spacing, and coherent visual hierarchy.",
    "",
    "Creative brief:",
    field(input.brief),
    "",
    "Brand and style notes:",
    field(input.brandNotes),
    "",
    "Literal text that should appear in the final image:",
    field(input.finalCopy),
    "",
    "Elements to preserve:",
    field(input.preserveNotes),
    "",
    "Avoid:",
    field(input.avoidNotes),
    "",
    "Execution constraints:",
    "- Make the output feel like a finished graphic design asset, not a wireframe or mockup.",
    "- Use strong alignment, clear hierarchy, balanced whitespace, and intentional contrast.",
    "- If final copy is provided, render it exactly once, clearly and legibly.",
    "- Do not include watermarks, unrelated logos, UI chrome, cursor marks, bounding boxes, or leftover placeholder labels.",
    "- Do not mention that the image was generated or edited.",
  ].join("\n");
}

