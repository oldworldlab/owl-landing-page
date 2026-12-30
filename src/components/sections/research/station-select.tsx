import { ChevronDown } from "lucide-react";
import type { Workshop } from "@/lib/workshop";
import { type ViewId, workshopGroups, stationIds } from "@/data/workshop";
const number = (id: ViewId) =>
  id === "floor" ? "00" : String(stationIds.indexOf(id) + 1).padStart(2, "0");

export function StationSelect({
  labels,
  view,
  select,
}: {
  labels: Workshop;
  view: ViewId;
  select: (id: ViewId) => void;
}) {
  return (
    <div className="ws-select">
      <select
        aria-label={labels.choose}
        value={view}
        onChange={(e) => select(e.target.value as ViewId)}
      >
        <option value="floor">{labels.floor}</option>
        {workshopGroups.map((group, i) => (
          <optgroup key={i} label={labels.groups[i]}>
            {group.map((id) => (
              <option key={id} value={id}>
                {number(id)} {labels.stations[id][0]}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <ChevronDown size={18} aria-hidden />
    </div>
  );
}
