"use client";

import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileImage,
  History,
  ImageIcon,
  Layers,
  LoaderCircle,
  Palette,
  RotateCcw,
  Settings2,
  Sparkles,
  Upload,
  WandSparkles,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type RenderResponse = {
  imageBase64: string;
  mimeType: string;
  prompt: string;
  model: string;
  usage: null | {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
  };
};

type HistoryItem = {
  id: string;
  createdAt: string;
  dataUrl: string;
  prompt: string;
  brief: string;
};

const examples = [
  {
    label: "Cafe launch",
    brief:
      "Create a warm neighborhood cafe grand opening poster. Use inviting coffee photography, pastry details, cream and deep green accents, and a premium but friendly tone.",
    finalCopy: "GRAND OPENING\nSATURDAY 9 AM\nOAK & BEAN CAFE",
    brandNotes: "Cozy, artisan, warm lighting, editorial cafe styling, soft shadows, elegant serif headline.",
  },
  {
    label: "Product drop",
    brief:
      "Turn the layout into a polished social launch graphic for a new ceramic water bottle. Make it clean, tactile, and modern with a strong product hero.",
    finalCopy: "DROP 01\nCERAMIC BOTTLE\nAVAILABLE NOW",
    brandNotes: "Minimal, calm, high-end studio lighting, cool neutrals with one bright accent.",
  },
  {
    label: "Event poster",
    brief:
      "Create a finished community market poster with produce, handmade goods, and an energetic weekend feel. Keep the layout bold and easy to scan.",
    finalCopy: "SUMMER MAKERS MARKET\nJUNE 14\n10 AM - 4 PM",
    brandNotes: "Fresh, colorful, friendly, handmade texture, strong hierarchy.",
  },
];

function dataUrlFromResult(result: RenderResponse) {
  return `data:${result.mimeType};base64,${result.imageBase64}`;
}

