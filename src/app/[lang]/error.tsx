"use client";
import { useStatusLabels } from "@/messages/status";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { failure, retry } = useStatusLabels();
  return (
    <div className="wrap page-intro">
      <h1>
        {failure}
        <span className="hot">.</span>
      </h1>
      <div className="actions">
        <button type="button" className="btn btn-orange" onClick={reset}>
          {retry}
        </button>
      </div>
    </div>
  );
}
