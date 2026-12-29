import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hashNoise } from "./islandMath";
import { SCENE_COLORS } from "./palette";

type Point = [number, number, number];

type Placement = {
  at?: Point;
  turn?: Point;
  scale?: number | Point;
};

const box = (width: number, height: number, depth: number) =>
  new BoxGeometry(width, height, depth);
const ball = (radius: number, detail = 0) =>
  new IcosahedronGeometry(radius, detail);
const rod = (radius: number, height: number, sides = 6) =>
  new CylinderGeometry(radius, radius, height, sides);
const cone = (radius: number, height: number, sides = 6) =>
  new ConeGeometry(radius, height, sides);

/**
 * Collects coloured primitives and merges them into one geometry: the whole set is one draw call.
 * Colours go in the vertices, so one material serves them all.
 */
const createModel = () => {
  const parts: BufferGeometry[] = [];
  const add = (
    source: BufferGeometry,
    color: string,
    { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }: Placement = {},
  ) => {
    const part = source.index ? source.toNonIndexed() : source;
    part.deleteAttribute("uv");
    const size: Point =
      typeof scale === "number" ? [scale, scale, scale] : scale;
    part.applyMatrix4(
      new Matrix4().compose(
        new Vector3(...at),
        new Quaternion().setFromEuler(new Euler(...turn)),
        new Vector3(...size),
      ),
    );
    const { r, g, b } = new Color(color);
    const count = part.attributes.position.count;
    part.setAttribute(
      "color",
      new Float32BufferAttribute(
        Array.from({ length: count }, () => [r, g, b]).flat(),
        3,
      ),
    );
    parts.push(part);
  };
  const build = () => {
    const merged = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    // Unshared vertices: recomputing the normals is what gives the flat facets.
    merged.computeVertexNormals();
    return merged;
  };
  return { add, build };
};

type Model = ReturnType<typeof createModel>;

/** Even noise in [0, 1] for scattering, the same on every visit. */
const scatter = (index: number, salt: number) =>
  (hashNoise(index, salt, 1.7, 4) + 1) / 2;

const addLantern = (solid: Model, glow: Model, at: Point) => {
  solid.add(rod(0.018, 0.5), SCENE_COLORS.trunk, {
    at: [at[0], at[1] + 0.25, at[2]],
  });
  solid.add(cone(0.075, 0.06, 4), SCENE_COLORS.plate, {
    at: [at[0], at[1] + 0.6, at[2]],
  });
  glow.add(box(0.075, 0.09, 0.075), SCENE_COLORS.window, {
    at: [at[0], at[1] + 0.525, at[2]],
  });
};

/** What stands on the island beyond the hobbies: a cabin, a footbridge, a dock, lanterns, flowers. */
export const buildHomestead = () => {
  const solid = createModel();
  const glow = createModel();
  const cabin: Point = [0.85, 0, 0.35];
  solid.add(box(0.86, 0.5, 0.62), "#b07a48", {
    at: [cabin[0], 0.25, cabin[2]],
  });
  for (const row of [0.12, 0.26, 0.4]) {
    solid.add(box(0.9, 0.025, 0.66), "#8a5a34", {
      at: [cabin[0], row, cabin[2]],
    });
  }
  // Two slabs meeting at the ridge, over a gable that closes the gap.
  for (const side of [-1, 1]) {
    solid.add(box(1.02, 0.05, 0.5), "#8f3f2a", {
      at: [cabin[0], 0.64, cabin[2] + side * 0.18],
      turn: [side * 0.72, 0, 0],
    });
  }
  solid.add(new CylinderGeometry(0.3, 0.3, 0.84, 3), "#b07a48", {
    at: [cabin[0], 0.6, cabin[2]],
    turn: [Math.PI / 2, 0, Math.PI / 2],
    scale: [1, 1, 0.8],
  });
  solid.add(box(0.13, 0.42, 0.13), SCENE_COLORS.rock, {
    at: [cabin[0] + 0.24, 0.84, cabin[2] - 0.1],
  });
  solid.add(box(0.17, 0.32, 0.03), "#5a3320", {
    at: [cabin[0] - 0.2, 0.16, cabin[2] + 0.32],
  });
  glow.add(box(0.2, 0.17, 0.03), SCENE_COLORS.window, {
    at: [cabin[0] + 0.17, 0.3, cabin[2] + 0.32],
  });
  glow.add(box(0.03, 0.17, 0.2), SCENE_COLORS.window, {
    at: [cabin[0] - 0.44, 0.3, cabin[2]],
  });
  // The footbridge over the stream.
  for (let i = 0; i < 7; i++) {
    const share = i / 6 - 0.5;
    solid.add(box(0.1, 0.03, 0.34), "#c08a52", {
      at: [0.22 + share * 0.66, 0.1 - share * share * 0.28 + 0.05, 1.45],
      turn: [0, 0, -share * 0.5],
    });
  }
  // The dock, over the edge.
  for (let i = 0; i < 8; i++) {
    solid.add(box(0.12, 0.035, 0.42), i % 2 ? "#c08a52" : "#b07a48", {
      at: [2.95 + i * 0.13, 0.04, -0.55 - i * 0.03],
    });
  }
  for (const [x, z] of [
    [3.8, -0.98],
    [3.8, -0.5],
    [3.2, -0.38],
  ]) {
    solid.add(rod(0.03, 0.5), SCENE_COLORS.trunk, { at: [x, -0.05, z] });
  }
  for (let i = 0; i < 90; i++) {
    const angle = scatter(i, 21) * Math.PI * 2;
    const reach = 3.05 * Math.sqrt(scatter(i, 22));
    const isFlower = i % 6 === 0;
    const at: Point = [Math.cos(angle) * reach, 0.05, Math.sin(angle) * reach];
    solid.add(cone(0.03, 0.13, 3), i % 2 ? "#93a544" : "#a5b34c", {
      at,
      turn: [0, angle, 0.18],
    });
    if (isFlower) {
      solid.add(ball(0.032), i % 12 === 0 ? "#fff1dc" : "#ffc83d", {
        at: [at[0], 0.13, at[2]],
      });
    }
  }
  addLantern(solid, glow, [0.28, 0, 0.75]);
  addLantern(solid, glow, [2.85, 0, -0.25]);
  addLantern(solid, glow, [-0.35, 0, 1.75]);
  return { solid: solid.build(), glow: glow.build() };
};
