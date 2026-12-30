"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { contactMailto } from "@/config/site";
import {
  changeStep,
  exampleSketch,
  productIds,
  productionRoutes,
  stepsPerLane,
  workshopGroups,
  workshopImage,
  type CellSketch,
  type FlowNode,
  type ProductId,
} from "@/data/workshop";
import type { Workshop } from "@/lib/workshop";

interface Props {
  labels: Workshop;
  product: ProductId;
  chooseProduct: (id: ProductId) => void;
  sketch?: CellSketch;
  update: (sketch: CellSketch) => void;
}

function isAssembly(id: FlowNode): id is ProductId {
  return Object.hasOwn(productionRoutes, id);
}

function stepDetails(w: Workshop, id: FlowNode) {
  if (isAssembly(id))
    return {
      label: w.products[id][0],
      src: `/images/workshop/complete-${id}.webp`,
    };
  return { label: w.stations[id][0], src: workshopImage(id) };
}

export function WorkshopSketch({
  labels: w,
  product,
  chooseProduct,
  sketch,
  update,
}: Props) {
  const t = w.sketch;
  const layout = sketch ?? exampleSketch(product);
  const board = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const rows = layout.map((steps, i) => ({
    label: i === 3 ? t.shared : t.lane + " " + "ABC"[i],
    steps: steps.map((id) => stepDetails(w, id)),
  }));
  const filled = rows.filter((row) => row.steps.length);
  const body = [
    ...filled.map(
      (row) =>
        row.label + " · " + row.steps.map((step) => step.label).join(" → "),
    ),
    "",
    t.target,
    "",
    t.checks,
    "",
  ].join("\r\n");

  // Use the very same loaded pictures as the editor. The drawing and the
  // proposed sequence stay in this browser until the visitor shares them.
  async function save() {
    const root = board.current;
    if (!root || saving) return;
    const pictures = Array.from(root.querySelectorAll("img"));
    setSaving(true);
    setFailed(false);
    try {
      const { downloadSketch } = await import("./workshop-sketch-file");
      if (root.isConnected) await downloadSketch(t, rows, pictures, root);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function edit(lane: number, step: number, id: string) {
    setFailed(false);
    update(changeStep(layout, lane, step, id));
  }

  function lane(i: number) {
    const row = rows[i];
    const items =
      row.steps.length < stepsPerLane ? [...row.steps, undefined] : row.steps;
    return (
      <section className="ws-lane" key={i} aria-label={row.label}>
        <h4>{row.label}</h4>
        <div className="ws-sequence">
          {items.map((step, j) => {
            const caption =
              row.label + " · " + (j + 1) + " · " + (step?.label ?? t.add);
            return (
              <div key={j} className={step ? "ws-slot" : "ws-slot ws-new"}>
                <label className="ws-choice">
                  {step ? (
                    <>
                      <Image
                        alt=""
                        width={432}
                        height={243}
                        src={step.src}
                        sizes="240px"
                        loading="eager"
                      />
                      <span aria-hidden>{step.label}</span>
                      <ChevronDown size={16} aria-hidden />
                    </>
                  ) : (
                    <>
                      <Plus size={17} aria-hidden />
                      <span aria-hidden>{t.add}</span>
                    </>
                  )}
                  <select
                    aria-label={caption}
                    value={layout[i][j] ?? ""}
                    disabled={saving}
                    onChange={(e) => edit(i, j, e.target.value)}
                  >
                    {!step && (
                      <option value="" disabled>
                        {t.add}
                      </option>
                    )}
                    {workshopGroups.map((group, n) => (
                      <optgroup key={n} label={w.groups[n]}>
                        {group.map((id) => (
                          <option key={id} value={id}>
                            {w.stations[id][0]}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    <optgroup label={t.assemblies}>
                      {productIds.map((id) => (
                        <option key={id} value={id}>
                          {w.products[id][0]}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>
                {step && (
                  <button
                    type="button"
                    className="ws-remove"
                    aria-label={t.remove + " · " + caption}
                    title={t.remove}
                    disabled={saving}
                    onClick={(e) => {
                      e.currentTarget.parentElement
                        ?.querySelector("select")
                        ?.focus({ preventScroll: true });
                      edit(i, j, "");
                    }}
                  >
                    <X size={17} aria-hidden />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div className="ws-sketch">
      <div className="ws-sketch-bar">
        <div className="ws-select">
          <select
            aria-label={t.template}
            value={product}
            disabled={saving}
            onChange={(e) => {
              const choice = productIds.find((id) => id === e.target.value);
              if (choice) {
                setFailed(false);
                chooseProduct(choice);
              }
            }}
          >
            {productIds.map((id) => (
              <option key={id} value={id}>
                {w.products[id][0]}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden />
        </div>
        <button
          className="ws-undo"
          type="button"
          disabled={saving}
          onClick={() => {
            setFailed(false);
            update(exampleSketch(product));
          }}
        >
          <RotateCcw size={16} aria-hidden />
          {t.reset}
        </button>
        <p>{t.hint}</p>
      </div>
      <div className="ws-drawing" ref={board}>
        <div className="ws-branches">{[0, 1, 2].map(lane)}</div>
        <svg
          aria-hidden
          viewBox="0 0 600 40"
          className="ws-join"
          preserveAspectRatio="none"
        >
          {[100, 300, 500].map(
            (x, i) =>
              layout[i].length > 0 && (
                <path
                  key={x}
                  d={
                    x === 300
                      ? "M300 0 V40"
                      : `M${x} 0 V8 Q${x} 20 ${x === 100 ? 112 : 488} 20 H${x === 100 ? 288 : 312} Q300 20 300 32 V40`
                  }
                />
              ),
          )}
        </svg>
        {lane(3)}
      </div>
      <div className="ws-sketch-footer">
        <p role={failed ? "alert" : undefined}>{failed ? t.error : t.note}</p>
        <button
          className="ws-action ws-play"
          type="button"
          onClick={save}
          disabled={saving || !filled.length}
          aria-busy={saving}
        >
          <Download aria-hidden size={18} />
          {t.save}
          <span>JPG</span>
        </button>
        {filled.length > 0 && (
          <a
            className="ws-action"
            href={contactMailto(t.title) + "&body=" + encodeURIComponent(body)}
          >
            {t.draft} <ArrowUpRight size={18} aria-hidden />
          </a>
        )}
      </div>
    </div>
  );
}
