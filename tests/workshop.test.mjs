// Run with Node 22.18+ using "pnpm test".
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  chapters,
  tourOffset,
  filmIds,
  filmPath,
  assemblyFilm,
  workshopFilm,
  changeStep,
  exampleSketch,
  stepsPerLane,
  studyDuration,
  studyOffset,
  studySeconds,
  filmFps,
  filmFrames,
  productIds,
  productionRoutes,
  routeStations,
  stationIds,
  stationPositions,
  workshopAnchor,
  workshopGroups,
  workshopImage,
} from "../src/data/workshop.ts";

const imageIds = ["floor", ...stationIds, ...productIds];
const languages = ["en", "de", "es", "fr", "ja", "ru", "zh"];
const read = (path) => readFileSync(new URL("../" + path, import.meta.url));
const parse = (name) =>
  JSON.parse(read("public/images/workshop/" + name + ".json"));

test("Both films have a watch page, progressive MP4 and precise chapter offsets", () => {
  assert.deepEqual(filmIds.map(filmPath), [
    "/films/workshop-tour",
    "/films/assembly-studies",
  ]);
  for (const url of [workshopFilm, assemblyFilm]) {
    const mp4 = read("public" + url);
    assert.equal(mp4.toString("ascii", 4, 8), "ftyp");
    assert(
      mp4.indexOf("moov") > 0 && mp4.indexOf("moov") < mp4.indexOf("mdat"),
    );
  }
  for (const [frame] of chapters) {
    assert.equal(Math.floor(tourOffset(frame) * filmFps), frame);
  }
});

test("Every machine has one map location and a reachable full-size view", () => {
  assert.equal(workshopGroups.length, 4);
  assert.equal(new Set(stationIds).size, 19);
  assert.deepEqual(
    Object.keys(stationPositions).sort(),
    [...stationIds].sort(),
  );
  for (const id of imageIds) {
    const bytes = read("public" + workshopImage(id));
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", id);
  }
  for (const [i, id] of stationIds.entries()) {
    const [x, y] = stationPositions[id];
    assert(x > 0 && y > 0 && x < 100 && y < 100);
    for (const other of stationIds.slice(i + 1)) {
      const [a, b] = stationPositions[other];
      // A 16:9 stage, near the smallest width that shows numbered pins.
      const distance = Math.hypot((x - a) * 7, ((y - b) * 7 * 9) / 16);
      assert(distance > 30, id + " overlaps " + other);
    }
  }
});

test("Each station and build has a distinct language-independent link", () => {
  const anchors = imageIds.map(workshopAnchor);
  assert.equal(new Set(anchors).size, imageIds.length);
  assert.equal(anchors[0], "workshop");
  for (const id of stationIds)
    assert.equal(workshopAnchor(id), "station-" + id);
  for (const id of productIds) assert.equal(workshopAnchor(id), "build-" + id);
});

test("Product routes and tour chapters point to real station and assembly IDs", () => {
  assert.equal(new Set(imageIds).size, imageIds.length);
  assert.equal(productIds.length, 4);
  assert.equal(studyDuration, 16);
  assert.equal(studySeconds, 4);
  assert.deepEqual(productIds.map(studyOffset), [0, 4, 8, 12]);
  for (const id of productIds) {
    const assembled = read("public/images/workshop/complete-" + id + ".webp");
    assert.equal(assembled.toString("ascii", 8, 12), "WEBP");
    assert(!assembled.equals(read("public" + workshopImage(id))));
    const route = routeStations(id);
    const { inputs, line } = productionRoutes[id];
    assert.equal(line[0], "robots");
    assert.equal(inputs.length, 3);
    for (const lane of inputs) {
      assert(lane.length > 0);
      for (const part of lane) {
        assert(
          stationIds.includes(part) ||
            (productIds.indexOf(part) >= 0 &&
              productIds.indexOf(part) < productIds.indexOf(id)),
        );
      }
    }
    assert(route.includes("robots"));
    assert(route.every((key) => stationIds.includes(key)));
    assert.equal(new Set(route).size, route.length);
  }
  assert.equal(chapters[0][0], 0);
  assert.equal(filmFrames / filmFps, 29.5);
  for (const [i, [frame, id]] of chapters.entries()) {
    assert(imageIds.includes(id));
    assert(Number.isInteger(frame) && frame < filmFrames);
    if (i) assert(frame > chapters[i - 1][0]);
  }
});

