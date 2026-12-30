import type { TopicKey } from "@/data/research";

export type GeometryTopic = Exclude<TopicKey, "automation">;

export const geometryExamples: Record<GeometryTopic, string[]> = {
  nano: ["120", "80", "15"],
  micro: ["9.6", "1920", "3"],
  hybrid: ["12.5", "12", "0.2"],
};

// Fixed-point dimensions keep small differences and the zero boundary exact.
const scale = 10_000;
function dimension(text: string) {
  const normalized = text.trim().replace(",", ".");
  if (!/^(?:\d{1,9}(?:\.\d{0,4})?|\.\d{1,4})$/.test(normalized)) return NaN;
  return Math.round(Number(normalized) * scale);
}

export function checkGeometry(topic: GeometryTopic, inputs: string[]) {
  const [first, second, third] = inputs.map(dimension);
  if (!(first > 0 && second > 0 && third >= 0)) return null;
  switch (topic) {
    case "nano": {
      const gap = second - 2 * third;
      return {
        value: Math.max(0, gap) / scale,
        detail: (first + second) / scale,
        caution: gap <= 0,
      };
    }
    case "micro": {
      if (second % scale || third % scale || !third || third > second)
        return null;
      const pitch = (first * 1000) / second;
      return {
        value: pitch,
        detail: pitch * (third / scale),
        caution: false,
      };
    }
    case "hybrid": {
      const stock = first - second;
      return {
        value: (stock - third) / scale,
        detail: stock / scale,
        caution: stock < third,
      };
    }
  }
}
