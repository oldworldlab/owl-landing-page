import { siteConfig } from "@/config/site";
import type { Workshop } from "@/lib/workshop";

type Row = { label: string; steps: { label: string }[] };

// A self-contained drawing, including the station stills already shown on
// screen. No uploads, remote fonts or server-side image processing.
export async function downloadSketch(
  t: Workshop["sketch"],
  rows: Row[],
  pictures: HTMLImageElement[],
  root: HTMLElement,
) {
  await Promise.all([
    document.fonts.ready,
    ...pictures.map((img) => img.decode()),
  ]);
  if (!root.isConnected) return;
  const font = getComputedStyle(root).fontFamily;
  let index = 0;
  const lanes = rows.map((row) => ({
    ...row,
    steps: row.steps.map((step) => ({ ...step, img: pictures[index++] })),
  }));
  const branches = lanes.slice(0, 3).filter((row) => row.steps.length);
  const line = lanes[3];
  const levels = Math.max(0, ...branches.map((row) => row.steps.length));
  const columns = 3;
  const pitch = 640;
  const width = 2048;
  const middle = width / 2;
  const margin = (width - columns * pitch) / 2;
  const rowHeight = 192;
  const cardHeight = 146;
  const cardWidth = 582;
  const sharedY = levels ? 337 + rowHeight * levels : 250;
  const bottom = line.steps.length ? sharedY + 214 : sharedY - 54;
  const height = bottom + 158;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx = context;
  const ink = "#10161a",
    accent = "#ce440c",
    rule = "#bcc4c9";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = "middle";
  ctx.imageSmoothingQuality = "high";

  function text(
    str: string,
    x: number,
    y: number,
    size: number,
    maxWidth: number,
    align: CanvasTextAlign = "left",
    color = ink,
    weight = 540,
  ) {
    ctx.font = weight + " " + size + "px " + font;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y, maxWidth);
  }
  function lineTo(
    x: number,
    y: number,
    x2: number,
    y2: number,
    color = rule,
    weight = 2,
  ) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function arrow(x: number, y: number, down: boolean) {
    ctx.save();
    ctx.translate(x, y);
    if (down) ctx.rotate(Math.PI / 2);
    lineTo(-12, 0, 12, 0, accent, 4);
    lineTo(1, -11, 12, 0, accent, 4);
    lineTo(1, 11, 12, 0, accent, 4);
    ctx.restore();
  }
  function card(
    step: { img: HTMLImageElement; label: string },
    x: number,
    y: number,
  ) {
    const left = x - cardWidth / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, y, cardWidth, cardHeight, 11);
    ctx.fillStyle = "#f3f5f6";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(step.img, left, y, 256, cardHeight);
    ctx.restore();

    const parts = step.label.split(" ");
    let lines = [step.label];
    ctx.font = "560 32px " + font;
    if (ctx.measureText(step.label).width > 280) {
      const words =
        parts.length > 1
          ? parts
          : step.label.includes("-")
            ? (step.label.match(/[^-]+-?/g) ?? parts)
            : Array.from(step.label);
      const sep = parts.length > 1 ? " " : "";
      let shortest = Infinity;
      for (let i = 1; i < words.length; i++) {
        const candidate = [
          words.slice(0, i).join(sep),
          words.slice(i).join(sep),
        ];
        const longest = Math.max(
          ...candidate.map((s) => ctx.measureText(s).width),
        );
        if (longest < shortest) {
          shortest = longest;
          lines = candidate;
        }
      }
    }
    lines.forEach((s, i) =>
      text(
        s,
        left + 278,
        y + cardHeight / 2 + (i - (lines.length - 1) / 2) * 40,
        32,
        283,
        "left",
        ink,
        560,
      ),
    );
  }
  const center = (i: number, n: number) => middle + (i - (n - 1) / 2) * pitch;
  text(siteConfig.name, margin, 57, 36, 600, "left", ink, 690);
  text(
    "oldworldlabs.com     /     " + siteConfig.email,
    width - margin,
    57,
    27,
    1030,
    "right",
    ink,
    450,
  );
  lineTo(margin, 103, width - margin, 103);
  lineTo(margin, 103, margin + 99, 103, accent, 7);
  text(t.title, margin, 172, 62, width - 2 * margin, "left", ink, 640);

  branches.forEach((lane, i) => {
    const x = center(i, branches.length);
    text(lane.label, x, 256, 32, cardWidth, "center", accent, 600);
    lane.steps.forEach((step, j) => {
      const y = 298 + j * rowHeight;
      if (j) arrow(x, y - 23, true);
      card(step, x, y);
    });
    if (line.steps.length) {
      const end = 298 + (lane.steps.length - 1) * rowHeight + cardHeight;
      lineTo(x, end, x, sharedY - 48, accent, 3);
      lineTo(x, sharedY - 48, middle, sharedY - 48, accent, 3);
    }
  });
  if (line.steps.length) {
    if (levels) arrow(middle, sharedY - 38, true);
    text(
      line.label,
      middle,
      sharedY,
      33,
      width - 2 * margin,
      "center",
      accent,
      600,
    );
    line.steps.forEach((step, i) => {
      const x = center(i, line.steps.length);
      if (i) arrow(x - pitch / 2, sharedY + 116, false);
      card(step, x, sharedY + 43);
    });
  }
  lineTo(margin, bottom + 25, width - margin, bottom + 25);
  text(
    t.note,
    margin,
    bottom + 88,
    28,
    width - 2 * margin,
    "left",
    "#414d55",
    450,
  );

  const file = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Image unavailable"))),
      "image/jpeg",
      0.96,
    ),
  );
  if (!root.isConnected) return;
  const anchor = document.createElement("a");
  anchor.download = "old-world-labs-cell.jpg";
  anchor.href = URL.createObjectURL(file);
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
}
