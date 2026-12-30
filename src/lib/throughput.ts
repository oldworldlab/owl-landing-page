export const sampleShift = {
  shift: "450",
  changes: "4",
  setup: "15",
  cycle: "45",
  yield: "95",
};

type Inputs = typeof sampleShift;

// Scale the entered decimals together so e.g. 0.3 min − 0.1 min
// still admits exactly twelve 1-second cycles before applying yield.
export function estimateShift(input: Inputs) {
  const parts = Object.values(input).map((v) => v.trim().replace(",", "."));
  if (parts.some((v) => !/^(?:\d+\.?\d*|\.\d+)$/.test(v) || v.length > 18)) {
    return null;
  }
  const places = Math.max(...parts.map((v) => v.split(".")[1]?.length ?? 0));
  const scale = BigInt(10) ** BigInt(places);
  const scaled = (value: string) => {
    const [whole, fraction = ""] = value.trim().replace(",", ".").split(".");
    return BigInt(whole + fraction.padEnd(places, "0"));
  };
  const shift = scaled(input.shift);
  const cycle = scaled(input.cycle);
  const changeValue = scaled(input.changes);
  const setup = scaled(input.setup);
  const yieldValue = scaled(input.yield);
  if (
    shift <= 0 ||
    cycle <= 0 ||
    changeValue % scale ||
    yieldValue > BigInt(100) * scale
  )
    return null;
  const changes = changeValue / scale;
  const run = (count: bigint) => {
    const available = shift - count * setup;
    const minutes = available > 0 ? available : BigInt(0);
    const cycles = (minutes * BigInt(60)) / cycle;
    const accepted = (cycles * yieldValue) / (BigInt(100) * scale);
    return { minutes: Number(minutes) / Number(scale), cycles, accepted };
  };
  const result = run(changes);
  const gain =
    changes > 0 ? run(changes - BigInt(1)).accepted - result.accepted : null;
  return { ...result, gain };
}
