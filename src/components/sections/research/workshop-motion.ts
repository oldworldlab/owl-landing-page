import { Matrix4, Quaternion, Vector3, type InstancedMesh } from "three";

type Motion = {
  steps: number;
  poses: number[][];
  links: [batch: number, pose: number, instances: number[]][];
  cables: [batch: number, first: number, segments: number, points: number[]][];
};

// The source scene samples one illustrative transfer. Interpolate the
// transforms in world coordinates, then apply them to the rest poses.
export function attachMotion(meshes: InstancedMesh[], data: Motion) {
  const { steps, poses, links, cables } = data;
  const rest = meshes.map((mesh) => mesh.instanceMatrix.array.slice());
  const transforms = poses.map(() => new Matrix4());
  const updates = new Set(
    [...links, ...cables].map(([batch]) => meshes[batch]),
  );
  const p = new Vector3(),
    q = new Quaternion(),
    s = new Vector3(),
    m = new Matrix4();
  const end = new Quaternion(),
    next = new Vector3(),
    up = new Vector3(0, 0, 1),
    from = new Vector3(),
    to = new Vector3();
  // An object's bounds can leave the original batch while a robot carries it.
  updates.forEach((mesh) => {
    mesh.frustumCulled = false;
  });
  return function seek(progress: number) {
    const frame = Math.max(0, Math.min(progress, 1)) * (steps - 1);
    const base = Math.min(steps - 2, Math.floor(frame)),
      alpha = frame - base;
    const i = base * 10;
    for (let j = 0; j < poses.length; j++) {
      const pose = poses[j];
      p.fromArray(pose, i)
        .lerp(next.fromArray(pose, i + 10), alpha)
        .multiplyScalar(1e-4);
      q.fromArray(pose, i + 3)
        .normalize()
        .slerp(end.fromArray(pose, i + 13).normalize(), alpha);
      s.fromArray(pose, i + 7)
        .lerp(next.fromArray(pose, i + 17), alpha)
        .multiplyScalar(1e-4);
      transforms[j].compose(p, q, s);
    }
    for (const [batch, track, indices] of links) {
      const mesh = meshes[batch];
      for (const index of indices) {
        m.fromArray(rest[batch], index * 16);
        mesh.setMatrixAt(index, m.premultiply(transforms[track]));
      }
    }
    // A cable follows the moving joints. Each segment is a unit cylinder
    // with a variable length and the same gauge as in the rest pose.
    for (const [batch, index, count, coords] of cables) {
      const mesh = meshes[batch];
      const stride = 3 * (count + 1);
      const start = base * stride;
      from
        .fromArray(coords, start)
        .lerp(next.fromArray(coords, start + stride), alpha)
        .multiplyScalar(0.001);
      for (let j = 0; j < count; j++) {
        const k = start + 3 * (j + 1);
        to.fromArray(coords, k)
          .lerp(next.fromArray(coords, k + stride), alpha)
          .multiplyScalar(0.001);
        const delta = next.subVectors(to, from);
        const length = delta.length();
        s.setFromMatrixScale(m.fromArray(rest[batch], (index + j) * 16));
        s.z = length + 0.26 * s.x;
        q.setFromUnitVectors(up, delta.normalize());
        p.lerpVectors(from, to, 0.5);
        mesh.setMatrixAt(index + j, m.compose(p, q, s));
        from.copy(to);
      }
    }
    updates.forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
}
