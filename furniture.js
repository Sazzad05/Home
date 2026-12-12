/* global THREE, MATS */
// One builder per furniture type. Each draws inside a w (wide) x d (deep) footprint,
// centred on 0,0, with its back at -d/2 and its front at +d/2. Units are feet.
(function () {
  const M = MATS, col = M.colour;
  const CEIL = window.PLAN.H.ceiling; // cabinets run right up to it

  // A box with rounded corners, for anything soft or smooth.
  function roundBox(w, h, d, r) {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6), p = g.attributes.position;
    const half = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), inner = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // move the grid lines so that the curve gets the vertices it needs
      v.fromArray(v.toArray().map((c, a) => {
        const step = Math.round((c / half[a] + 1) * 3); // 0..6
        const flat = half[a] - r;
        return [-half[a], -flat - r * 0.7, -flat, 0, flat, flat + r * 0.7, half[a]][step];
      }));
      inner.fromArray(v.toArray().map((c, a) => Math.max(r - half[a], Math.min(half[a] - r, c))));
      v.sub(inner).setLength(r).add(inner);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }

  function kit(group) {
    const put = (geometry, material, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(geometry, material);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      group.add(m);
      return m;
    };
    return {
      put,
      // x, z are the centre; y is the bottom
      box: (x, y, z, w, h, d, m, r = 0) =>
        put(r ? roundBox(w, h, d, r) : new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z),
      cyl: (x, y, z, r, h, m, rTop = r) => put(new THREE.CylinderGeometry(rTop, r, h, 28), m, x, y + h / 2, z),
      ball: (x, y, z, r, m, sx = 1, sy = 1, sz = 1) => {
        const b = put(new THREE.SphereGeometry(r, 16, 12), m, x, y, z);
        b.scale.set(sx, sy, sz);
        return b;
      },
    };
  }

  const legs = (k, w, d, h, m, inset = 0.18, r = 0.07) => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(x * (w / 2 - inset), 0, z * (d / 2 - inset), r * 0.75, h, m, r);
  };

  function seat(k, w, d, o, seats) {
    const fabric = col(o.color), cushion = col(o.cushion || '#e2d6bd');
    const arm = 0.45;
    legs(k, w, d, 0.35, M.teak);
    k.box(0, 0.35, 0, w, 0.6, d, fabric, 0.12);
    k.box(0, 0.6, -d / 2 + 0.28, w, 2.1, 0.55, fabric, 0.22);
    for (const s of [-1, 1]) k.box(s * (w / 2 - arm / 2), 0.6, 0.05, arm, 1.35, d - 0.1, fabric, 0.2);
    const inner = w - arm * 2, each = inner / seats;
    for (let i = 0; i < seats; i++) {
      const x = -inner / 2 + each * (i + 0.5);
      k.box(x, 0.9, 0.3, each - 0.06, 0.55, d - 0.75, fabric, 0.2);
      k.box(x, 1.4, -d / 2 + 0.72, each - 0.25, 1.15, 0.42, fabric, 0.2);
    }
    for (const s of [-1, 1]) {
      const c = k.box(s * (inner / 2 - 0.55), 1.45, -d / 2 + 1.02, 1.05, 1.0, 0.36, cushion, 0.17);
      c.rotation.z = -s * 0.12;
    }
  }

  const doorsAndHandles = (k, w, h, z, m, count, y = 0.3) => {
    const each = w / count;
    for (let i = 0; i < count; i++) {
      const x = -w / 2 + each * (i + 0.5);
      k.box(x, y, z, each - 0.06, h, 0.06, m);
      const side = i % 2 ? -1 : 1;
      k.box(x + side * (each / 2 - 0.2), y + h / 2 - 0.25, z + 0.07, 0.06, 0.5, 0.05, M.steel);
    }
  };

  function picture(seed, w, h) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = Math.max(64, Math.round(256 * h / w));
    const g = c.getContext('2d');
    let s = seed * 97;
    const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#efe7d8'; g.fillRect(0, 0, c.width, c.height);
    const palette = ['#2f5d5a', '#b86b4b', '#d8a44c', '#47688c', '#8d9b7e', '#3b3a36'];
    g.fillStyle = palette[seed % 6]; g.beginPath(); g.arc(c.width * (0.3 + rand() * 0.4), c.height * 0.45, c.height * 0.24, 0, 7); g.fill();
    for (let n = 0; n < 5; n++) {
      g.fillStyle = palette[Math.floor(rand() * 6)];
      const y = c.height * (0.55 + n * 0.09);
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(c.width * 0.3, y - rand() * 50, c.width * 0.6, y + rand() * 30, c.width, y - rand() * 25);
      g.lineTo(c.width, c.height); g.lineTo(0, c.height); g.fill();
    }
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
  }

  const B = {
    sofa: (k, w, d, o) => seat(k, w, d, o, 3),
    armchair: (k, w, d, o) => seat(k, w, d, o, 1),

    coffeeTable(k, w, d) {
      k.box(0, 1.15, 0, w, 0.14, d, M.teak, 0.06);
      k.box(0, 0.45, 0, w - 0.4, 0.08, d - 0.35, M.teak);
      legs(k, w, d, 1.15, M.teak);
      k.box(-w * 0.18, 1.29, 0.05, 0.75, 0.12, 0.55, col('#2f5d5a'));
      k.cyl(w * 0.22, 1.29, -0.1, 0.16, 0.38, col('#c9703f', true), 0.24);
    },

    rug(k, w, d, o) {
      for (const [inset, hex, y] of [[0, o.color, 0.01], [0.3, '#efe4cc', 0.015], [0.45, o.color, 0.02]]) {
        const m = k.box(0, y, 0, w - inset * 2, 0.015, d - inset * 2, col(hex));
        m.castShadow = false;
      }
    },

    shoeCabinet(k, w, d) {
      k.box(0, 0, 0, w, 2.7, d - 0.06, M.teak);
      doorsAndHandles(k, w - 0.1, 2.4, d / 2 - 0.03, M.oak, 2, 0.15);
      k.cyl(-w * 0.2, 2.7, 0, 0.18, 0.5, col('#2f5d5a', true), 0.12);
    },

    plant(k, w, d) {
      const r = Math.min(w, d) / 2;
      k.cyl(0, 0, 0, r * 0.55, 1.1, col('#b4603c'), r * 0.75);
      const greens = ['#3f6b3a', '#58843f', '#2f5531'];
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4, reach = r * (0.15 + (i % 5) * 0.15);
        const leaf = k.ball(Math.cos(a) * reach, 1.35 + (i % 9) * 0.21, Math.sin(a) * reach, 0.34, col(greens[i % 3]), 1, 0.35, 0.6);
        leaf.rotation.set((i % 3 - 1) * 0.5, a, 0.4);
      }
    },

    art(k, w, d, o) {
      k.box(0, o.y - 0.1, -d / 2 + 0.03, w + 0.2, o.h + 0.2, 0.06, M.teak);
      k.box(0, o.y, -d / 2 + 0.07, w, o.h, 0.04, picture(o.seed, w, o.h));
    },

    curtain(k, w, d) {
      const cloth = col('#d9c9a8');
      k.box(0, 7.55, 0, w + 0.1, 0.1, 0.1, M.black);
      const folds = Math.max(3, Math.round(w / 0.17));
      for (let i = 0; i < folds; i++)
        k.cyl(-w / 2 + w / folds * (i + 0.5), 0.15, (i % 2 ? 0.05 : -0.05), 0.11, 7.4, cloth, 0.07).castShadow = false;
    },

    fan(k) {
      const metal = col('#f2efe8', true);
      k.cyl(0, 9.0, 0, 0.05, 1.0, metal).castShadow = false;
      k.cyl(0, 8.75, 0, 0.42, 0.28, metal, 0.3).castShadow = false;
      for (let i = 0; i < 3; i++) {
        const arm = new THREE.Group();
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, 0.45), col('#8a5a38'));
        blade.position.set(1.2, 8.86, 0);
        arm.add(blade);
        arm.rotation.y = i * 2 * Math.PI / 3;
        k.put(new THREE.BoxGeometry(0.001, 0.001, 0.001), metal, 0, 8.86, 0, false).parent.add(arm);
      }
    },

    pendant(k, w, d, o) {
      const r = Math.min(w, d) / 2;
      const lamps = w > d * 1.5 ? [-w / 4, w / 4] : [0];
      for (const x of lamps) {
        k.cyl(x, o.drop + 0.4, 0, 0.015, 10 - o.drop - 0.4, M.black).castShadow = false;
        k.cyl(x, o.drop, 0, r, 0.45, col('#c2853c', true), r * 0.3).castShadow = false;
        k.ball(x, o.drop + 0.02, 0, r * 0.55, M.glow, 1, 0.45, 1).castShadow = false;
      }
    },

    diningTable(k, w, d) {
      k.box(0, 2.35, 0, w, 0.16, d, M.teak, 0.07);
      k.box(0, 2.1, 0, w - 0.6, 0.25, d - 0.6, M.teak);
      legs(k, w, d, 2.35, M.teak, 0.28, 0.13);
      k.box(0, 2.51, 0, w * 0.7, 0.02, d * 0.28, col('#d8cbb0'));
      k.cyl(0, 2.53, 0, 0.22, 0.6, col('#47688c', true), 0.13);
      for (let i = 0; i < 9; i++) k.ball(Math.cos(i * 2.4) * 0.25, 3.3 + (i % 3) * 0.14, Math.sin(i * 2.4) * 0.25, 0.11, col(i % 2 ? '#e8b64a' : '#f3ede2'));
      for (const x of [-w * 0.33, w * 0.33]) for (const z of [-d * 0.3, d * 0.3]) k.cyl(x, 2.51, z, 0.42, 0.04, M.ceramic);
    },

    chair(k, w, d) {
      const s = Math.min(w, d) - 0.05;
      legs(k, s, s, 1.45, M.teak);
      k.box(0, 1.45, 0, s, 0.14, s, M.teak);
      k.box(0, 1.58, 0.03, s - 0.14, 0.14, s - 0.18, col('#c96f43'), 0.06);
      for (const x of [-1, 1]) k.box(x * (s / 2 - 0.09), 1.55, -s / 2 + 0.09, 0.13, 1.7, 0.12, M.teak);
      for (const y of [2.3, 2.85]) k.box(0, y, -s / 2 + 0.09, s - 0.2, 0.32, 0.09, M.teak);
    },

    tvUnit(k, w, d) {
      // wood feature panel up the wall, low cabinet under the TV
      k.box(0, 0, -d / 2 + 0.03, w, 7.6, 0.06, M.oak);
      for (let x = -w / 2 + 0.1; x < -w / 2 + 0.95; x += 0.2) k.box(x, 0, -d / 2 + 0.1, 0.09, 7.6, 0.08, M.teak);
      k.box(0, 0.4, 0.03, w, 1.25, d - 0.12, M.teak, 0.05);
      doorsAndHandles(k, w - 0.2, 1.05, d / 2 - 0.02, M.oak, 4, 0.5);
      legs(k, w, d, 0.4, M.black);
      k.cyl(w * 0.4, 1.65, 0, 0.2, 0.7, col('#b86b4b', true), 0.1);
      k.box(-w * 0.33, 1.65, 0, 0.9, 0.3, 0.5, col('#3b3a36'));
    },

    tv(k, w, d, o) {
      const h = w * 0.56;
      k.box(0, o.y, 0, w, h, 0.14, M.black, 0.04);
      k.box(0, o.y + 0.08, 0.075, w - 0.16, h - 0.16, 0.01, col('#1d2733', true));
    },

    stool(k, w, d, o) {
      const h = o.low ? 1.35 : 2.35, r = Math.min(w, d) * 0.4;
      k.cyl(0, 0, 0, r * 0.9, 0.08, M.black);
      k.cyl(0, 0.08, 0, 0.09, h, M.black);
      k.cyl(0, 0.85, 0, r * 0.7, 0.07, M.steel).scale.set(1, 0.5, 1);
      k.cyl(0, h, 0, r, 0.28, col('#c96f43'), r * 0.95);
    },

    bed(k, w, d, o) {
      const sheet = col(o.sheet), throwColour = col(o.throw_);
      k.box(0, 0.3, 0.05, w, 0.85, d - 0.1, M.teak, 0.08);
      legs(k, w, d, 0.3, M.teak, 0.25, 0.12);
      k.box(0, 0.3, -d / 2 + 0.14, w, 3.0, 0.26, M.teak, 0.1);
      for (let i = 0; i < 5; i++) k.box(-w / 2 + w / 5 * (i + 0.5), 1.65, -d / 2 + 0.33, w / 5 - 0.08, 1.45, 0.16, throwColour, 0.08);
      k.box(0, 1.15, 0.2, w - 0.25, 0.65, d - 0.65, sheet, 0.25);
      for (const s of [-1, 1]) k.box(s * w * 0.23, 1.75, -d / 2 + 0.95, w * 0.4, 0.38, 1.1, sheet, 0.18);
      k.box(0, 1.7, d * 0.22, w - 0.12, 0.18, d * 0.42, throwColour, 0.08);
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.13), 1.15, d * 0.22, 0.12, 0.62, d * 0.42, throwColour, 0.05);
    },

    sideTable(k, w, d) {
      k.box(0, 0.35, -0.02, w - 0.05, 1.35, d - 0.1, M.teak, 0.05);
      doorsAndHandles(k, w - 0.15, 0.55, d / 2 - 0.06, M.oak, 1, 1.05);
      legs(k, w, d, 0.35, M.black, 0.14, 0.05);
      k.cyl(0, 1.7, -0.05, 0.18, 0.1, M.black);
      k.cyl(0, 1.8, -0.05, 0.04, 0.55, M.steel);
      k.cyl(0, 2.25, -0.05, 0.36, 0.48, M.glow, 0.25).castShadow = false;
    },

    wardrobe(k, w, d) {
      k.box(0, 0, -0.06, w, CEIL, d - 0.12, M.teak);
      // sliding doors: no swing space needed
      const panels = w > 5 ? 3 : 2, each = (w - 0.1) / panels;
      for (let i = 0; i < panels; i++) {
        const x = -(w - 0.1) / 2 + each * (i + 0.5), z = d / 2 - 0.04 - (i % 2) * 0.04;
        k.box(x, 0.25, z, each, 7.2, 0.04, i % 2 ? M.mirror : M.oak);
        k.box(x + (i ? -1 : 1) * (each / 2 - 0.15), 3, z + 0.04, 0.05, 1.4, 0.04, M.black);
      }
      doorsAndHandles(k, w - 0.1, CEIL - 7.62, d / 2 - 0.09, M.oak, panels, 7.57);
    },

    nicheDesk(k, w, d, o) {
      const flush = d / 2 - o.proud, inside = d - o.proud; // where the wall face is
      // table top, reaching past the wall
      k.box(0, 2.4, 0, w, 0.14, d, M.teak, 0.04);
      k.box(-w / 2 + 0.06, 0, -o.proud / 2, 0.12, 2.4, inside, M.teak);
      k.box(w / 2 - 0.55, 0, -o.proud / 2, 1.1, 2.4, inside - 0.05, M.teak);
      for (const y of [0.2, 0.93, 1.66]) {
        k.box(w / 2 - 0.55, y, flush, 1.0, 0.66, 0.05, M.oak);
        k.box(w / 2 - 0.55, y + 0.45, flush + 0.05, 0.4, 0.05, 0.05, M.steel);
      }
      // cupboard above, front level with the wall
      const z = -d / 2 + inside / 2;
      k.box(0, 4.3, z - 0.04, w, CEIL - 4.3, inside - 0.08, M.teak);
      const each = w / 3;
      for (let i = 0; i < 3; i++) {
        const x = -w / 2 + each * (i + 0.5);
        k.box(x, 4.37, flush - 0.03, each - 0.06, 2.56, 0.05, M.oak);
        k.box(x + (i === 1 ? -1 : 1) * (each / 2 - 0.18), 4.6, flush + 0.02, 0.05, 0.55, 0.04, M.steel);
        k.box(x, 6.99, flush - 0.03, each - 0.06, CEIL - 7.04, 0.05, M.oak);
        k.box(x + (i === 1 ? -1 : 1) * (each / 2 - 0.18), 7.2, flush + 0.02, 0.05, 0.55, 0.04, M.steel);
      }
      // a lamp and a few things on the table
      k.cyl(-w / 2 + 0.45, 2.54, -0.35, 0.18, 0.08, M.black);
      k.cyl(-w / 2 + 0.45, 2.62, -0.35, 0.03, 0.6, M.steel);
      k.cyl(-w / 2 + 0.45, 3.1, -0.35, 0.3, 0.38, M.glow, 0.2).castShadow = false;
      k.box(0.1, 2.54, -0.1, 0.7, 0.12, 0.5, col('#2f5d5a'));
      k.cyl(w / 2 - 0.5, 2.54, -0.3, 0.14, 0.4, col('#b86b4b', true), 0.1);
    },

    smallCabinet(k, w, d) {
      k.box(0, 0.3, -0.03, w, 2.35, d - 0.08, M.teak, 0.04);
      legs(k, w, d, 0.3, M.black, 0.14, 0.05);
      k.box(0, 2.65, 0, w + 0.06, 0.09, d, M.teak, 0.03);
      doorsAndHandles(k, w - 0.12, 0.55, d / 2 - 0.05, M.oak, 1, 1.98);
      doorsAndHandles(k, w - 0.12, 1.5, d / 2 - 0.05, M.oak, 2, 0.4);
      k.cyl(-w * 0.28, 2.74, 0, 0.16, 0.45, col('#47688c', true), 0.1);
      k.box(w * 0.18, 2.74, 0, 0.7, 0.1, 0.55, col('#b86b4b'));
    },

    mirror(k, w, d, o) {
      k.box(0, o.y, 0, w + 0.12, o.h + 0.12, 0.08, M.teak);
      k.box(0, o.y + 0.06, 0.05, w, o.h, 0.01, M.mirror);
    },

    dresser(k, w, d) {
      k.box(0, 0.3, -0.03, w, 2.1, d - 0.08, M.teak, 0.04);
      legs(k, w, d, 0.3, M.black, 0.14, 0.05);
      for (const y of [0.45, 1.1, 1.75]) doorsAndHandles(k, w - 0.15, 0.55, d / 2 - 0.05, M.oak, 2, y);
      k.cyl(0, 2.45, -d / 2 + 0.08, 0.06, 0.6, M.teak);
      const frame = k.cyl(0, 0, 0, 0.85, 0.09, M.teak);
      frame.position.set(0, 3.8, -d / 2 + 0.08); frame.rotation.x = Math.PI / 2;
      const glass = k.cyl(0, 0, 0, 0.75, 0.02, M.mirror);
      glass.position.set(0, 3.8, -d / 2 + 0.14); glass.rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) k.cyl(-w * 0.3 + i * 0.22, 2.4, 0.1, 0.07, 0.3 + (i % 2) * 0.15, col(['#b86b4b', '#efe9df', '#47688c', '#d8a44c'][i], true));
    },

    bench(k, w, d) {
      legs(k, w, d, 1.1, M.teak);
      k.box(0, 1.1, 0, w, 0.42, d, col('#c96f43'), 0.16);
    },

    ac(k, w, d, o) {
      k.box(0, o.y, 0, w, 0.95, d - 0.05, col('#fbfbfa', true), 0.18).castShadow = false;
      k.box(0, o.y + 0.1, d / 2 - 0.02, w - 0.4, 0.08, 0.03, M.black).castShadow = false;
    },

    gardenChair(k, w, d) {
      const s = Math.min(w, d) - 0.1;
      legs(k, s, s, 1.25, M.black, 0.1, 0.05);
      k.box(0, 1.25, 0, s, 0.2, s, col('#b98a54'), 0.08);
      k.box(0, 1.35, -s / 2 + 0.1, s, 1.5, 0.18, col('#b98a54'), 0.08);
      k.box(0, 1.45, 0.05, s - 0.2, 0.2, s - 0.3, col('#e6dcc6'), 0.09);
    },

    gardenTable(k, w) {
      k.cyl(0, 0, 0, 0.35, 0.06, M.black);
      k.cyl(0, 0.06, 0, 0.07, 1.7, M.black);
      k.cyl(0, 1.76, 0, w / 2, 0.1, M.teak);
      for (const x of [-0.2, 0.22]) k.cyl(x, 1.86, 0, 0.11, 0.25, M.ceramic, 0.13);
    },

    fridge(k, w, d) {
      const skin = col('#c3c8cc', true);
      k.box(0, 0.1, -0.05, w, 5.9, d - 0.1, skin, 0.1);
      k.box(0, 0.15, d / 2 - 0.1, w - 0.06, 3.6, 0.12, skin, 0.05);
      k.box(0, 3.85, d / 2 - 0.1, w - 0.06, 2.1, 0.12, skin, 0.05);
      for (const [y, h] of [[2.2, 1.3], [4.05, 0.9]]) k.box(-w / 2 + 0.22, y, d / 2 + 0.0, 0.07, h, 0.07, M.black);
    },

    handBasin(k, w, d) {
      k.box(0, 0, -0.06, w - 0.15, 2.3, d - 0.2, M.oak);
      doorsAndHandles(k, w - 0.25, 1.9, d / 2 - 0.14, M.teak, 2, 0.2);
      k.box(0, 2.3, 0, w, 0.12, d, M.granite);
      k.cyl(0, 2.42, 0.02, 0.35, 0.32, M.ceramic, 0.48).scale.set(1, 1, 0.8);
      k.cyl(0, 2.42, -d / 2 + 0.16, 0.04, 0.75, M.steel);
      k.box(0, 3.14, -d / 2 + 0.3, 0.07, 0.06, 0.32, M.steel);
      k.box(0, 3.55, -d / 2 + 0.04, w, 2.1, 0.06, M.teak);
      k.box(0, 3.62, -d / 2 + 0.08, w - 0.14, 1.96, 0.02, M.mirror);
    },

    // crockery cabinet: glass doors over a wooden base, up to the ceiling
    showcase(k, w, d) {
      k.box(0, 0, -d / 2 + 0.03, w, CEIL, 0.06, M.oak);
      k.box(0, 0, -0.03, w, 2.7, d - 0.08, M.teak);
      doorsAndHandles(k, w - 0.1, 2.3, d / 2 - 0.05, M.oak, 3, 0.2);
      for (const x of [-w / 2 + 0.05, -w / 6, w / 6, w / 2 - 0.05]) k.box(x, 2.7, 0, 0.1, 4.6, d - 0.05, M.teak);
      for (const y of [2.7, 3.9, 5.1, 6.3, 7.3]) k.box(0, y, 0, w, 0.08, d - 0.05, M.teak);
      for (let i = 0; i < 3; i++) for (const [n, y] of [2.78, 3.98, 5.18].entries()) {
        const x = -w / 3 + i * w / 3;
        k.cyl(x - 0.2, y, 0, 0.22, 0.07, M.ceramic);
        k.cyl(x + 0.22, y, 0, 0.1, 0.3 + ((i + n) % 3) * 0.12, col(['#47688c', '#c2853c', '#efe9df'][(i + n) % 3], true), 0.13);
      }
      k.box(0, 2.78, d / 2 - 0.05, w - 0.1, 4.45, 0.02, M.glass).castShadow = false;
      k.box(0, 7.38, -0.03, w, CEIL - 7.38, d - 0.08, M.teak);
      doorsAndHandles(k, w - 0.1, CEIL - 7.5, d / 2 - 0.05, M.oak, 3, 7.45);
    },

    pantry(k, w, d) {
      k.box(0, 0, -0.04, w, CEIL, d - 0.08, col('#35514f'));
      const front = col('#3f605d', true);
      doorsAndHandles(k, w - 0.06, 3.9, d / 2 - 0.04, front, 2, 0.2);
      doorsAndHandles(k, w - 0.06, 3.0, d / 2 - 0.04, front, 2, 4.15);
      doorsAndHandles(k, w - 0.06, CEIL - 7.24, d / 2 - 0.04, front, 2, 7.2);
    },

    // floor-level pan with its flush tank on the wall
    squatPan(k, w, d) {
      k.box(0, 0.01, 0.1, w - 0.1, 0.12, d - 0.5, M.ceramic, 0.05);
      k.box(0, 0.135, 0.15, w * 0.34, 0.012, d * 0.55, col('#aab4b8', true));
      for (const s of [-1, 1]) k.box(s * w * 0.3, 0.135, 0.15, w * 0.18, 0.03, d * 0.45, col('#d9dee0', true));
      k.box(0, 6, -d / 2 + 0.25, 1.1, 0.9, 0.4, M.ceramic, 0.1);
      k.cyl(0, 0.1, -d / 2 + 0.12, 0.05, 5.9, M.steel);
    },

    desk(k, w, d) {
      k.box(0, 2.35, 0, w, 0.12, d, M.oak, 0.04);
      k.box(w / 2 - 0.45, 0, 0, 0.75, 2.35, d - 0.1, M.teak);
      for (const z of [-1, 1]) k.cyl(-w / 2 + 0.12, 0, z * (d / 2 - 0.12), 0.06, 2.35, M.black);
      k.box(-0.15, 2.47, 0.1, 1.0, 0.04, 0.7, M.steel);
      k.box(-0.15, 2.5, -0.27, 1.0, 0.65, 0.04, M.black);
    },

    applianceCounter(k, w, d) {
      k.box(0, 0, -0.05, w, 2.73, d - 0.1, col('#35514f'));
      doorsAndHandles(k, w - 0.1, 2.35, d / 2 - 0.07, col('#3f605d', true), 3, 0.25);
      k.box(0, 2.73, 0, w, 0.14, d, M.granite);
      // oven
      const ox = -w / 2 + 1.1;
      k.box(ox, 2.87, -0.05, 1.9, 1.15, d - 0.3, M.steel, 0.06);
      k.box(ox - 0.2, 3.02, d / 2 - 0.19, 1.25, 0.85, 0.03, M.black);
      k.box(ox - 0.2, 3.8, d / 2 - 0.15, 1.1, 0.05, 0.05, M.steel);
      for (const y of [3.2, 3.55]) k.cyl(ox + 0.68, y, d / 2 - 0.18, 0.08, 0.1, M.black);
      // juice station: juicer, blender, glasses and fruit
      const jx = w / 2 - 1.55;
      k.cyl(jx, 2.87, -0.15, 0.27, 0.45, M.black);
      k.cyl(jx, 3.32, -0.15, 0.2, 0.7, M.glass, 0.27).castShadow = false;
      k.cyl(jx, 3.3, -0.15, 0.18, 0.4, col('#e8892e'), 0.21);
      k.cyl(jx, 4.02, -0.15, 0.28, 0.09, M.black);
      k.box(jx + 0.6, 2.87, -0.15, 0.45, 0.85, 0.5, col('#c96f43', true), 0.12);
      for (let i = 0; i < 4; i++) k.cyl(jx - 0.2 + i * 0.22, 2.87, d / 2 - 0.3, 0.08, 0.34, M.glass, 0.1).castShadow = false;
      k.cyl(w / 2 - 0.35, 2.87, 0, 0.18, 0.14, M.teak, 0.32);
      for (let i = 0; i < 5; i++)
        k.ball(w / 2 - 0.35 + Math.cos(i * 1.3) * 0.14, 3.08 + (i === 4 ? 0.14 : 0), Math.sin(i * 1.3) * 0.14, 0.12, col(i % 2 ? '#e8b64a' : '#8aa04a', true));
    },

    // washing machine below, wall cupboard above; laundry basket and shelf space beside it
    laundry(k, w, d) {
      const wx = -w / 2 + 1.05, white = col('#f4f5f5', true);
      k.box(wx, 0.05, 0, 2.0, 2.8, d - 0.05, white, 0.08);
      const ring = k.cyl(0, 0, 0, 0.68, 0.08, M.steel);
      ring.position.set(wx, 1.35, d / 2); ring.rotation.x = Math.PI / 2;
      const glass = k.cyl(0, 0, 0, 0.52, 0.03, col('#2b3a47', true));
      glass.position.set(wx, 1.35, d / 2 + 0.05); glass.rotation.x = Math.PI / 2;
      k.box(wx, 2.35, d / 2 - 0.01, 1.75, 0.35, 0.02, col('#d5d8da', true));
      k.cyl(wx + 0.6, 2.45, d / 2, 0.09, 0.14, M.black);
      const bx = w / 2 - 0.9;
      k.cyl(bx, 0, 0, 0.55, 1.7, col('#b98a54'), 0.68);
      k.ball(bx, 1.72, 0, 0.55, col('#eef1f4'), 1, 0.3, 1);
      // wall cupboard across the full width
      k.box(0, 4.7, -d / 2 + 0.6, w, CEIL - 4.7, 1.2, M.teak);
      doorsAndHandles(k, w - 0.1, 2.55, -d / 2 + 1.23, M.oak, 3, 4.78);
      doorsAndHandles(k, w - 0.1, CEIL - 7.45, -d / 2 + 1.23, M.oak, 3, 7.4);
    },

    // under-counter items sit on top of the 2.85 ft kitchen counter
    hob(k, w, d) {
      k.box(0, 2.92, 0, w, 0.09, d, M.black, 0.03);
      for (const x of [-w * 0.25, w * 0.25]) {
        k.cyl(x, 3.01, 0, 0.34, 0.05, M.steel);
        k.cyl(x, 3.06, 0, 0.18, 0.08, M.black);
      }
      for (const x of [-w * 0.25, w * 0.25]) k.cyl(x, 2.94, d / 2 + 0.02, 0.07, 0.06, M.steel);
      k.cyl(-w * 0.25, 3.14, 0, 0.36, 0.34, M.steel, 0.42);
    },

    hood(k, w, d) {
      k.box(0, 5.1, 0, w, 0.35, d, M.steel);
      k.box(0, 5.45, -d / 4, w * 0.4, CEIL - 5.45, d / 2, M.steel);
    },

    wallUnit(k, w, d) {
      k.box(0, 4.7, -0.04, w, CEIL - 4.7, d - 0.08, col('#35514f'));
      const count = Math.max(1, Math.round(w / 1.3));
      doorsAndHandles(k, w - 0.04, 2.22, d / 2 - 0.04, col('#3f605d', true), count, 4.74);
      doorsAndHandles(k, w - 0.04, CEIL - 7.06, d / 2 - 0.04, col('#3f605d', true), count, 7.02);
    },

    sink(k, w, d) {
      // here the footprint's width runs along the counter
      k.box(0, 2.92, 0, w, 0.07, d, M.steel);
      k.box(-w * 0.18, 2.995, 0.02, w * 0.5, 0.012, d * 0.72, col('#6d7378', true));
      k.cyl(-w * 0.18, 2.99, -d / 2 + 0.12, 0.05, 0.85, M.steel);
      k.box(-w * 0.18, 3.82, -d / 2 + 0.38, 0.08, 0.07, 0.55, M.steel);
      for (let i = 0; i < 6; i++) k.box(w * 0.14 + i * 0.12, 2.995, 0.02, 0.04, 0.02, d * 0.7, col('#8d9398', true));
    },

    riceCooker(k, w, d) {
      const r = Math.min(w, d) * 0.42;
      k.cyl(0, 2.92, 0, r, 0.7, col('#efe9df', true), r * 0.95);
      k.ball(0, 3.62, 0, r * 0.95, M.steel, 1, 0.35, 1);
      k.box(0, 3.1, r - 0.02, 0.3, 0.25, 0.05, M.black);
    },

    waterFilter(k, w, d) {
      const r = Math.min(w, d) * 0.4;
      k.cyl(0, 2.92, 0, r, 0.85, M.steel);
      k.cyl(0, 3.77, 0, r, 0.75, M.steel, r * 0.9);
      k.box(0, 3.0, r + 0.03, 0.09, 0.12, 0.14, M.black);
    },

    lowSink(k, w, d) {
      // low stone trough for cleaning fish and meat, with a floor-level tap
      k.box(0, 0, 0, w, 1.2, d, M.wetFloor);
      k.box(0, 1.2, 0, w, 0.25, d, M.steel);
      k.box(0, 1.455, 0.04, w - 0.3, 0.012, d - 0.35, col('#6d7378', true));
      k.cyl(0, 1.45, -d / 2 + 0.1, 0.05, 0.9, M.steel);
      k.box(0, 2.3, -d / 2 + 0.28, 0.08, 0.08, 0.42, M.steel);
    },

    shelf(k, w, d, o) {
      k.box(0, o.y, 0, w, 0.09, d, M.teak);
      for (let i = 0; i < 4; i++)
        k.cyl(-w * 0.36 + i * w * 0.24, o.y + 0.09, 0, 0.16, 0.35 + (i % 3) * 0.15, col(['#b86b4b', '#efe9df', '#2f5d5a', '#d8a44c'][i], true), 0.11);
    },

    wc(k, w, d) {
      // here w is across the seat, d runs from the wall to the front
      const bw = Math.min(w, 1.3);
      k.box(0, 1.25, -d / 2 + 0.3, bw, 1.25, 0.55, M.ceramic, 0.14);
      k.cyl(0, 0, -d / 2 + 0.85, 0.36, 1.0, M.ceramic, 0.48);
      k.cyl(0, 1.0, d / 2 - 0.75, 0.5, 0.35, M.ceramic, 0.6).scale.set(1, 1, 1.2);
      k.cyl(0, 1.35, d / 2 - 0.75, 0.61, 0.09, M.ceramic).scale.set(1, 1, 1.2);
      k.cyl(0.95, 1.7, -d / 2 + 0.1, 0.05, 0.4, M.steel);
    },

    basin(k, w, d) {
      k.box(0, 1.65, 0, w - 0.1, 0.6, d - 0.1, M.oak, 0.04);
      k.box(0, 2.25, 0, w, 0.1, d, M.granite);
      k.cyl(0, 2.35, 0.05, 0.32, 0.28, M.ceramic, Math.min(0.55, d / 2 - 0.08));
      k.cyl(0, 2.35, -d / 2 + 0.12, 0.04, 0.6, M.steel);
      k.box(0, 2.93, -d / 2 + 0.28, 0.07, 0.06, 0.34, M.steel);
      k.box(0, 3.4, -d / 2 + 0.04, w - 0.15, 2.2, 0.06, M.mirror);
    },

    shower(k, w, d) {
      k.cyl(0, 3.2, -d / 2 + 0.07, 0.04, 3.4, M.steel);
      k.box(0, 6.55, -d / 2 + 0.35, 0.07, 0.07, 0.6, M.steel);
      k.cyl(0, 6.4, -d / 2 + 0.65, 0.3, 0.08, M.steel);
      k.cyl(0, 3.3, -d / 2 + 0.12, 0.14, 0.12, M.steel);
    },

    geyser(k, w, d, o) {
      const r = Math.min(w, d) * 0.45;
      const tank = k.cyl(0, o.y, -d / 2 + r + 0.03, r, 1.5, col('#f4f4f2', true));
      tank.castShadow = false;
      k.box(0, o.y + 0.4, -d / 2 + 2 * r + 0.04, 0.3, 0.3, 0.02, col('#47688c'));
    },

    doorLeaf(k, w, d, o) {
      k.box(0, 0.05, 0, w, 6.9, d, M.teak);
      for (const y of [0.55, 2.4, 4.5]) for (const s of [-1, 1])
        k.box(0, y, s * d / 2, w - 0.7, 1.55, 0.04, M.oak);
      for (const s of [-1, 1]) k.ball(w / 2 - 0.3, 3.2, s * (d / 2 + 0.1), 0.11, M.steel);
      if (o.main) k.box(0, 5.2, d / 2 + 0.03, 0.55, 0.3, 0.03, col('#d8a44c', true));
    },
  };

  // Footprint -> group turned to face the right way.
  const TURN = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
  function build(item) {
    const [x0, z0, x1, z1] = item.r;
    const sideways = item.f === 'e' || item.f === 'w';
    const w = sideways ? z1 - z0 : x1 - x0, d = sideways ? x1 - x0 : z1 - z0;
    const group = new THREE.Group();
    group.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    group.rotation.y = TURN[item.f];
    B[item.t](kit(group), w, d, item);
    return group;
  }

  window.Furniture = { build, roundBox };
})();
