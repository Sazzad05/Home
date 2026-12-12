/* global THREE */
// The stair: one flight up from the lobby to a half landing, one flight down.
(function () {
  function build(scene, plan, material, lineMaterial) {
    const S = 1 / plan.PX_PER_FT;
    const group = new THREE.Group();
    const box = ([x0, y0, x1, y1], h0, h1) => {
      const g = new THREE.BoxGeometry((x1 - x0) * S, h1 - h0, (y1 - y0) * S);
      const mesh = new THREE.Mesh(g, material);
      mesh.position.set((x0 + x1) / 2 * S, (h0 + h1) / 2, (y0 + y1) / 2 * S);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lineMaterial));
      mesh.receiveShadow = true;
      group.add(mesh);
    };
    const [x0, y0, x1, y1] = plan.stair;
    const landing = 347, steps = 11, tread = (x1 - landing) / steps, half = 5;
    for (let i = 0; i < steps; i++) {
      const a = x1 - (i + 1) * tread, b = x1 - i * tread, rise = (i + 1) * half / steps;
      box([a, y0, b, -132], -half, rise);       // up
      box([a, -100, b, y1], -half, -rise);      // down
      box([a, -129, a + 3, -123], rise, rise + 3); // handrail posts
      box([a, -111, a + 3, -105], -rise, -rise + 3);
    }
    for (const dir of [1, -1]) { // one sloping handrail per flight
      const run = (x1 - landing) * S, climb = half * dir;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(run, climb), 0.14, 0.2), material);
      rail.position.set((x1 + landing) / 2 * S, climb / 2 + 3.1 + dir * half / steps / 2, (dir > 0 ? -126 : -108) * S);
      rail.rotation.z = -Math.atan2(climb, run);
      rail.add(new THREE.LineSegments(new THREE.EdgesGeometry(rail.geometry), lineMaterial));
      group.add(rail);
    }
    box([x0, y0, landing, y1], half - 0.4, half);   // upper half landing
    box([x0, y0, landing, y1], -half - 0.4, -half); // lower half landing
    // sides of the well below the floor
    box([x0, y1 - 3, x1, y1], -half, -0.02);
    box([x0, y0, x0 + 3, y1], -half, -0.02);
    box([x0, y0, landing, y0 + 3], -half, -0.02);
    box([x1, -100, x1 + 3, y1], -half, -0.02);
    scene.add(group);
  }
  window.Stairs = { build };
})();