export default function Home() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [brief, setBrief] = useState("");
  const [brandNotes, setBrandNotes] = useState("");
  const [finalCopy, setFinalCopy] = useState("");
  const [preserveNotes, setPreserveNotes] = useState("Canvas aspect ratio, broad layout, placement intent.");
  const [avoidNotes, setAvoidNotes] = useState("Placeholder labels, rough boxes, wireframe marks, watermarks, unrelated logos.");
  const [quality, setQuality] = useState("low");
  const [size, setSize] = useState("auto");
  const [outputFormat, setOutputFormat] = useState("png");
  const [background, setBackground] = useState("auto");
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RenderResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [viewMode, setViewMode] = useState<"source" | "result">("source");

  useEffect(() => {
    if (!sourceFile) {
      setSourceUrl("");
      return;
    }

    const url = URL.createObjectURL(sourceFile);
    setSourceUrl(url);
    setViewMode("source");
    return () => URL.revokeObjectURL(url);
  }, [sourceFile]);

  const resultUrl = useMemo(() => (result ? dataUrlFromResult(result) : ""), [result]);
  const activePreview = viewMode === "result" && resultUrl ? resultUrl : sourceUrl;

  function acceptFile(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Use a PNG, JPEG, or WebP image.");
      return;
    }
    setSourceFile(file);
    setResult(null);
    setError("");
  }

  function applyExample(index: number) {
    const example = examples[index];
    setBrief(example.brief);
    setBrandNotes(example.brandNotes);
    setFinalCopy(example.finalCopy);
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sourceFile) {
      setError("Upload a plan image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", sourceFile);
    formData.append("brief", brief);
    formData.append("brandNotes", brandNotes);
    formData.append("finalCopy", finalCopy);
    formData.append("preserveNotes", preserveNotes);
    formData.append("avoidNotes", avoidNotes);
    formData.append("quality", quality);
    formData.append("size", size);
    formData.append("outputFormat", outputFormat);
    formData.append("background", background);

    setIsGenerating(true);
    setError("");

    try {
      const response = await fetch("/api/render", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Generation failed.");
      }

      const nextResult = payload as RenderResponse;
      const dataUrl = dataUrlFromResult(nextResult);
      setResult(nextResult);
      setViewMode("result");
      setHistory((items) => [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          dataUrl,
          prompt: nextResult.prompt,
          brief: brief.trim() || "Untitled render",
        },
        ...items,
      ]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Generation failed.");
    } finally {
      setIsGenerating(false);
    }
  }

  function downloadResult() {
    if (!resultUrl) return;
    const extension = outputFormat === "jpeg" ? "jpg" : outputFormat;
    const anchor = document.createElement("a");
    anchor.href = resultUrl;
    anchor.download = `graphic-canvas-${Date.now()}.${extension}`;
    anchor.click();
  }

  function resetWorkspace() {
    setSourceFile(null);
    setResult(null);
    setError("");
    setViewMode("source");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup" aria-label="Graphic Canvas">
          <div className="brand-mark">
            <Sparkles size={18} aria-hidden="true" />
          </div>
          <span>Graphic Canvas</span>
        </div>
        <div className="topbar-actions">
          {result ? (
            <button className="icon-text-button secondary" type="button" onClick={downloadResult}>
              <Download size={16} aria-hidden="true" />
              Export
            </button>
          ) : null}
          <button className="icon-button" type="button" onClick={resetWorkspace} aria-label="Reset workspace" title="Reset">
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="workspace">
        <nav className="rail" aria-label="Workspace tools">
          <button className="rail-button active" type="button" title="Upload" aria-label="Upload">
            <Upload size={20} aria-hidden="true" />
          </button>
          <button className="rail-button" type="button" title="Layers" aria-label="Layers">
            <Layers size={20} aria-hidden="true" />
          </button>
          <button className="rail-button" type="button" title="Style" aria-label="Style">
            <Palette size={20} aria-hidden="true" />
          </button>
          <button className="rail-button" type="button" title="Settings" aria-label="Settings">
            <Settings2 size={20} aria-hidden="true" />
          </button>
        </nav>

        <aside className="panel left-panel">
          <section className="panel-section">
            <div className="section-title">
              <FileImage size={17} aria-hidden="true" />
              <h2>Plan PNG</h2>
            </div>
            <button
              className={`dropzone ${isDragging ? "dragging" : ""}`}
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                acceptFile(event.dataTransfer.files[0]);
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(event) => acceptFile(event.target.files?.[0])}
              />
              <Upload size={24} aria-hidden="true" />
              <span>{sourceFile ? sourceFile.name : "Drop or choose image"}</span>
              <small>{sourceFile ? `${Math.round(sourceFile.size / 1024)} KB` : "PNG from Canva works best"}</small>
            </button>
          </section>

          <section className="panel-section">
            <div className="section-title">
              <WandSparkles size={17} aria-hidden="true" />
              <h2>Brief Starters</h2>
            </div>
            <div className="starter-list">
              {examples.map((example, index) => (
                <button className="starter-button" type="button" key={example.label} onClick={() => applyExample(index)}>
                  {example.label}
                </button>
              ))}
            </div>
          </section>

          <section className="panel-section history-section">
            <div className="section-title">
              <History size={17} aria-hidden="true" />
              <h2>History</h2>
            </div>
            <div className="history-list">
              {history.length === 0 ? (
                <p className="muted">No renders yet.</p>
              ) : (
                history.map((item) => (
                  <button
                    className="history-item"
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setResult({
                        imageBase64: item.dataUrl.split(",")[1] || "",
                        mimeType: item.dataUrl.slice(5, item.dataUrl.indexOf(";")),
                        prompt: item.prompt,
                        model: "gpt-image-2",
                        usage: null,
                      });
                      setViewMode("result");
                    }}
                  >
                    <img src={item.dataUrl} alt="" />
                    <span>{item.brief}</span>
                    <small>{item.createdAt}</small>
                  </button>
                ))
              )}
            </div>
          </section>
        </aside>

        <section className="canvas-area" aria-label="Canvas preview">
          <div className="canvas-toolbar">
            <div className="segmented" role="tablist" aria-label="Preview mode">
              <button
                className={viewMode === "source" ? "selected" : ""}
                type="button"
                onClick={() => setViewMode("source")}
                aria-selected={viewMode === "source"}
              >
                Source
              </button>
              <button
                className={viewMode === "result" ? "selected" : ""}
                type="button"
                onClick={() => setViewMode("result")}
                disabled={!result}
                aria-selected={viewMode === "result"}
              >
                Result
              </button>
            </div>
            <div className="status-pill">
              {isGenerating ? (
                <>
                  <LoaderCircle className="spin" size={15} aria-hidden="true" />
                  Rendering
                </>
              ) : result ? (
                <>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Ready
                </>
              ) : (
                <>
                  <ImageIcon size={15} aria-hidden="true" />
                  Idle
                </>
              )}
            </div>
          </div>

          <div className="canvas-stage">
            {activePreview ? (
              <img className="preview-image" src={activePreview} alt={viewMode === "result" ? "Generated result" : "Uploaded plan"} />
            ) : (
              <div className="empty-canvas">
                <ImageIcon size={42} aria-hidden="true" />
                <span>Upload a Canva PNG</span>
              </div>
            )}
          </div>

          {error ? (
            <div className="error-banner" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              {error}
            </div>
          ) : null}
        </section>

        <aside className="panel right-panel">
          <form className="generation-form" onSubmit={generate}>
            <div className="form-scroll">
              <section className="panel-section">
                <div className="section-title">
                  <Sparkles size={17} aria-hidden="true" />
                  <h2>Creative Brief</h2>
                </div>
                <label>
                  <span>Design goal</span>
                  <textarea value={brief} onChange={(event) => setBrief(event.target.value)} rows={5} />
                </label>
                <label>
                  <span>Brand and style</span>
                  <textarea value={brandNotes} onChange={(event) => setBrandNotes(event.target.value)} rows={4} />
                </label>
                <label>
                  <span>Final text</span>
                  <textarea value={finalCopy} onChange={(event) => setFinalCopy(event.target.value)} rows={4} />
                </label>
              </section>

              <section className="panel-section">
                <div className="section-title">
                  <Settings2 size={17} aria-hidden="true" />
                  <h2>Output</h2>
                </div>
                <div className="field-grid">
                <label>
                  <span>Quality</span>
                  <select value={quality} onChange={(event) => setQuality(event.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="auto">Auto</option>
                  </select>
                </label>
                <label>
                  <span>Size</span>
                  <select value={size} onChange={(event) => setSize(event.target.value)}>
                    <option value="auto">Auto</option>
                    <option value="1024x1024">Square</option>
                    <option value="1536x1024">Landscape</option>
                    <option value="1024x1536">Portrait</option>
                  </select>
                </label>
                <label>
                  <span>Format</span>
                  <select value={outputFormat} onChange={(event) => setOutputFormat(event.target.value)}>
                    <option value="png">PNG</option>
                    <option value="webp">WebP</option>
                    <option value="jpeg">JPEG</option>
                  </select>
                </label>
                <label>
                  <span>Background</span>
                  <select value={background} onChange={(event) => setBackground(event.target.value)}>
                    <option value="auto">Auto</option>
                    <option value="opaque">Opaque</option>
                  </select>
                </label>
                </div>
              </section>

              <section className="panel-section">
                <div className="section-title">
                  <Layers size={17} aria-hidden="true" />
                  <h2>Constraints</h2>
                </div>
                <label>
                  <span>Preserve</span>
                  <textarea value={preserveNotes} onChange={(event) => setPreserveNotes(event.target.value)} rows={3} />
                </label>
                <label>
                  <span>Avoid</span>
                  <textarea value={avoidNotes} onChange={(event) => setAvoidNotes(event.target.value)} rows={3} />
                </label>
              </section>

              {result ? (
                <details className="prompt-details">
                  <summary>Prompt</summary>
                  <pre>{result.prompt}</pre>
                </details>
              ) : null}
              </div>

            <button className="generate-button" type="submit" disabled={isGenerating || !sourceFile}>
              {isGenerating ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <WandSparkles size={18} aria-hidden="true" />}
              Generate
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
