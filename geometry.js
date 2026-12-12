// Turns the plan into solid cells, visible faces, edge lines and collision.
// Works in the browser and in node (for test.js). Units: drawing pixels for x/y, feet for height.
(function (root) {
  const RADIUS_FT = 0.6;   // half the width of the walking person
  const BODY = [0.6, 5.5]; // anything solid in this height range stops you

  const uniq = a => [...new Set(a)].sort((p, q) => p - q);

  function build(plan) {
    const { H } = plan;
    const solids = [];
    const cuts = plan.openings.map(o => ({ r: o.r, h0: o.h0, h1: o.h1 }));
    for (const r of plan.walls) solids.push({ r, h0: 0, h1: H.ceiling });
    for (const r of plan.rails) {
      solids.push({ r, h0: 0, h1: H.parapet });
      solids.push({ r, h0: H.beam, h1: H.ceiling });
    }
    for (const r of plan.beams) solids.push({ r, h0: H.beam, h1: H.ceiling });

    const all = solids.concat(cuts);
    const marks = all.concat(plan.zones || []);
    const xs = uniq(marks.flatMap(b => [b.r[0], b.r[2]]));
    const ys = uniq(marks.flatMap(b => [b.r[1], b.r[3]]));
    const hs = uniq(all.flatMap(b => [b.h0, b.h1]));
    const nx = xs.length - 1, ny = ys.length - 1, nh = hs.length - 1;
    const grid = new Uint8Array(nx * ny * nh);
    const at = (i, j, k) => i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nh
      ? 0 : grid[(k * ny + j) * nx + i];

    const paint = (boxes, value) => {
      for (const { r, h0, h1 } of boxes)
        for (let k = hs.indexOf(h0); k < hs.indexOf(h1); k++)
          for (let j = ys.indexOf(r[1]); j < ys.indexOf(r[3]); j++)
            for (let i = xs.indexOf(r[0]); i < xs.indexOf(r[2]); i++)
              grid[(k * ny + j) * nx + i] = value;
    };
    paint(solids, 1);
    paint(cuts, 0);

    // Collision rectangles.
    const blockers = [];
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        for (let k = 0; k < nh; k++)
          if (at(i, j, k) && hs[k] < BODY[1] && hs[k + 1] > BODY[0]) {
            blockers.push([xs[i], ys[j], xs[i + 1], ys[j + 1]]);
            break;
          }
    const wallRects = blockers.concat(plan.rails);
    blockers.push(...plan.rails, ...plan.counters.map(c => c.r), ...plan.closedDoors, plan.stair, ...(plan.furniture || []));

    const radius = RADIUS_FT * plan.PX_PER_FT;
    function blocked(x, y) {
      for (const [x0, y0, x1, y1] of blockers) {
        const dx = x - Math.max(x0, Math.min(x, x1));
        const dy = y - Math.max(y0, Math.min(y, y1));
        if (dx * dx + dy * dy < radius * radius) return true;
      }
      return false;
    }

    // Visible faces and outline edges, optionally sliced off at maxH (for the top view).
    function mesh(maxH = Infinity, classify = () => 'wall') {
      const hh = hs.map(h => Math.min(h, maxH));
      const solid = (i, j, k) => at(i, j, k) && hh[k + 1] > hh[k] ? 1 : 0;
      const coords = [xs, hh, ys]; // three.js axes: X, Y (up), Z
      const s = 1 / plan.PX_PER_FT;
      const scale = [s, 1, s];
      const get = c => solid(c[0], c[2], c[1]);
      const n = [nx, nh, ny];
      const faces = {}, edges = [];
      const point = idx => idx.map((v, a) => coords[a][v] * scale[a]);

      for (let a = 0; a < 3; a++) {
        const b = (a + 1) % 3, c = (a + 2) % 3;
        // faces whose normal is along axis a
        for (let i = 0; i <= n[a]; i++)
          for (let j = 0; j < n[b]; j++)
            for (let k = 0; k < n[c]; k++) {
              const lo = [], hi = [];
              lo[a] = i - 1; hi[a] = i; lo[b] = hi[b] = j; lo[c] = hi[c] = k;
              const front = get(lo), back = get(hi);
              if (front === back) continue;
              const corner = (dj, dk) => {
                const v = []; v[a] = i; v[b] = j + dj; v[c] = k + dk; return point(v);
              };
              const q = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
              if (back) q.reverse();
              const normal = [0, 0, 0];
              normal[a] = back ? -1 : 1;
              const centre = q[0].map((v, n2) => (v + q[2][n2]) / 2);
              // [drawing x, height in ft, drawing y] of the face centre
              const key = classify([centre[0] / s, centre[1], centre[2] / s], normal);
              (faces[key] || (faces[key] = [])).push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
            }
        // edges running along axis a: draw only where the surface turns a corner
        for (let j = 0; j <= n[b]; j++)
          for (let k = 0; k <= n[c]; k++)
            for (let i = 0; i < n[a]; i++) {
              const cell = (dj, dk) => {
                const v = []; v[a] = i; v[b] = j + dj; v[c] = k + dk; return get(v);
              };
              const p = cell(-1, -1), q = cell(0, -1), r = cell(0, 0), t = cell(-1, 0);
              const count = p + q + r + t;
              if (count === 1 || count === 3 || (count === 2 && p === r)) {
                const v0 = []; v0[a] = i; v0[b] = j; v0[c] = k;
                const v1 = v0.slice(); v1[a] = i + 1;
                edges.push(...point(v0), ...point(v1));
              }
            }
      }
      return { faces, edges };
    }

    return { blocked, mesh, wallRects };
  }

  const Geometry = { build };
  if (typeof module !== 'undefined') module.exports = Geometry;
  else root.Geometry = Geometry;
})(this);
