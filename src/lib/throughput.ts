export const sampleCell = {
  shift: "420",
  a: "8",
  b: "12",
  c: "6",
  transfer: "2",
  yield: "97",
};

type Inputs = typeof sampleCell;

// Work in ten-thousandths so a cycle that ends exactly at the end of
// the shift is included, even for decimal seconds and fractional yields.
const scale = 10_000;
function read(value: string) {
  const normalized = value.trim().replace(",", ".");
  if (!/^(?:\d{1,9}(?:\.\d{0,4})?|\.\d{1,4})$/.test(normalized)) return NaN;
  return Math.round(Number(normalized) * scale);
}

// A filled, synchronous cell releases one part per index. The three
// stations work on different parts in parallel, then all transfer together.
export function estimateCell(input: Inputs) {
  const minutes = read(input.shift);
  const stations = [input.a, input.b, input.c].map(read);
  const transfer = read(input.transfer);
  const yieldRate = read(input.yield);
  if (
    !minutes ||
    stations.some((value) => !value) ||
    !Number.isFinite(transfer) ||
    !Number.isFinite(yieldRate) ||
    yieldRate > 100 * scale
  )
    return null;
  const longest = Math.max(...stations);
  const cycle = longest + transfer;
  const cycles = BigInt(minutes * 60) / BigInt(cycle);
  const accepted = (cycles * BigInt(yieldRate)) / BigInt(100 * scale);
  const slowest = ["A", "B", "C"].filter((_, i) => stations[i] === longest);
  return {
    cycle: cycle / scale,
    cycles,
    accepted,
    slowest,
    busy: stations.map((duration) => duration / cycle),
    transfer: transfer / cycle,
  };
}
