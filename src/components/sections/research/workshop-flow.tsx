"use client";

import Image from "next/image";
import { Box, ChevronDown, Play, Pause } from "lucide-react";
import { useState } from "react";
import type { Workshop } from "@/lib/workshop";
import {
  productionRoutes,
  productIds,
  stationIds,
  workshopImage,
  type ProductId,
  type FlowNode,
} from "@/data/workshop";

function isBuild(id: FlowNode): id is ProductId {
  return Object.hasOwn(productionRoutes, id);
}

// The three streams converge above the robot. On phones the common
// line stacks vertically, so its first node sits in the center.
function Merge({ count }: { count: number }) {
  return (
    <>
      {[300 / count, 300].map((x, i) => (
        <svg
          key={i}
          className={"ws-merge " + (i ? "ws-narrow" : "ws-wide")}
          aria-hidden
          viewBox="0 0 600 80"
          preserveAspectRatio="none"
          fill="none"
        >
          {[100, 300, 500].map((start) => {
            const d =
              start === x
                ? "M" + x + " 0 V80"
                : `M${start} 0 V14 Q${start} 38 ${start + Math.sign(x - start) * 17} 38 H${x - Math.sign(x - start) * 17} Q${x} 38 ${x} 65 V80`;
            return (
              <g key={start}>
                <path d={d} />
                <path className="ws-pulse" pathLength="100" d={d} />
              </g>
            );
          })}
        </svg>
      ))}
    </>
  );
}

export function WorkshopFlow({
  labels: w,
  product,
  chooseProduct,
  inspect,
}: {
  labels: Workshop;
  product: ProductId;
  chooseProduct: (id: ProductId) => void;
  inspect: (node: FlowNode) => void;
}) {
  const [running, setRunning] = useState(false);
  const { inputs, line } = productionRoutes[product];

  function node(id: FlowNode) {
    const build = isBuild(id);
    const label = build ? w.products[id][0] : w.stations[id][0];
    const index = build
      ? null
      : String(stationIds.indexOf(id) + 1).padStart(2, "0");
    return (
      <button
        type="button"
        key={id}
        data-node={id}
        onClick={() => inspect(id)}
        title={build ? w.assembly : w.orbit}
        className={"ws-node" + (id === product ? " ws-result" : "")}
      >
        <span>
          <Image
            src={
              build ? `/images/workshop/complete-${id}.webp` : workshopImage(id)
            }
            alt=""
            width={432}
            height={243}
            loading="eager"
            sizes="(max-width: 700px) 30vw, (max-width: 1370px) 27vw, 410px"
          />
          {index && <small>{index}</small>}
          <Box aria-hidden size={16} />
        </span>
        {label}
      </button>
    );
  }
  return (
    <div className="ws-flow" data-play={running}>
      <div className="ws-flow-bar">
        <div className="ws-select">
          <select
            aria-label={w.productLabel}
            value={product}
            onChange={(e) => {
              const choice = productIds.find((id) => id === e.target.value);
              if (choice) chooseProduct(choice);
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
          type="button"
          className="ws-action"
          onClick={() => setRunning(!running)}
        >
          {running ? (
            <Pause fill="currentColor" aria-hidden size={15} />
          ) : (
            <Play fill="currentColor" aria-hidden size={15} />
          )}
          {running ? w.pause : w.cycle}
        </button>
        <p>{w.flowHint}</p>
      </div>
      <div className="ws-chart" key={product}>
        <div className="ws-inputs">
          {inputs.map((lane, i) => (
            <section key={i}>
              <h4>
                <span>{String.fromCharCode(65 + i)}</span>
                {w.parts[product][i]}
              </h4>
              <div className="ws-linkage">{lane.map(node)}</div>
            </section>
          ))}
        </div>
        <Merge count={line.length + 1} />
        <div className="ws-line ws-linkage">
          {line.map(node)}
          {node(product)}
        </div>
      </div>
    </div>
  );
}
