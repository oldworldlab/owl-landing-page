// Run with Node 22.18+ using "pnpm test".
import { strict as assert } from "node:assert";
import { legacyRoutes } from "../src/data/legacy.ts";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { checkGeometry, geometryExamples } from "../src/lib/geometry.ts";
import { estimateCell, sampleCell } from "../src/lib/throughput.ts";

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

test("A full cell works in parallel, then indexes once per output part", () => {
  const result = estimateCell(sampleCell);
  assert.equal(result.cycle, 14);
  assert.deepEqual(result.slowest, ["B"]);
  assert.equal(result.cycles, 1800n);
  assert.equal(result.accepted, 1746n);
  assert.deepEqual(result.busy, [8 / 14, 12 / 14, 6 / 14]);
  assert.equal(result.transfer, 2 / 14);
  assert.equal(
    estimateCell({ ...sampleCell, c: "2" }).accepted,
    result.accepted,
  );
  assert.equal(estimateCell({ ...sampleCell, b: "10" }).accepted, 2037n);
  assert.equal(estimateCell({ ...sampleCell, transfer: "0" }).accepted, 2037n);
});

test("Station ties, decimal seconds, whole cycles and yield stay exact", () => {
  const result = estimateCell({
    ...sampleCell,
    shift: "0,3",
    a: ".2",
    b: "0.2",
    c: "0.2",
    transfer: "0.1",
    yield: "95",
  });
  assert.equal(result.cycle, 0.3);
  assert.deepEqual(result.slowest, ["A", "B", "C"]);
  assert.equal(result.cycles, 60n);
  assert.equal(result.accepted, 57n);
  const slow = estimateCell({
    ...sampleCell,
    shift: "1",
    a: "11",
    b: "4",
    c: "11",
    transfer: "1.5",
    yield: "99.99",
  });
  assert.deepEqual(slow.slowest, ["A", "C"]);
  assert.equal(slow.cycles, 4n);
  assert.equal(slow.accepted, 3n);
  assert.equal(estimateCell({ ...sampleCell, shift: "0.1" }).accepted, 0n);
  assert.equal(estimateCell({ ...sampleCell, yield: "0" }).accepted, 0n);
  assert.equal(estimateCell({ ...sampleCell, yield: "100" }).accepted, 1800n);
  assert.equal(
    estimateCell({
      ...sampleCell,
      shift: "999999999",
      a: ".0001",
      b: ".0001",
      c: ".0001",
      transfer: "0",
      yield: "99.9999",
    }).accepted,
    599999399400000n,
  );
});

test("Invalid or missing entries return no estimate", () => {
  for (const field of Object.keys(sampleCell)) {
    for (const bad of [
      "",
      "  ",
      "-1",
      "Infinity",
      "NaN",
      "9e5",
      "1.1.1",
      "1.00001",
      "1234567890",
    ]) {
      assert.equal(estimateCell({ ...sampleCell, [field]: bad }), null);
    }
  }
  for (const field of ["shift", "a", "b", "c"])
    assert.equal(estimateCell({ ...sampleCell, [field]: "0" }), null);
  assert.equal(estimateCell({ ...sampleCell, yield: "100.0001" }), null);
});

test("Cell content separates services and examples and avoids high-mix claims", () => {
  for (const lang of ["en", "de", "es", "fr", "ja", "ru", "zh"]) {
    const root = new URL("../src/messages/", import.meta.url);
    const main = JSON.parse(readFileSync(new URL(lang + ".json", root)));
    const guide = JSON.parse(
      readFileSync(new URL("research/" + lang + ".json", root)),
    );
    assert.equal(guide.cell.area, main.services.items[2].name);
    assert.equal(guide.calc.legend.length, 3);
    assert(guide.cell.study && guide.cell.brief && main.services.cellAction);
    assert(
      guide.automation.example.includes("A") &&
        guide.automation.example.includes("C"),
    );
    for (const key of Object.keys(sampleCell)) assert(guide.calc[key]);
    if (lang === "en") {
      assert.equal(
        guide.automation.title,
        "Automated mixed manufacturing cells",
      );
      assert.match(
        main.hero.description,
        /automated mixed manufacturing cells/,
      );
      assert.match(guide.automation.lead, /high-throughput manufacturing/);
      assert.doesNotMatch(
        JSON.stringify([guide, main]),
        /high-mix|changeover/i,
      );
    }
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
