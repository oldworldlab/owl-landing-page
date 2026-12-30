"use client";

import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronDown,
  Download,
  Expand,
  LayoutGrid,
  PencilRuler,
  Workflow,
  Play,
  Plus,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Workshop } from "@/lib/workshop";
import {
  type CellSketch,
  type ProductId,
  type StationId,
  type ViewId,
  productIds,
  routeStations,
  stationIds,
  stationPositions,
  workshopAnchor,
  workshopFilm,
  workshopGroups,
  workshopImage,
  filmPath,
  filmFrames,
  filmFps,
} from "@/data/workshop";
import { useGallerySwipe } from "../use-gallery-swipe";
import { AssemblyFilm } from "./assembly-film";
import { StationSelect } from "./station-select";
import { WorkshopModal, type DisplayMode } from "./workshop-modal";

const views: ViewId[] = ["floor", ...stationIds];
const number = (id: ViewId) => String(views.indexOf(id)).padStart(2, "0");

const groupIndex = (id: StationId) =>
  workshopGroups.findIndex((group) => group.some((key) => key === id));

// A single history entry keeps Back useful when stepping through the stations.
function bookmark(id: ViewId | ProductId) {
  const fragment = "#" + workshopAnchor(id);
  if (window.location.hash !== fragment) {
    window.history.replaceState(window.history.state, "", fragment);
  }
}

