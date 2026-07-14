/**
 * Real export generation for the Export Center.
 *
 * Every function here produces an actual `Blob` from the live
 * blueprint in the store — nothing is a placeholder timeout. PDF
 * generation uses jsPDF, ZIP bundling uses JSZip; both run entirely
 * client-side, so no backend export endpoint is required.
 *
 * `jspdf` (which bundles `html2canvas`) and `jszip` are dynamically
 * imported inside the functions that need them, instead of statically
 * imported at the top of this module. That keeps them out of the
 * initial JS bundle — Landing/Generating/Blueprint Result never need
 * them — and lets the bundler split them into on-demand chunks that
 * only load when someone actually exports.
 */

import type { BlueprintResponse } from "../types/blueprint";
import type { ProjectMeta } from "./projectMeta";
import { buildBlueprintMarkdown } from "./blueprintMarkdown";
import { downloadBlob } from "./download";

export type ExportFormat = "md" | "pdf" | "json" | "zip";

export { downloadBlob };

export function buildMarkdownBlob(
  blueprint: BlueprintResponse,
  meta: ProjectMeta
): Blob {
  const markdown = buildBlueprintMarkdown(blueprint, meta);
  return new Blob([markdown], { type: "text/markdown;charset=utf-8" });
}

export function buildJsonBlob(
  blueprint: BlueprintResponse,
  meta: ProjectMeta
): Blob {
  const payload = {
    project: {
      name: meta.name,
      tagline: meta.tagline,
      generatedAt: new Date().toISOString(),
    },
    blueprint,
  };
  return new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
}

export async function buildPdfBlob(
  blueprint: BlueprintResponse,
  meta: ProjectMeta
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  function ensureSpace(lineHeight: number) {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  }

  function heading(text: string, size = 14) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(size);
    ensureSpace(size + 10);
    doc.text(text, margin, y);
    y += size + 8;
  }

  function body(text: string, size = 10.5) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    const lines: string[] = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, margin, y);
      y += size + 4;
    }
    y += 6;
  }

  heading(meta.name, 22);
  body(blueprint.overview.summary);

  heading("Overview");
  body(`Estimated time: ${blueprint.overview.estimatedTime}`);
  body(`Difficulty: ${blueprint.overview.difficulty}`);
  body(`Complexity: ${blueprint.overview.complexity}`);
  body(`Expected outcome: ${blueprint.overview.expectedOutcome}`);

  if (blueprint.techStack.length > 0) {
    heading("Tech Stack");
    blueprint.techStack.forEach((t) => body(`${t.label} — ${t.role}`));
  }

  if (blueprint.architecture.layers.length > 0) {
    heading("Architecture");
    blueprint.architecture.layers.forEach((l) => body(`${l.title}: ${l.body}`));
  }

  if (blueprint.database.tables.length > 0) {
    heading("Database Schema");
    blueprint.database.tables.forEach((t) =>
      body(`${t.name} — fields: ${t.fields.join(", ")} — relation: ${t.relation}`)
    );
  }

  if (blueprint.apis.length > 0) {
    heading("API Endpoints");
    blueprint.apis.forEach((a) => body(`${a.method} ${a.path} — ${a.description}`));
  }

  if (blueprint.security.length > 0) {
    heading("Security");
    blueprint.security.forEach((s) => body(`• ${s}`));
  }

  if (blueprint.deployment.targets.length > 0) {
    heading("Deployment");
    blueprint.deployment.targets.forEach((t) => body(`${t.title}: ${t.body}`));
  }

  if (blueprint.pathTracker.length > 0) {
    heading("Build Path");
    blueprint.pathTracker.forEach((s, i) =>
      body(`${i + 1}. ${s.label} (${s.status}) — ${s.time}, ${s.difficulty}`)
    );
  }

  return doc.output("blob");
}

export async function buildZipBlob(
  blueprint: BlueprintResponse,
  meta: ProjectMeta
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");

  const zip = new JSZip();
  zip.file("blueprint.md", await buildMarkdownBlob(blueprint, meta).text());
  zip.file("blueprint.json", await buildJsonBlob(blueprint, meta).text());
  zip.file("blueprint.pdf", await (await buildPdfBlob(blueprint, meta)).arrayBuffer());
  return zip.generateAsync({ type: "blob" });
}

/**
 * Generates and immediately downloads a given export format. Returns
 * the resulting blob so callers can record its real size/timestamp
 * in export history.
 */
export async function exportBlueprint(
  format: ExportFormat,
  blueprint: BlueprintResponse,
  meta: ProjectMeta
): Promise<{ blob: Blob; filename: string }> {
  let blob: Blob;
  let extension: string;

  switch (format) {
    case "md":
      blob = buildMarkdownBlob(blueprint, meta);
      extension = "md";
      break;
    case "json":
      blob = buildJsonBlob(blueprint, meta);
      extension = "json";
      break;
    case "pdf":
      blob = await buildPdfBlob(blueprint, meta);
      extension = "pdf";
      break;
    case "zip":
      blob = await buildZipBlob(blueprint, meta);
      extension = "zip";
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }

  const filename = `${meta.name}.${extension}`;
  downloadBlob(blob, filename);
  return { blob, filename };
}
