"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Scan,
  X,
} from "lucide-react";
import type { Workshop } from "@/lib/workshop";
import {
  assemblyFilm,
  studyOffset,
  chapters,
  tourOffset,
  filmFps,
  productIds,
  workshopFilm,
  workshopImage,
  type CellSketch,
  type ProductId,
  type FlowNode,
  type ViewId,
} from "@/data/workshop";
import { WorkshopSketch } from "./workshop-sketch";
import { WorkshopFlow } from "./workshop-flow";
import { WorkshopCycle } from "./workshop-cycle";
import { StationSelect } from "./station-select";
import type { SceneController } from "./workshop-model";

export type DisplayMode =
  | "station"
  | "product"
  | "tour"
  | "orbit"
  | "assembly"
  | "flow"
  | "sketch";
type MediaId = ViewId | ProductId;
function isProduct(id: MediaId): id is ProductId {
  return productIds.some((item) => item === id);
}
function title(w: Workshop, id: MediaId) {
  return id === "floor"
    ? w.floor
    : isProduct(id)
      ? w.products[id][0]
      : w.stations[id][0];
}

function Tour({
  labels: w,
  chapter,
  setChapter,
}: {
  labels: Workshop;
  chapter: number;
  setChapter: (n: number) => void;
}) {
  const movie = useRef<HTMLVideoElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  const id = chapters[chapter][1];
  const text =
    id === "floor"
      ? w.tourAlt
      : id === "drive"
        ? w.products.drive[1]
        : w.stations[id][1];
  if (unavailable)
    return (
      <div className="ws-unavailable">
        <p>{w.tourAlt}</p>
        <a className="ws-action" href={workshopFilm}>
          {w.tour} · MP4
        </a>
      </div>
    );
  return (
    <div className="ws-cinema">
      <video
        ref={movie}
        src={workshopFilm}
        poster={workshopImage("floor")}
        aria-label={w.tourAlt}
        controls
        playsInline
        autoPlay
        muted
        onError={() => setUnavailable(true)}
        onTimeUpdate={(e) => {
          const frame = Math.floor(e.currentTarget.currentTime * filmFps);
          let next = 0;
          while (next + 1 < chapters.length && frame >= chapters[next + 1][0])
            next++;
          setChapter(next);
        }}
      />
      <div className="ws-reel">
        <div className="ws-select">
          <select
            aria-label={w.tour}
            value={chapter}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (movie.current)
                movie.current.currentTime = tourOffset(chapters[n][0]);
              setChapter(n);
            }}
          >
            {chapters.map(([frame, key], i) => (
              <option value={i} key={frame}>
                0:{String(Math.floor(frame / filmFps)).padStart(2, "0")} 
                {i === chapters.length - 1 ? w.films.end : title(w, key)}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden />
        </div>
        <p>{text}</p>
      </div>
    </div>
  );
}

function Model({
  labels: w,
  initial,
  product,
  chooseProduct,
}: {
  labels: Workshop;
  initial: ViewId;
  product?: ProductId;
  chooseProduct?: (id: ProductId) => void;
}) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [cranes, setCranes] = useState(true);
  const [view, setView] = useState(initial);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SceneController | null>(null);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const abort = new AbortController();
    const fail = () => {
      if (!abort.signal.aborted) setState("error");
    };
    surface.addEventListener("webglcontextlost", fail);
    async function open(target: HTMLCanvasElement) {
      try {
        if (!window.WebGL2RenderingContext) throw Error();
        const [model, data] = await Promise.all([
          import("./workshop-model"),
          fetch(
            product
              ? `/images/workshop/assembly-${product}.json`
              : "/images/workshop/production-floor.json",
            {
              signal: abort.signal,
            },
          ).then((r) => {
            if (!r.ok) throw Error();
            return r.json();
          }),
        ]);
        if (abort.signal.aborted) return;
        scene.current = model.createScene(target, data, product);
        scene.current.focus(initial);
        setState("ready");
      } catch {
        fail();
      }
    }
    open(surface);
    return () => {
      abort.abort();
      surface.removeEventListener("webglcontextlost", fail);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [initial, product]);

  function focus(id: ViewId) {
    if (id === "crane" || id === "floor") {
      setCranes(true);
      scene.current?.overhead(true);
    }
    setView(id);
    scene.current?.focus(id);
  }
  const ready = state === "ready";
  return (
    <div className="ws-model">
      <div className="ws-space">
        <canvas
          ref={canvas}
          tabIndex={ready ? 0 : -1}
          aria-label={
            product ? w.products[product][2] + " " + w.orbitHint : w.orbitHint
          }
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight")
              scene.current?.turn(e.key === "ArrowLeft" ? -1 : 1);
            else if (e.key === "ArrowUp" || e.key === "ArrowDown")
              scene.current?.tilt(e.key === "ArrowUp" ? 1 : -1);
            else if (e.key === "+" || e.key === "=" || e.key === "-")
              scene.current?.zoom(e.key === "-" ? 1.3 : 1 / 1.3);
            else if (e.key === "Home") focus("floor");
            else return;
            e.preventDefault();
          }}
        />
        {ready && (
          <WorkshopCycle controller={scene} labels={w} assembly={!!product} />
        )}
        {!ready && (
          <div className="ws-placeholder" role="status">
            <Image
              src={workshopImage(product || "floor")}
              alt={product ? w.products[product][2] : w.floorAlt}
              fill
              unoptimized
            />
            <p>
              {state === "loading"
                ? w.loading
                : product
                  ? w.unavailable
                  : w.fallback}
              {state === "error" && product && (
                <a
                  className="study-play"
                  href={assemblyFilm + "#t=" + studyOffset(product)}
                >
                  {w.reel} · MP4
                </a>
              )}
            </p>
          </div>
        )}
      </div>
      {(ready || product) && (
        <div className="ws-model-bar">
          {product ? (
            <div className="ws-select">
              <select
                aria-label={w.productLabel}
                value={product}
                onChange={(e) => {
                  const choice = productIds.find((id) => id === e.target.value);
                  if (choice && choice !== product) {
                    setState("loading");
                    chooseProduct?.(choice);
                  }
                }}
              >
                {productIds.map((id) => (
                  <option value={id} key={id}>
                    {w.products[id][0]}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden />
            </div>
          ) : (
            <StationSelect labels={w} view={view} select={focus} />
          )}
          {ready && (
            <>
              <div className="ws-paging">
                <button
                  type="button"
                  className="ws-icon"
                  aria-label={w.turnLeft}
                  title={w.turnLeft}
                  onClick={() => scene.current?.turn(-1)}
                >
                  <RotateCcw aria-hidden />
                </button>
                <button
                  type="button"
                  className="ws-icon"
                  aria-label={w.turnRight}
                  title={w.turnRight}
                  onClick={() => scene.current?.turn(1)}
                >
                  <RotateCw aria-hidden />
                </button>
                <button
                  type="button"
                  className="ws-icon"
                  aria-label={w.out}
                  title={w.out}
                  onClick={() => scene.current?.zoom(1.3)}
                >
                  <Minus aria-hidden />
                </button>
                <button
                  type="button"
                  className="ws-icon"
                  aria-label={w.in}
                  title={w.in}
                  onClick={() => scene.current?.zoom(1 / 1.3)}
                >
                  <Plus aria-hidden />
                </button>
                <button
                  type="button"
                  className="ws-icon"
                  aria-label={w.reset}
                  title={w.reset}
                  onClick={() => focus("floor")}
                >
                  <Scan aria-hidden />
                </button>
              </div>
              {!product && (
                <label>
                  <input
                    type="checkbox"
                    checked={cranes}
                    onChange={(e) => {
                      setCranes(e.target.checked);
                      scene.current?.overhead(e.target.checked);
                    }}
                  />
                  {w.overhead}
                </label>
              )}
              <p>{w.orbitHint}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Still({
  id,
  labels: w,
  step,
}: {
  id: MediaId;
  labels: Workshop;
  step: (n: number) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const grab = useRef<[number, number, number, number] | null>(null);
  useEffect(() => {
    const container = viewport.current;
    if (container) {
      container.scrollLeft =
        (container.scrollWidth - container.clientWidth) / 2;
      container.scrollTop =
        (container.scrollHeight - container.clientHeight) / 2;
    }
  }, [zoom, id]);
  const alt =
    id === "floor"
      ? w.floorAlt
      : isProduct(id)
        ? w.products[id][2]
        : w.stations[id][2];
  return (
    <div className="ws-still">
      <div
        className="ws-viewer"
        ref={viewport}
        role="group"
        aria-labelledby="ws-caption"
        tabIndex={zoom > 1 ? 0 : -1}
        onKeyDown={(e) => {
          if (zoom > 1 && e.key.startsWith("Arrow")) e.stopPropagation();
        }}
        data-zoomed={zoom > 1}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || zoom === 1) return;
          const v = e.currentTarget;
          v.setPointerCapture(e.pointerId);
          grab.current = [e.clientX, e.clientY, v.scrollLeft, v.scrollTop];
        }}
        onPointerMove={(e) => {
          if (!grab.current) return;
          const [x, y, left, top] = grab.current;
          e.currentTarget.scrollLeft = left + x - e.clientX;
          e.currentTarget.scrollTop = top + y - e.clientY;
        }}
        onLostPointerCapture={() => {
          grab.current = null;
        }}
      >
        <div style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}>
          <Image
            src={workshopImage(id)}
            fill
            alt={alt}
            unoptimized
            draggable={false}
            loading="eager"
          />
        </div>
      </div>
      <div className="ws-still-bar">
        <div className="ws-paging">
          <button
            type="button"
            className="ws-icon"
            onClick={() => step(-1)}
            aria-label={w.previous}
          >
            <ArrowLeft aria-hidden />
          </button>
          <button
            type="button"
            className="ws-icon"
            onClick={() => step(1)}
            aria-label={w.next}
          >
            <ArrowRight aria-hidden />
          </button>
        </div>
        <div className="ws-paging">
          <button
            type="button"
            className="ws-icon"
            aria-label={w.out}
            title={w.out}
            disabled={zoom === 1}
            onClick={() => setZoom(zoom - 0.5)}
          >
            <Minus aria-hidden />
          </button>
          <span>{zoom * 100}%</span>
          <button
            type="button"
            className="ws-icon"
            aria-label={w.in}
            title={w.in}
            disabled={zoom === 4}
            onClick={() => setZoom(zoom + 0.5)}
          >
            <Plus aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

export function WorkshopModal({
  tourPage,
  mode,
  sketch,
  updateSketch,
  labels: w,
  view,
  product,
  chooseProduct,
  close,
  step,
}: {
  tourPage?: string;
  mode: DisplayMode;
  sketch?: CellSketch;
  updateSketch: (sketch: CellSketch) => void;
  labels: Workshop;
  view: ViewId;
  product: ProductId;
  chooseProduct: (id: ProductId) => void;
  close: () => void;
  step: (delta: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [chapter, setChapter] = useState(0);
  const [detail, setDetail] = useState<FlowNode>();
  const source = useRef<FlowNode | undefined>(undefined);
  const back = useRef<HTMLButtonElement>(null);
  const inspecting = !!detail;
  useEffect(() => {
    if (inspecting) back.current?.focus();
    else if (source.current) {
      ref.current
        ?.querySelector<HTMLButtonElement>(
          '[data-node="' + source.current + '"]',
        )
        ?.focus();
      source.current = undefined;
    }
  }, [inspecting]);
  const still = mode === "product" || mode === "station";
  const id = mode === "product" || mode === "assembly" ? product : view;
  useEffect(() => {
    const modal = ref.current;
    if (!modal) return;
    const last = document.activeElement;
    modal.showModal();
    return () => {
      modal.close();
      if (last instanceof HTMLElement) last.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="ws-caption"
      className="ws-modal"
      onCancel={(e) => {
        e.preventDefault();
        if (detail && e.cancelable) setDetail(undefined);
        else close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onKeyDown={(e) => {
        // A browser may make consecutive dialog cancel events non-cancelable.
        // A nested model still needs to return to its production route.
        if (detail && e.key === "Escape" && !e.defaultPrevented) {
          e.preventDefault();
          setDetail(undefined);
          return;
        }
        if (!still) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="ws-modal-head">
        {detail && (
          <button
            type="button"
            ref={back}
            className="ws-icon"
            aria-label={w.flow}
            title={w.flow}
            onClick={() => setDetail(undefined)}
          >
            <ArrowLeft aria-hidden />
          </button>
        )}
        <h3 id="ws-caption" aria-live="polite">
          {detail
            ? isProduct(detail)
              ? w.products[detail][0]
              : w.orbit
            : mode === "sketch"
              ? w.sketch.action
              : mode === "flow"
                ? w.flow + " · " + w.products[product][0]
                : mode === "orbit"
                  ? w.orbit
                  : mode === "tour"
                    ? w.title
                    : title(w, id)}
        </h3>
        {mode === "tour" && tourPage && (
          <a
            className="ws-icon film-page-link"
            aria-label={w.films.page}
            title={w.films.page}
            href={tourPage + "?t=" + tourOffset(chapters[chapter][0])}
          >
            <ArrowUpRight aria-hidden />
          </a>
        )}
        <button
          type="button"
          className="ws-icon"
          aria-label={w.close}
          title={w.close}
          onClick={close}
        >
          <X aria-hidden />
        </button>
      </div>
      {detail ? (
        isProduct(detail) ? (
          <Model
            labels={w}
            initial="floor"
            product={detail}
            chooseProduct={setDetail}
          />
        ) : (
          <Model labels={w} initial={detail} />
        )
      ) : mode === "sketch" ? (
        <WorkshopSketch
          labels={w}
          product={product}
          chooseProduct={chooseProduct}
          sketch={sketch}
          update={updateSketch}
        />
      ) : mode === "flow" ? (
        <WorkshopFlow
          labels={w}
          product={product}
          chooseProduct={chooseProduct}
          inspect={(id) => {
            source.current = id;
            setDetail(id);
          }}
        />
      ) : mode === "tour" ? (
        <Tour labels={w} chapter={chapter} setChapter={setChapter} />
      ) : mode === "orbit" ? (
        <Model labels={w} initial={view} />
      ) : mode === "assembly" ? (
        <Model
          labels={w}
          initial="floor"
          product={product}
          chooseProduct={chooseProduct}
        />
      ) : (
        <Still id={id} labels={w} step={step} />
      )}
    </dialog>
  );
}
