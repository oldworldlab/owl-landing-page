// Coordinates are percentages of the 16:9 cutaway. Keep these independent of locale.
export const workshopGroups = [
  ["fdm", "sla", "metal"],
  ["cnc", "cut", "heat", "press", "join", "finish"],
  ["injection", "pick", "robots", "output"],
  ["crane", "storage", "loader", "buffer", "vision", "metrology"],
] as const;
export const stationIds = workshopGroups.flat();
export type StationId = (typeof stationIds)[number];
export type ViewId = StationId | "floor";

export const stationPositions: Record<StationId, [number, number]> = {
  fdm: [21.46, 59.94],
  sla: [33.72, 61.49],
  cnc: [32, 29.84],
  metal: [47.72, 30.98],
  heat: [61.63, 34.15],
  press: [74.85, 34.06],
  injection: [69.34, 66.89],
  pick: [47.94, 64.39],
  vision: [49.15, 49.91],
  robots: [34.63, 51.23],
  buffer: [59.61, 59.24],
  metrology: [90.05, 42.46],
  finish: [90.14, 66.04],
  storage: [10.1, 42.43],
  output: [88.1, 54.49],
  cut: [15.3, 25.2],
  join: [86.1, 34.46],
  loader: [55.19, 79.31],
  crane: [24.55, 22.45],
};

export const productIds = ["drive", "sensor", "grip", "arm"] as const;
export type ProductId = (typeof productIds)[number];
export type FlowNode = StationId | ProductId;

// Parallel inputs meet on a common line. A finished product can itself be
// an input to another assembly. The paths are illustrative, with no timings.
type Lane = readonly FlowNode[];
type Route = {
  inputs: readonly [Lane, Lane, Lane];
  line: readonly StationId[];
};
export const productionRoutes = {
  drive: {
    inputs: [["cnc"], ["injection"], ["pick"]],
    line: ["robots", "vision", "output"],
  },
  sensor: {
    inputs: [["sla"], ["cnc"], ["pick"]],
    line: ["robots", "metrology"],
  },
  grip: {
    inputs: [["cut", "press"], ["cnc", "finish"], ["injection"]],
    line: ["robots"],
  },
  arm: {
    inputs: [["metal", "heat", "cnc"], ["drive"], ["grip"]],
    line: ["robots", "metrology"],
  },
} as const satisfies Record<ProductId, Route>;

// The first three lanes are independent. The fourth is the shared line.
// Sketches belong to this page view and never modify the example routes.
export type CellSketch = readonly Lane[];
export const stepsPerLane = 3;

export function exampleSketch(id: ProductId): CellSketch {
  const { inputs, line } = productionRoutes[id];
  return [...inputs, line];
}

export function changeStep(
  sketch: CellSketch,
  lane: number,
  step: number,
  selection: string,
): CellSketch {
  const current = sketch[lane];
  if (!current || step < 0 || step > current.length || step >= stepsPerLane)
    return sketch;
  const choices: FlowNode[] = [...stationIds, ...productIds];
  const node = choices.find((id) => id === selection);
  if (!node && selection !== "") return sketch;
  const next = [...current];
  if (node) next[step] = node;
  else next.splice(step, 1);
  return sketch.map((row, i) => (i === lane ? next : row));
}

export function routeStations(id: ProductId) {
  const route: Route = productionRoutes[id];
  return [...route.inputs.flat(), ...route.line].filter(
    (node): node is StationId => !Object.hasOwn(productionRoutes, node),
  );
}

export function workshopImage(id: ViewId | ProductId) {
  return `/images/workshop/${id}.webp`;
}

export function workshopAnchor(id: ViewId | ProductId) {
  if (id === "floor") return "workshop";
  return (Object.hasOwn(productionRoutes, id) ? "build-" : "station-") + id;
}

export const filmIds = ["workshop-tour", "assembly-studies"] as const;
export type FilmId = (typeof filmIds)[number];
export function filmPath(id: FilmId) {
  return "/films/" + id;
}
export const workshopFilm = "/images/workshop/workshop-tour.mp4";
export const assemblyFilm = "/images/workshop/assembly-studies.mp4";
export const studySeconds = 4;
export const studyDuration = productIds.length * studySeconds;
export function studyOffset(id: ProductId) {
  return productIds.indexOf(id) * studySeconds;
}
export const filmFps = 24;
export const filmFrames = 708;
// Use the first millisecond of the new shot so links never show the previous frame.
export function tourOffset(frame: number) {
  return Math.ceil((frame * 1000) / filmFps) / 1000;
}
// Start frames in the silent walkthrough.
export const chapters = [
  [0, "floor"],
  [60, "crane"],
  [106, "fdm"],
  [141, "sla"],
  [178, "metal"],
  [214, "cnc"],
  [255, "heat"],
  [284, "press"],
  [317, "injection"],
  [358, "pick"],
  [401, "robots"],
  [455, "buffer"],
  [487, "vision"],
  [533, "drive"],
  [605, "output"],
  [642, "floor"],
] as const satisfies readonly (readonly [number, ViewId | "drive"])[];
