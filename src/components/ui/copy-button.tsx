"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";

export function CopyButton({
  text,
  nav,
}: {
  text: string;
  nav: Dictionary["nav"];
}) {
  const [status, setStatus] = useState<"idle" | "done" | "manual">("idle");
  const manual = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (status === "manual") manual.current?.select();
    if (status !== "done") return;
    const timer = setTimeout(() => setStatus("idle"), 2200);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <div className="copy">
      <button
        type="button"
        className="text-action"
        aria-live="polite"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setStatus("done");
          } catch {
            setStatus("manual");
          }
        }}
      >
        {status === "done" ? (
          <>
            <Check />
            {nav.copied}
          </>
        ) : (
          <>
            <Copy />
            {nav.copy}
          </>
        )}
      </button>
      {status === "manual" && (
        <label>
          {nav.copyFail}
          <input
            ref={manual}
            readOnly
            value={text}
            onFocus={(event) => event.target.select()}
          />
        </label>
      )}
    </div>
  );
}