export function WorkshopExplorer({
  labels: w,
  action,
  handout,
  lang,
}: {
  labels: Workshop;
  action: string;
  handout?: string;
  lang?: string;
}) {
  const [view, setView] = useState<ViewId>("floor");
  const [open, setOpen] = useState(0);
  const [fromBuild, setFromBuild] = useState(false);
  const builds = useRef<HTMLDivElement>(null);
  const [product, setProduct] = useState<ProductId>("drive");
  const [modal, setModal] = useState<DisplayMode>();
  const [sketches, setSketches] = useState<
    Partial<Record<ProductId, CellSketch>>
  >({});
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const mapButton = useRef<HTMLButtonElement>(null);
  const swipe = useGallerySwipe(step);

  const floor = view === "floor";
  const [name, notes] = floor ? [w.floor, w.hint] : w.stations[view];
  const [buildName, buildDesc] = w.products[product];

  useEffect(() => {
    function restore() {
      const key = window.location.hash.slice(1);
      const target = views.find((id) => workshopAnchor(id) === key);
      const build = productIds.find((id) => workshopAnchor(id) === key);
      if (target) {
        setView(target);
        if (target !== "floor") setOpen(groupIndex(target));
        setFromBuild(false);
      }
      if (build) setProduct(build);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);

  function select(id: ViewId) {
    setFromBuild(false);
    setView(id);
    if (id !== "floor") setOpen(groupIndex(id));
    bookmark(id);
  }
  function chooseProduct(id: ProductId) {
    setProduct(id);
    setFromBuild(false);
    bookmark(id);
  }
  function step(delta: number) {
    select(views[(views.indexOf(view) + delta + views.length) % views.length]);
  }
  function locate(id: StationId, jump: boolean) {
    select(id);
    heading.current?.focus({ preventScroll: true });
    if (jump) {
      setFromBuild(true);
      stage.current?.scrollIntoView({ block: "center" });
    }
  }

  return (
    <section id="workshop" className="ws" aria-labelledby="ws-title">
      <div className="wrap">
        <header className="ws-header">
          <div>
            <div className="kicker">{w.eyebrow}</div>
            <h2 id="ws-title">
              {w.title}
              <span className="hot">.</span>
            </h2>
            <p>{w.intro}</p>
          </div>
          <div className="ws-options">
            <a
              className="ws-action ws-play"
              href={
                lang ? "/" + lang + filmPath("workshop-tour") : workshopFilm
              }
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  setModal("tour");
                }
              }}
            >
              <Play size={18} fill="currentColor" aria-hidden />
              {w.tour}
              <span>0:{Math.round(filmFrames / filmFps)}</span>
            </a>
            <button
              type="button"
              className="ws-action ws-js"
              onClick={() => setModal("orbit")}
            >
              <Box size={20} aria-hidden />
              {w.orbit}
            </button>
          </div>
        </header>
        <div className="ws-explore" ref={stage}>
          {stationIds.map((id) => (
            <span
              aria-hidden
              key={id}
              className="ws-target"
              id={workshopAnchor(id)}
            />
          ))}
          <div className="ws-pane">
            <div className="ws-compact ws-js">
              <StationSelect labels={w} view={view} select={select} />
            </div>
            <div className="ws-stage" {...swipe}>
              <Image
                key={view}
                src={workshopImage(view)}
                alt={floor ? w.floorAlt : w.stations[view][2]}
                fill
                sizes="(max-width: 1180px) 90vw, (max-width: 1720px) 67vw, 1200px"
                quality={88}
                loading={floor ? "lazy" : "eager"}
                fetchPriority={floor ? "low" : "auto"}
              />
              {floor && (
                <div className="ws-pins ws-js">
                  {stationIds.map((id) => {
                    const [x, y] = stationPositions[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-label={number(id) + " " + w.stations[id][0]}
                        className="ws-pin"
                        style={{ left: x + "%", top: y + "%" }}
                        data-edge={x > 76 ? "r" : x < 21 ? "l" : undefined}
                        onClick={() => locate(id, false)}
                      >
                        {number(id)}
                        <span aria-hidden>{w.stations[id][0]}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="ws-float ws-js">
                {!floor && (
                  <button
                    type="button"
                    className="ws-icon"
                    aria-label={w.toMap}
                    title={w.toMap}
                    onClick={() => {
                      select("floor");
                      mapButton.current?.focus({ preventScroll: true });
                    }}
                  >
                    <LayoutGrid aria-hidden />
                  </button>
                )}
                {!floor && (
                  <button
                    type="button"
                    className="ws-icon ws-station-model"
                    aria-label={w.orbit + " · " + name}
                    title={w.orbit + " · " + name}
                    onClick={() => setModal("orbit")}
                  >
                    <Box aria-hidden />
                  </button>
                )}
                <button
                  type="button"
                  ref={mapButton}
                  className="ws-icon"
                  aria-label={w.expand}
                  title={w.expand}
                  onClick={() => setModal("station")}
                >
                  <Expand aria-hidden />
                </button>
              </div>
            </div>
            <div className="ws-current">
              <div aria-live="polite" aria-atomic="true">
                <h3 tabIndex={-1} ref={heading}>
                  <span className="ws-index">
                    {number(view)} <span>/ {stationIds.length}</span>
                  </span>
                  {name}
                </h3>
                <p className={floor ? "ws-js" : undefined}>{notes}</p>
                {fromBuild && (
                  <button
                    type="button"
                    className="ws-return"
                    onClick={() => {
                      bookmark(product);
                      builds.current
                        ?.querySelector<HTMLButtonElement>(
                          '.ws-choices [aria-pressed="true"]',
                        )
                        ?.focus({ preventScroll: true });
                      builds.current?.scrollIntoView({ block: "start" });
                    }}
                  >
                    <ArrowDown size={16} aria-hidden /> {w.backToProduct} ·{" "}
                    {buildName}
                  </button>
                )}
              </div>
              <div className="ws-paging ws-js">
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
            </div>
          </div>
          <div className="ws-menu ws-js" role="group" aria-label={w.choose}>
            <button
              type="button"
              aria-pressed={floor}
              className="ws-map"
              onClick={() => select("floor")}
            >
              <LayoutGrid size={17} aria-hidden />
              {w.floor}
            </button>
            {workshopGroups.map((group, i) => (
              <div key={i} className="ws-family">
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={"ws-group-" + i}
                  onClick={() => setOpen(i === open ? -1 : i)}
                >
                  {w.groups[i]}
                  <ChevronDown size={17} aria-hidden />
                </button>
                <div id={"ws-group-" + i} hidden={open !== i}>
                  {group.map((id) => (
                    <button
                      type="button"
                      key={id}
                      aria-pressed={view === id}
                      onClick={() => select(id)}
                    >
                      <span>{number(id)}</span>
                      {w.stations[id][0]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <noscript>
          <style>
            {
              ".ws .ws-js{display:none}.ws .ws-explore,.ws .ws-current{display:block}.ws .ws-build{display:none}"
            }
          </style>
          <p>{w.noJS}</p>
        </noscript>
        <details className="ws-directory">
          <summary>
            {w.detail}
            <Plus size={18} aria-hidden />
          </summary>
          <ul>
            {stationIds.map((id) => (
              <li key={id}>
                <a
                  href={workshopImage(id)}
                  aria-label={
                    w.expand + " · " + number(id) + " " + w.stations[id][0]
                  }
                >
                  <Image
                    src={workshopImage(id)}
                    alt={w.stations[id][2]}
                    width={1760}
                    height={990}
                    loading="lazy"
                    sizes="(max-width: 620px) 87vw, (max-width: 950px) 42vw, 28vw"
                  />
                  <span>
                    {number(id)} {w.stations[id][0]}{" "}
                    <ArrowUpRight size={16} aria-hidden />
                  </span>
                </a>
                <p>{w.stations[id][1]}</p>
              </li>
            ))}
          </ul>
        </details>
        <div id="builds" className="ws-products" ref={builds}>
          {productIds.map((id) => (
            <span
              aria-hidden
              key={id}
              className="ws-target"
              id={workshopAnchor(id)}
            />
          ))}
          <header>
            <div>
              <h2>{w.routes}</h2>
              <div className="ws-resources">
                <AssemblyFilm
                  watch={
                    lang ? "/" + lang + filmPath("assembly-studies") : undefined
                  }
                  labels={w}
                  explore={(id) => {
                    chooseProduct(id);
                    setModal("assembly");
                  }}
                />
                {handout && (
                  <a className="ws-handout" download href={handout}>
                    <Download size={18} aria-hidden />
                    {w.handout}
                    <span>PDF</span>
                  </a>
                )}
              </div>
            </div>
            <p>{w.routesIntro}</p>
          </header>
          <div className="ws-choices ws-js" role="group" aria-label={w.routes}>
            {productIds.map((id) => (
              <button
                type="button"
                key={id}
                aria-pressed={id === product}
                onClick={() => chooseProduct(id)}
              >
                {w.products[id][0]}
              </button>
            ))}
          </div>
          <div className="ws-build">
            <div className="ws-tile">
              <button
                className="ws-product"
                type="button"
                aria-label={w.expand + " · " + buildName}
                onClick={() => setModal("product")}
              >
                {productIds.map((id) => (
                  <Image
                    key={id}
                    src={workshopImage(id)}
                    alt={w.products[id][2]}
                    hidden={product !== id}
                    fill
                    sizes="(max-width: 950px) 90vw, 53vw"
                    quality={88}
                  />
                ))}
                <span className="ws-icon">
                  <Expand aria-hidden />
                </span>
              </button>
              <button
                type="button"
                className="ws-js ws-action ws-assemble"
                onClick={() => setModal("assembly")}
              >
                <Box size={19} aria-hidden /> {w.assembly}
              </button>
            </div>
            <div className="ws-path" aria-live="polite" aria-atomic="true">
              <h3>{buildName}</h3>
              <p>{buildDesc}</p>
              <div className="mono">{w.via}</div>
              <ul>
                {routeStations(product).map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => locate(id, true)}
                      title={w.browse + " · " + w.stations[id][0]}
                    >
                      <span>{number(id)}</span> {w.stations[id][0]}
                      <ArrowUpRight size={14} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="ws-route-links">
                <button
                  className="ws-action ws-js ws-open-flow"
                  type="button"
                  onClick={() => setModal("flow")}
                  aria-haspopup="dialog"
                >
                  <Workflow size={19} aria-hidden />
                  {w.flow}
                </button>
                <button
                  className="ws-action ws-js ws-open-sketch"
                  type="button"
                  onClick={() => setModal("sketch")}
                  aria-haspopup="dialog"
                >
                  <PencilRuler size={18} aria-hidden />
                  {w.sketch.action}
                </button>
                <a href="#brief" className="text-action">
                  {action}
                  <ArrowDown aria-hidden />
                </a>
              </div>
            </div>
          </div>
          <noscript>
            {productIds.map((id) => (
              <div key={id}>
                <a className="text-action" href={workshopImage(id)}>
                  {w.products[id][0]} <ArrowUpRight aria-hidden />
                </a>
                <p>{w.products[id][1]}</p>
              </div>
            ))}
          </noscript>
        </div>
      </div>
      {modal && (
        <WorkshopModal
          tourPage={lang ? "/" + lang + filmPath("workshop-tour") : undefined}
          mode={modal}
          sketch={sketches[product]}
          updateSketch={(next) =>
            setSketches((old) => ({ ...old, [product]: next }))
          }
          labels={w}
          view={view}
          product={product}
          chooseProduct={chooseProduct}
          close={() => setModal(undefined)}
          step={(delta) =>
            modal === "product"
              ? chooseProduct(
                  productIds[
                    (productIds.indexOf(product) + delta + productIds.length) %
                      productIds.length
                  ],
                )
              : step(delta)
          }
        />
      )}
    </section>
  );
}
