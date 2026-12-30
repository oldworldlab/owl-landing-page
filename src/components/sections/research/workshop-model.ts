import {
  BoxGeometry,
  DoubleSide,
  LatheGeometry,
  Vector2,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  ACESFilmicToneMapping,
  Scene,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { attachMotion } from "./workshop-motion";
import type { ProductId, ViewId } from "@/data/workshop";

type Triple = [number, number, number];
// Each batch shares a primitive, a shader and a visibility switch. In each row
// the colour index precedes the position, quaternion and scale of one instance.
interface Floor {
  colors: Triple[];
  shapes: Record<string, [number[], number[]]>;
  batches: [number, number, string, number[]][];
  profile?: Record<string, number[] | [number, [number, number][]]>;
  // Exploded parts use one layer per rigid assembly. The first three fields
  // give the translation to its seated position. The fourth is the order.
  assembly?: {
    eye: Triple;
    lens: number;
    steps: [number, number, number, number][];
  };
}

// Eye, target and lens of the corresponding still in the original Blender scene.
const views: Record<ViewId, [Triple, Triple, number]> = {
  floor: [[7.289, -56.797, 32.862], [0, -0.067, 1.419], 69.414],
  fdm: [[-7.25, -8.995, 2.24], [-8.36, -5.63, 1.418], 42],
  sla: [[-5.779, -8.867, 2.122], [-4.438, -5.74, 1.468], 44],
  metal: [[-2.431, 2.842, 2.297], [-2.574, 5.538, 1.834], 22],
  cnc: [[-6.984, 2.944, 2.221], [-6.093, 5.643, 1.813], 26],
  cut: [[-11.592, 3.629, 2.646], [-12.264, 5.948, 1.838], 23.946],
  heat: [[3.098, 2.494, 2.244], [2.577, 5.038, 1.795], 19.5],
  press: [[8.267, 2.414, 2.451], [8.077, 5.387, 1.911], 17.65],
  join: [[11.472, 3.103, 2.226], [12.132, 6.032, 1.968], 27.937],
  finish: [[9.522, -2.964, 2.653], [12.754, -3.147, 1.284], 25.117],
  injection: [[10.643, -13.118, 3.586], [6.902, -6.049, 1.968], 29.8],
  pick: [[-0.129, -8.871, 1.898], [-1.195, -6.131, 1.307], 34],
  robots: [[-3.287, -4.344, 3.682], [-5.632, -0.534, 1.73], 30],
  output: [[10.73, -1.566, 1.799], [12.911, -0.062, 1.355], 41.263],
  crane: [[-2.437, -0.951, 5.292], [-8.695, -2.274, 4.744], 23.63],
  storage: [[-9.547, -1.836, 2.275], [-12.532, 0.971, 1.886], 22.011],
  loader: [[4.574, -10.139, 1.406], [2.881, -7.808, 0.609], 34.101],
  buffer: [[2.427, -4.962, 2.528], [4.007, -1.964, 1.167], 34],
  vision: [[1.154, -3.719, 1.933], [-0.038, -0.511, 1.819], 36.5],
  metrology: [[10.261, 2.673, 1.938], [12.708, 3.311, 1.687], 24.2],
};

function shape(id: string, floor: Floor) {
  if (id.startsWith("turned-")) {
    const [segments, points] = floor.profile?.[id] as [
      number,
      [number, number][],
    ];
    return new LatheGeometry(
      points.map(([x, y]) => new Vector2(x, y)),
      segments,
    ).rotateX(Math.PI / 2);
  }
  if (id.startsWith("block-")) {
    const [x, y, z, radius] = floor.profile?.[id] as number[];
    return new RoundedBoxGeometry(x, y, z, 2, radius);
  }
  if (id.startsWith("hoop"))
    return new TorusGeometry(1, Number(id.slice(4)) / 10000, 10, 64);
  if (id === "box") return new BoxGeometry(1, 1, 1);
  if (id.startsWith("ring"))
    return new TorusGeometry(1, Number(id.slice(4)) / 24, 6, 20);
  if (id.startsWith("shape-")) {
    const [positions, faces] = floor.shapes[id];
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return geo;
  }
  const r = id.startsWith("cone") ? Number(id.slice(4)) / 8 : 1;
  const sides = id === "hex" ? 6 : id === "bar" ? 10 : 24;
  return new CylinderGeometry(r, 1, 1, sides).rotateX(Math.PI / 2);
}

// Film gate at portrait and landscape aspect ratios, then the assembled zoom gain.
const framing: Record<ProductId, [number, number, number]> = {
  arm: [14.1, 20.5, 0.2],
  drive: [18.3, 18.4, 0.39],
  sensor: [17.4, 18.2, 0.45],
  grip: [17.7, 21.1, 0.09],
};

export function createScene(
  canvas: HTMLCanvasElement,
  data: Floor,
  product?: ProductId,
) {
  const assembly = data.assembly;
  const frame = product && framing[product];
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL 2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context, antialias: true });
  renderer.setClearColor(0x0e1217);
  renderer.setPixelRatio(Math.min(1.7, window.devicePixelRatio || 1));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = assembly ? 0.9 : 0.94;
  const scene = new Scene();
  const camera = new PerspectiveCamera(20, 1, 0.03, 205);
  const controls = new OrbitControls(camera, canvas);
  controls.minDistance = assembly ? 0.37 : 0.75;
  controls.maxDistance = assembly ? 12 : 116;
  controls.minPolarAngle = 0.034;
  controls.maxPolarAngle = Math.PI * (assembly ? 0.99 : 0.496);
  controls.zoomToCursor = !assembly;
  controls.enablePan = !assembly;
  controls.screenSpacePanning = false;
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const lightMap = pmrem.fromScene(room, 0.04, 0.1, 100);
  scene.environment = lightMap.texture;
  scene.environmentIntensity = assembly ? 0.5 : 0.43;
  room.dispose();
  pmrem.dispose();

  const sun = new DirectionalLight(0xfff7ec, 2.85);
  sun.position.set(-7, 21, 8);
  sun.castShadow = true;
  const size = canvas.clientWidth > 840 ? 2048 : 1024;
  sun.shadow.mapSize.set(size, size);
  Object.assign(sun.shadow.camera, {
    left: -18,
    right: 18,
    bottom: -17,
    top: 17,
    near: 0.2,
    far: 57,
  });
  if (assembly) {
    Object.assign(sun.shadow.camera, {
      left: -0.95,
      right: 0.95,
      bottom: -0.95,
      top: 0.95,
    });
  }
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = assembly ? 0.001 : 0.013;
  sun.shadow.bias = assembly ? -0.000012 : -0.00009;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const edge = new DirectionalLight(0xcce3ff, 1.37);
  edge.position.set(4, 7, -8);
  scene.add(sun, edge, new HemisphereLight(0xe0eeff, 0xcdbbaf, 0.55));

  const groups = Array.from(
    { length: assembly?.steps.length ?? 3 },
    () => new Group(),
  );
  groups.forEach((node) => {
    node.rotation.x = -Math.PI / 2;
    scene.add(node);
  });
  const materials = [
    new MeshStandardMaterial({ metalness: 0.12, roughness: 0.51 }),
    new MeshStandardMaterial({
      metalness: assembly ? 0.82 : 0.53,
      roughness: assembly ? 0.265 : 0.33,
    }),
    new MeshBasicMaterial({ toneMapped: false }),
    new MeshStandardMaterial({
      roughness: 0.22,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    }),
  ];
  if (assembly) {
    for (const material of materials) material.side = DoubleSide;
    materials[3].opacity = 0.4;
  }
  const palette = data.colors.map((rgb) => new Color().setRGB(...rgb));
  const geometry = new Map<string, BufferGeometry>();
  const pos = new Vector3(),
    q = new Quaternion(),
    scale = new Vector3(),
    matrix = new Matrix4();
  const meshes = data.batches.map(([layer, shader, name, instances]) => {
    const geo = geometry.get(name) ?? shape(name, data);
    geometry.set(name, geo);
    const mesh = new InstancedMesh(
      geo,
      materials[shader],
      instances.length / 11,
    );
    for (let i = 0; i < instances.length; i += 11) {
      pos.fromArray(instances, i + 1);
      q.fromArray(instances, i + 4).normalize();
      scale.fromArray(instances, i + 8);
      mesh.setMatrixAt(i / 11, matrix.compose(pos, q, scale));
      mesh.setColorAt(i / 11, palette[instances[i]]);
    }
    mesh.castShadow = shader < 2 && (!!assembly || layer === 0);
    mesh.receiveShadow = shader < 2;
    groups[layer].add(mesh);
    return mesh;
  });

  // Draw only on interaction or resize. The walls drop away when looking
  // in through the sides or back of the cutaway.
  let pending = 0;
  function paint() {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      if (!assembly) {
        const delta = camera.position.clone().sub(controls.target);
        groups[2].visible = delta.z > Math.abs(delta.x) * 0.56;
      }
      renderer.render(scene, camera);
    });
  }
  let view: ViewId = "floor";
  function sizeCanvas() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const floor = view === "floor";
    const lens = assembly?.lens ?? views[view][2];
    camera.aspect = width / height;
    const windowWidth = frame
      ? MathUtils.lerp(
          frame[0],
          frame[1],
          MathUtils.smoothstep(camera.aspect, 1.08, 1.78),
        )
      : floor
        ? 18.45
        : 24;
    if (assembly)
      camera.setViewOffset(
        width,
        height,
        0,
        Math.min(38, height * 0.068),
        width,
        height,
      );
    const spread = windowWidth / (lens * Math.min(camera.aspect, 1.78));
    camera.fov = Math.min(
      floor ? 81 : 87,
      MathUtils.radToDeg(2 * Math.atan(spread)),
    );
    camera.updateProjectionMatrix();
    paint();
  }
  const observer = new ResizeObserver(sizeCanvas);
  observer.observe(canvas);
  controls.addEventListener("change", paint);

  function orbit(axis: Vector3, theta: number) {
    camera.position
      .sub(controls.target)
      .applyAxisAngle(axis, theta)
      .add(controls.target);
    controls.update();
  }
  return {
    async motion(signal: AbortSignal) {
      if (assembly) {
        // Animate the same parts as in the exploded render, with a slight
        // stagger. Nothing moves until the visitor plays or drags the slider.
        const offsets = assembly.steps.map(([x, y, z, order]) => ({
          delta: new Vector3(x, z, -y),
          delay: order * 0.021,
        }));
        return (progress: number) => {
          offsets.forEach(({ delta, delay }, i) => {
            const t = MathUtils.smoothstep(progress, delay, 0.83 + delay);
            groups[i].position.copy(delta).multiplyScalar(t);
          });
          camera.zoom =
            1 + MathUtils.smoothstep(progress, 0, 1) * (frame?.[2] ?? 0);
          camera.updateProjectionMatrix();
          renderer.shadowMap.needsUpdate = true;
          paint();
        };
      }
      const response = await fetch("/images/workshop/production-cycle.json", {
        signal,
      });
      if (!response.ok) throw Error("Cannot load cycle");
      const data = await response.json();
      if (signal.aborted) throw Error("Closed");
      const update = attachMotion(meshes, data);
      return (progress: number) => {
        update(progress);
        renderer.shadowMap.needsUpdate = true;
        paint();
      };
    },
    focus(id: ViewId) {
      view = id;
      const [x, y, z] = assembly?.eye ?? views[id][0];
      const [tx, ty, tz] = assembly ? [0, 0, 0] : views[id][1];
      controls.target.set(tx, tz, -ty);
      camera.position.set(x, z, -y);
      controls.update();
      sizeCanvas();
    },
    overhead(visible: boolean) {
      if (assembly) return;
      groups[1].visible = visible;
      paint();
    },
    zoom(scale: number) {
      camera.position
        .sub(controls.target)
        .multiplyScalar(scale)
        .add(controls.target);
      controls.update();
    },
    turn(dir: number) {
      orbit(camera.up, (dir * Math.PI) / 12);
    },
    tilt(dir: number) {
      const axis = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      const theta = MathUtils.clamp(
        controls.getPolarAngle() - (dir * Math.PI) / 18,
        controls.minPolarAngle,
        controls.maxPolarAngle,
      );
      orbit(axis, theta - controls.getPolarAngle());
    },
    dispose() {
      observer.disconnect();
      controls.removeEventListener("change", paint);
      controls.dispose();
      cancelAnimationFrame(pending);
      sun.shadow.dispose();
      meshes.forEach((item) => item.dispose());
      geometry.forEach((geo) => geo.dispose());
      materials.forEach((item) => item.dispose());
      lightMap.dispose();
      renderer.dispose();
    },
  };
}
export type SceneController = ReturnType<typeof createScene>;
