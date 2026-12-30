"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { Research } from "@/lib/research";
import { estimateShift, sampleShift } from "@/lib/throughput";
import { CalculationPanel } from "./calculation-panel";

const fields = ["shift", "changes", "setup", "cycle", "yield"] as const;

interface ThroughputCalculatorProps {
  labels: Research["calc"];
  lang: string;
}

export function ThroughputCalculator({
  labels,
  lang,
}: ThroughputCalculatorProps) {
  const [values, setValues] = useState(sampleShift);
  const result = estimateShift(values);
  const format = new Intl.NumberFormat(lang, { maximumFractionDigits: 6 })
    .format;
  return (
    <section
      id="calculator"
      className="shift-tool tonal"
      aria-labelledby="estimate-title"
    >
      <div className="wrap section">
        <div className="shift-heading">
          <h2 id="estimate-title">{labels.title}</h2>
          <p>{labels.intro}</p>
        </div>
        <CalculationPanel
          fields={fields.map((name) => ({
            name,
            label: labels[name],
            value: values[name],
            whole: name === "changes",
            change: (value) =>
              setValues((prev) => ({ ...prev, [name]: value })),
          }))}
          reset={() => setValues(sampleShift)}
          resetLabel={labels.reset}
          invalid={labels.invalid}
          js={labels.js}
          result={
            result && {
              name: "accepted",
              label: labels.result,
              value: format(result.accepted),
              details: [
                {
                  name: "minutes",
                  label: labels.time,
                  value: format(result.minutes),
                },
                {
                  name: "cycles",
                  label: labels.starts,
                  value: format(result.cycles),
                },
                ...(result.gain === null
                  ? []
                  : [
                      {
                        name: "gain",
                        label: labels.gain,
                        value: "+" + format(result.gain),
                      },
                    ]),
              ],
              caution: result.minutes === 0 ? labels.full : undefined,
            }
          }
        />
        <div className="shift-notes">
          <p>{labels.formula}</p>
          <p>{labels.scope}</p>
        </div>
        <div className="shift-download">
          <p>{labels.workbookNote}</p>
          <a
            className="text-action"
            href="/tools/high-mix-shift-planner.xlsx"
            download
          >
            <Download aria-hidden />
            {labels.workbook}
          </a>
        </div>
      </div>
    </section>
  );
}
