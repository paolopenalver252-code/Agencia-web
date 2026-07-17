// Deterministic PRNG (not Math.random) — same reasoning as
// components/background/particle-field.tsx: procedural generation must
// stay a pure function of its inputs.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type GrowthCoreNode = {
  position: [number, number, number];
  distanceFromCenter: number; // 0 (center, brightest) .. 1 (edge)
  phase: number; // breathing phase offset
  breatheSpeed: number;
};

export type GrowthCoreEdge = { a: number; b: number };

/**
 * An asymmetric, organic node cluster — never a sphere/planet (explicitly
 * forbidden by the spec). Points are scattered in a jittered ellipsoid
 * with density biased toward the center, then each connects to a handful
 * of its nearest neighbours, producing an irregular infrastructure-like
 * lattice rather than a uniform geometric shape.
 */
export function buildGrowthCoreNetwork(count = 220, seed = 4242) {
  const rand = mulberry32(seed);
  const nodes: GrowthCoreNode[] = [];

  for (let i = 0; i < count; i++) {
    // Bias toward center via sqrt falloff so density is highest in the
    // middle and thins out at the edges — organic, not uniform.
    const r = Math.pow(rand(), 0.6);
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(rand() * 2 - 1);
    const jitterScale = 0.85 + rand() * 0.3;

    const x = r * Math.sin(phi) * Math.cos(theta) * 3.2 * jitterScale;
    const y = r * Math.sin(phi) * Math.sin(theta) * 2.4 * jitterScale;
    const z = r * Math.cos(phi) * 2.8 * jitterScale;

    nodes.push({
      position: [x, y, z],
      distanceFromCenter: Math.min(1, r),
      phase: rand() * Math.PI * 2,
      breatheSpeed: 0.3 + rand() * 0.5,
    });
  }

  // Connect each node to its K nearest neighbours (K itself randomized per
  // node) — an organic lattice, not a fully-connected mesh or a regular
  // grid.
  const edges: GrowthCoreEdge[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < nodes.length; i++) {
    const distances = nodes
      .map((n, j) => ({ j, d: j === i ? Infinity : dist(nodes[i].position, n.position) }))
      .sort((a, b) => a.d - b.d);
    const k = 2 + Math.floor(rand() * 3); // 2-4 neighbours
    for (let n = 0; n < k; n++) {
      const j = distances[n].j;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push({ a: i, b: j });
      }
    }
  }

  return { nodes, edges };
}

function dist(a: [number, number, number], b: [number, number, number]) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/**
 * Edge indices reachable from each node — the graph-walk lookup pulses use
 * to hop across multiple connected edges instead of being confined to one.
 */
export function buildAdjacency(edges: GrowthCoreEdge[], nodeCount: number): number[][] {
  const adjacency: number[][] = Array.from({ length: nodeCount }, () => []);
  edges.forEach((edge, i) => {
    adjacency[edge.a].push(i);
    adjacency[edge.b].push(i);
  });
  return adjacency;
}

/**
 * The network node closest to the CTA's on-screen direction (lower-left of
 * the cluster, in the Growth Core's own local space) — Module 6's fixed
 * destination for "energy traveling toward the CTA," standing in for real
 * DOM↔3D screen projection (which nothing in this codebase does today).
 */
export function findAnchorNode(nodes: GrowthCoreNode[]): number {
  let best = 0;
  let bestScore = Infinity;
  nodes.forEach((n, i) => {
    const score = n.position[0] + n.position[1];
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}
