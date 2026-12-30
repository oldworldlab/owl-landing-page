"use client";

import { useState } from "react";
import type { Research } from "@/lib/research";
import {
  checkGeometry,
  geometryExamples,
  type GeometryTopic,
} from "@/lib/geometry";
import { CalculationPanel } from "./calculation-panel";

interface GeometryCalculatorProps {
  lang: string;
  topic: GeometryTopic;
  labels: Research["geometry"][GeometryTopic];
  intro: string;
  reset: string;
  js: string;
}

export function GeometryCalculator({
  lang,
  topic,
  labels,
  intro,
  reset,
  js,
}: GeometryCalculatorProps) {
  const [inputs, setInputs] = useState(geometryExamples[topic]);
  const result = checkGeometry(topic, inputs);
  const format = new Intl.NumberFormat(
    lang,
    topic === "micro"
      ? { maximumSignificantDigits: 7 }
      : { maximumFractionDigits: 4 },
  ).format;
  return (
    <section
      id="calculator"
      className="shift-tool tonal"
      aria-labelledby="estimate-title"
    >
      <div className="wrap section">
        <div className="shift-heading">
          <h2 id="estimate-title">{labels.title}</h2>
          <p>{intro}</p>
        </div>
        <CalculationPanel
          fields={labels.fields.map((label, i) => ({
            name: "dimension-" + i,
            label,
            value: inputs[i],
            whole: topic === "micro" && i > 0,
            change: (value) =>
              setInputs((prev) =>
                prev.map((old, j) => (i === j ? value : old)),
              ),
          }))}
          reset={() => setInputs(geometryExamples[topic])}
          resetLabel={reset}
          invalid={labels.invalid}
          js={js}
          result={
            result && {
              name: topic,
              label: labels.result,
              value: format(result.value),
              details: [
                {
                  name: "detail",
                  label: labels.detail,
                  value: format(result.detail),
                },
              ],
              caution: result.caution ? labels.caution : undefined,
            }
          }
        />
        <div className="shift-notes">
          <p>{labels.formula}</p>
          <p>{labels.scope}</p>
        </div>
      </div>
    </section>
  );
}
