// Run with Node 22.18+ using "pnpm test".
import { strict as assert } from "node:assert";
import { legacyRoutes } from "../src/data/legacy.ts";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { checkGeometry, geometryExamples } from "../src/lib/geometry.ts";
import { estimateShift, sampleShift } from "../src/lib/throughput.ts";

test("Legacy paths have direct local targets with a matching article or page", () => {
  assert.equal(legacyRoutes.get("/about-us"), "/about");
  assert.equal(legacyRoutes.get("/pages/contact"), "/contact");
  assert.equal(legacyRoutes.get("/news"), "/blog");
  assert.equal(
    legacyRoutes.get("/product/owl-nano"),
    "/blog/2026/12/precision-3d-printing-owl-nano-mc",
  );
  for (const [from, to] of legacyRoutes) {
    assert(from.startsWith("/"));
    assert(!legacyRoutes.has(to));
    if (["/about", "/contact", "/blog"].includes(to)) continue;
    const [, section, year, month, slug] = to.split("/");
    assert.equal(section, "blog");
    for (const lang of ["en", "de", "es", "fr", "ja", "ru", "zh"]) {
      const md = readFileSync(
        new URL(
          "../src/content/blog/" + lang + "/" + slug + ".md",
          import.meta.url,
        ),
        "utf8",
      );
      assert(md.includes('date: "' + year + "-" + month + "-"));
    }
  }
});

test("Line growth consumes the gap on both edges and preserves pitch", () => {
  assert.deepEqual(checkGeometry("nano", geometryExamples.nano), {
    value: 50,
    detail: 200,
    caution: false,
  });
  assert.deepEqual(checkGeometry("nano", ["0,2", "0.3", "0.15"]), {
    value: 0,
    detail: 0.5,
    caution: true,
  });
  assert.equal(checkGeometry("nano", ["30", "10", "9"]).value, 0);
  assert.equal(checkGeometry("nano", ["30", "10", "0"]).value, 10);
});

test("Projected sampling uses the same field and number of active columns", () => {
  assert.deepEqual(checkGeometry("micro", geometryExamples.micro), {
    value: 5,
    detail: 15,
    caution: false,
  });
  assert.deepEqual(checkGeometry("micro", ["1,5", "150", "150"]), {
    value: 10,
    detail: 1500,
    caution: false,
  });
  for (const invalid of [
    ["1", "10", "11"],
    ["1", "0", "1"],
    ["1", "3.2", "1"],
    ["1", "3", "1.1"],
    ["1", "3", "0"],
  ])
    assert.equal(checkGeometry("micro", invalid), null);
});

test("Machining margin can be negative, zero or positive", () => {
  assert.deepEqual(checkGeometry("hybrid", geometryExamples.hybrid), {
    value: 0.3,
    detail: 0.5,
    caution: false,
  });
  assert.deepEqual(checkGeometry("hybrid", ["12.1", "12", "0.1"]), {
    value: 0,
    detail: 0.1,
    caution: false,
  });
  assert.deepEqual(checkGeometry("hybrid", ["11.8", "12", "0.1"]), {
    value: -0.3,
    detail: -0.2,
    caution: true,
  });
});

test("Invalid or missing dimensions never yield a plausible result", () => {
  for (const topic of Object.keys(geometryExamples)) {
    for (const bad of [
      "",
      " ",
      "-12",
      "0",
      "0.00001",
      "1/2",
      "1e4",
      "Infinity",
      "NaN",
      "1,2.3",
    ])
      assert.equal(checkGeometry(topic, [bad, "2", "1"]), null);
  }
});

test("Changeovers consume time once, then only complete cycles count", () => {
  assert.deepEqual(estimateShift(sampleShift), {
    minutes: 390,
    cycles: 520n,
    accepted: 494n,
    gain: 19n,
  });
  assert.deepEqual(
    estimateShift({
      ...sampleShift,
      shift: "0.3",
      changes: "1",
      setup: "0,1",
      cycle: "1",
      yield: "100",
    }),
    { minutes: 0.2, cycles: 12n, accepted: 12n, gain: 6n },
  );
  assert.deepEqual(
    estimateShift({
      ...sampleShift,
      shift: "1",
      changes: "0",
      cycle: "7",
      yield: "93.75",
    }),
    { minutes: 1, cycles: 8n, accepted: 7n, gain: null },
  );
  assert.equal(estimateShift({ ...sampleShift, yield: "0" }).accepted, 0n);
  assert.equal(estimateShift({ ...sampleShift, changes: "30" }).minutes, 0);
  assert.equal(estimateShift({ ...sampleShift, changes: "31" }).gain, 0n);
});

test("Invalid shifts, cycles, counts, setup or yield return no estimate", () => {
  for (const [name, bad] of Object.entries({
    shift: ["", "0", "-1"],
    changes: ["1.1", "-3"],
    cycle: ["0", "", "NaN", "1e-3"],
    setup: ["-0.5"],
    yield: ["101", "-0.2", ""],
  })) {
    for (const value of bad)
      assert.equal(estimateShift({ ...sampleShift, [name]: value }), null);
  }
});

test("All seven research dictionaries have matching fields and prompt counts", () => {
  function shape(value) {
    if (Array.isArray(value)) return value.map(shape);
    if (value && typeof value === "object")
      return Object.fromEntries(
        Object.entries(value).map(([key, v]) => [key, shape(v)]),
      );
    return typeof value;
  }
  const read = (lang) =>
    JSON.parse(
      readFileSync(
        new URL("../src/messages/research/" + lang + ".json", import.meta.url),
        "utf8",
      ),
    );
  const english = read("en");
  for (const lang of ["en", "de", "es", "fr", "ja", "ru", "zh"]) {
    const words = read(lang);
    assert.deepEqual(shape(words), shape(english));
    for (const key of ["nano", "micro", "automation", "hybrid"]) {
      assert.equal(words[key].prompts.length, 3);
      assert.equal(words[key].steps.length, 3);
      assert(words[key].lead && words[key].description && words[key].record);
      if (lang !== "en") assert.notEqual(words[key].lead, english[key].lead);
    }
  }
});