test("Cell sketches are independent from the examples and cover all 19 stations", () => {
  for (const product of productIds) {
    const origin = exampleSketch(product);
    const snapshot = structuredClone(origin);
    assert.equal(origin.length, 4);
    for (let lane = 0; lane < origin.length; lane++) {
      let sketch = origin;
      for (const node of [...stationIds, ...productIds]) {
        sketch = changeStep(sketch, lane, 0, node);
        assert.equal(sketch[lane][0], node);
      }
      assert.equal(changeStep(sketch, lane, 0, "unknown"), sketch);
      for (let i = 0; i < stepsPerLane; i++) {
        sketch = changeStep(sketch, lane, 0, "");
      }
      assert.deepEqual(sketch[lane], []);
      for (const [i, id] of ["metal", "heat", "cnc"].entries()) {
        sketch = changeStep(sketch, lane, i, id);
      }
      assert.equal(changeStep(sketch, lane, stepsPerLane, "robots"), sketch);
      assert.deepEqual(changeStep(sketch, lane, 1, "")[lane], ["metal", "cnc"]);
    }
    assert.deepEqual(exampleSketch(product), snapshot);
  }
});

test("Every language has a printable workshop guide", () => {
  for (const lang of languages) {
    const bytes = read("public/tools/workshop-" + lang + ".pdf");
    assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
    assert(bytes.length > 100_000 && bytes.length < 2_000_000);
    const w = JSON.parse(read("src/messages/workshop/" + lang + ".json"));
    assert(w.handout.trim().length);
    assert(Object.values(w.sketch).every((value) => value.trim().length));
  }
});

test("All seven languages describe every station, product and accessible control", () => {
  const copy = languages.map((lang) =>
    JSON.parse(read("src/messages/workshop/" + lang + ".json")),
  );
  for (const w of copy) {
    assert.deepEqual(Object.keys(w).sort(), Object.keys(copy[0]).sort());
    for (const [key, value] of Object.entries(w)) {
      if (typeof value === "string") assert(value.trim().length, key);
    }
    assert.equal(w.groups.length, workshopGroups.length);
    for (const id of productIds) {
      assert.equal(w.parts[id].length, productionRoutes[id].inputs.length);
      assert(w.parts[id].every((part) => part.trim().length));
      assert.equal(new Set(w.parts[id]).size, 3);
    }
    for (const [section, ids] of [
      ["stations", stationIds],
      ["products", productIds],
    ]) {
      assert.deepEqual(Object.keys(w[section]).sort(), [...ids].sort());
      for (const id of ids) {
        const [name, description, alt] = w[section][id];
        assert(name && description.length >= 10 && alt.length >= 8, id);
        assert.notEqual(name, alt);
        assert.equal(
          new Set(copy.map((t) => t[section][id][2])).size,
          languages.length,
        );
      }
    }
  }
});

test("Motion tracks only address existing instances in the matching floor model", () => {
  const { batches } = parse("production-floor");
  const { steps, poses, links, cables } = parse("production-cycle");
  assert(steps > 1 && links.length > 0 && poses.length > 0);
  assert(
    poses.every(
      (pose) => pose.length === steps * 10 && pose.every(Number.isFinite),
    ),
  );
  const counts = batches.map(([, , , values]) => {
    assert.equal(values.length % 11, 0);
    return values.length / 11;
  });
  for (const [batch, pose, instances] of links) {
    assert(poses[pose] && counts[batch]);
    assert(
      instances.every(
        (i) => Number.isInteger(i) && i >= 0 && i < counts[batch],
      ),
    );
  }
  for (const [batch, start, length, points] of cables) {
    assert(start >= 0 && length > 0 && start + length <= counts[batch]);
    assert.equal(points.length, steps * (length + 1) * 3);
  }
});

test("Each example can be assembled using its own geometry and movement data", () => {
  for (const id of productIds) {
    const { assembly, batches, colors, profile, shapes } = parse(
      "assembly-" + id,
    );
    assert(assembly.lens > 0 && assembly.steps.length > 1);
    assert.equal(
      new Set(batches.map((batch) => batch[0])).size,
      assembly.steps.length,
    );
    for (const [layer, material, geometry, values] of batches) {
      const step = assembly.steps[layer];
      assert(step && step.length === 4 && step.every(Number.isFinite));
      assert(material >= 0 && material <= 3);
      assert(
        shapes[geometry] ||
          profile[geometry] ||
          /^(hex|box|hoop\d+)$/.test(geometry),
        id + " / " + geometry,
      );
      assert(values.every(Number.isFinite));
      assert.equal(values.length % 11, 0);
      for (let index = 0; index < values.length; index += 11)
        assert(colors[values[index]]);
    }
  }
});
