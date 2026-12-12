/* global THREE, LAYOUT, Geometry, MATS, Furniture, Sizes, Stairs */
(function () {
  const PLAN = LAYOUT.plan;
  const world = Geometry.build(PLAN);
  const S = 1 / PLAN.PX_PER_FT;
  const { H } = PLAN;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || params.has('touch');
  document.body.classList.toggle('touch', isTouch);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfd9ee); // sky seen through windows

  // Soft daylight. Shadows are cast by the furniture only, from almost straight above.
  scene.add(new THREE.HemisphereLight(0xfffbf4, 0xddd2c4, 0.88));
  const sun = new THREE.DirectionalLight(0xfff1da, 0.26);
  sun.position.set(22, 60, -2);
  sun.target.position.set(16, 0, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(isTouch ? 2048 : 4096, isTouch ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 50, bottom: -50, near: 10, far: 130 });
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xeaf2ff, 0.12);
  fill.position.set(-0.5, 0.3, -1);
  scene.add(fill);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // nothing moves, so draw shadows once
  renderer.shadowMap.needsUpdate = true;

  const line = new THREE.LineBasicMaterial({ color: 0x8b8a86, transparent: true, opacity: 0.35 });

  // Which paint or tile a wall face gets. p is [drawing x, height ft, drawing y].
  function paintFor([x, h, y], n) {
    if (n[1]) return 'wall';
    const px = x + n[0] * 4, py = y + n[2] * 4;
    const zone = PLAN.zones.find(({ r, key, n: facing, full }) =>
      px >= r[0] && px <= r[2] && py >= r[1] && py <= r[3] &&
      (!facing || (facing[0] === n[0] && facing[2] === n[2])) &&
      !(key.startsWith('tile') && !full && h > 7));
    return zone ? zone.key : 'wall';
  }

  function walls(maxH) {
    const { faces, edges } = world.mesh(maxH, paintFor);
    const group = new THREE.Group();
    for (const [key, positions] of Object.entries(faces)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      g.computeVertexNormals();
      // tile pictures run along the wall (2 ft each) and up it (7 ft)
      const normals = g.attributes.normal.array, uv = [];
      for (let i = 0; i < positions.length; i += 3) {
        const along = Math.abs(normals[i]) > 0.5 ? positions[i + 2] : positions[i];
        uv.push(along / 2, positions[i + 1] / 7);
      }
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const material = MATS.walls[key].clone();
      // push faces back a touch so the outlines are not half hidden
      Object.assign(material, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      const mesh = new THREE.Mesh(g, material);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(edges, 3));
    group.add(new THREE.LineSegments(lg, line));
    scene.add(group);
    return group;
  }
  const fullWalls = walls();
  const cutWalls = walls(7.5);

  // A flat floor or ceiling panel, with its pattern measured in feet.
  function slab([x0, z0, x1, z1], h, material, tile, parent = scene, up = true) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    g.rotateX(up ? -Math.PI / 2 : Math.PI / 2);
    g.translate((x0 + x1) / 2, h, (z0 + z1) / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
    const mesh = new THREE.Mesh(g, material);
    mesh.receiveShadow = up;
    parent.add(mesh);
    return mesh;
  }
  const feet = r => r.map(v => v * S);

  const ceiling = new THREE.Group();
  scene.add(ceiling);
  const ceilingPaint = MATS.matte(0xf6f3ec, { emissive: 0x3a3833 });
  for (const f of PLAN.floors) {
    slab(feet(f), 0, MATS.marble, 64 / 12); // two 32 in tiles per repeat
    slab(feet(f), H.ceiling, ceilingPaint, 4, ceiling, false);
  }
  const plainFloor = MATS.matte(0xbcb8b0);
  for (const f of PLAN.bareFloors) {
    slab(feet(f), 0, plainFloor, 4);
    slab(feet(f), H.ceiling, ceilingPaint, 4, ceiling, false);
  }
  slab(feet(PLAN.stair), H.ceiling, ceilingPaint, 4, ceiling, false); // no floor: stair well
  Stairs.build(scene, PLAN, MATS.colour('#dedbd4'), line);
  for (const room of PLAN.rooms.filter(r => !r.bare)) {
    if (/Toilet|Wash/.test(room.name)) slab(feet(room.r), 0.004, MATS.wetFloor, 2);
    if (/Veranda/.test(room.name)) slab(feet(room.r), 0.004, MATS.deck, 4);
    // round ceiling lights
    const [x0, z0, x1, z1] = feet(room.r);
    const big = x1 - x0 > 8 && z1 - z0 > 6;
    const spots = big ? [[0.22, 0.22], [0.78, 0.22], [0.22, 0.78], [0.78, 0.78]] : [[0.5, 0.5]];
    for (const [a, b] of spots) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), MATS.glow);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(x0 + (x1 - x0) * a, H.ceiling - 0.02, z0 + (z1 - z0) * b);
      ceiling.add(disc);
    }
  }

  function box([x0, y0, x1, y1], h0, h1, material, parent = scene) {
    const g = new THREE.BoxGeometry((x1 - x0) * S, h1 - h0, (y1 - y0) * S);
    const mesh = new THREE.Mesh(g, material);
    mesh.position.set((x0 + x1) / 2 * S, (h0 + h1) / 2, (y0 + y1) / 2 * S);
    parent.add(mesh);
    return mesh;
  }
  const shadowed = m => { m.castShadow = m.receiveShadow = true; return m; };

  // Kitchen: cabinets under a granite top. Bar counter: tiled, with a granite bar top.
  const cabinetDoor = MATS.gloss(0x3f605d);
  for (const c of PLAN.counters) {
    if (c.bare) { shadowed(box(c.r, 0, c.h, MATS.colour('#dedbd4'))); continue; }
    const [x0, y0, x1, y1] = c.r;
    const isBar = c.h > 3;
    const body = shadowed(box(c.r, 0, c.h - 0.12, isBar ? MATS.walls.tileKitchen : MATS.colour('#35514f')));
    if (isBar) {
      const p = body.geometry.attributes.position, uv = body.geometry.attributes.uv, n = body.geometry.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const along = Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) + body.position.z : p.getX(i) + body.position.x;
        uv.setXY(i, along / 2, (p.getY(i) + body.position.y) / 7);
      }
    }
    const lip = isBar ? 16 : 0;
    shadowed(box([x0, y0 - lip / 4, x1 + lip, y1], c.h - 0.12, c.h + 0.07, MATS.granite));
  }
  // cabinet door panels and handles on the sides you stand at
  const panel = (x0, z0, x1, z1) => {
    const alongX = x1 - x0 > z1 - z0;
    const len = alongX ? x1 - x0 : z1 - z0, count = Math.max(1, Math.round(len / 1.3));
    for (let i = 0; i < count; i++) {
      const a = (alongX ? x0 : z0) + len / count * i, b = a + len / count;
      const r = alongX ? [a + 0.04, z0, b - 0.04, z1] : [x0, a + 0.04, x1, b - 0.04];
      box(r.map(v => v / S), 0.3, 2.6, cabinetDoor);
      const mid = (a + b) / 2;
      const handle = alongX ? [mid - 0.22, z0 - 0.04, mid + 0.22, z0] : [x1, mid - 0.22, x1 + 0.04, mid + 0.22];
      box(handle.map(v => v / S), 2.28, 2.36, MATS.steel);
    }
  };
  panel(3.27, 8.45, 3.31, 12.2);    // under the sink
  panel(3.35, 12.21, 4.4, 12.245);  // left of the stove
  panel(4.5, 12.21, 9.1, 12.245);   // under the stove
  panel(9.15, 12.21, 9.8, 12.245);
  panel(3.21, -19.95, 3.25, -7.0);    // Flat B kitchen

  for (const item of LAYOUT.items) {
    const piece = Furniture.build(item);
    piece.userData.high = item.t === 'fan' || item.t === 'pendant';
    scene.add(piece);
  }
  const overhead = scene.children.filter(c => c.userData.high);

  for (const r of PLAN.closedDoors) box(r, 0, H.door, MATS.steel);

  // wooden frames round the doorways
  for (const o of PLAN.openings.filter(o => o.h0 === 0 && !o.bare)) {
    const [x0, y0, x1, y1] = o.r, t = 7;
    const alongX = x1 - x0 > y1 - y0;
    const jambs = alongX ? [[x0, y0 - 2, x0 + t, y1 + 2], [x1 - t, y0 - 2, x1, y1 + 2]]
      : [[x0 - 2, y0, x1 + 2, y0 + t], [x0 - 2, y1 - t, x1 + 2, y1]];
    for (const j of jambs) box(j, 0, o.h1, MATS.teak);
    box(alongX ? [x0, y0 - 2, x1, y1 + 2] : [x0 - 2, y0, x1 + 2, y1], o.h1 - 0.14, o.h1, MATS.teak);
  }

  // Metal grills. Bars run along the longer side of the opening.
  const bars = MATS.gloss(0x4a4c50);
  const grills = new THREE.Group();
  scene.add(grills);
  function grill([x0, y0, x1, y1], h0, h1) {
    const alongX = x1 - x0 > y1 - y0;
    const from = alongX ? x0 : y0, to = alongX ? x1 : y1;
    const mid = alongX ? (y0 + y1) / 2 : (x0 + x1) / 2;
    const t = 2; // bar thickness in drawing pixels
    const rect = (a, b) => alongX ? [a, mid - t / 2, b, mid + t / 2] : [mid - t / 2, a, mid + t / 2, b];
    const count = Math.max(1, Math.round((to - from) * S / 0.5));
    for (let n = 1; n < count; n++) {
      const p = from + (to - from) * n / count;
      box(rect(p - t / 2, p + t / 2), h0, h1, bars, grills);
    }
    for (let h = h0 + 0.75; h < h1 - 0.2; h += 0.75) box(rect(from, to), h - 0.02, h + 0.02, bars, grills);
  }
  for (const o of PLAN.openings) if (o.grill) grill(o.r, o.h0, o.h1);
  for (const r of PLAN.rails) grill(r, H.parapet, H.beam);

  // ---- walking ----
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 500);
  camera.rotation.order = 'YXZ';
  const topCamera = new THREE.PerspectiveCamera(30, 1, 1, 1000);
  const me = { x: 0, y: 0, yaw: 0, pitch: 0 }; // x, y in drawing pixels
  let top = false;

  function go(view) {
    [me.x, me.y] = view.at;
    me.yaw = Math.atan2(view.at[0] - view.look[0], view.at[1] - view.look[1]);
    me.pitch = -0.08;
    setTop(false);
  }

  const bounds = [...PLAN.floors, ...PLAN.bareFloors, PLAN.stair].reduce((b, f) => [Math.min(b[0], f[0]), Math.min(b[1], f[1]),
    Math.max(b[2], f[2]), Math.max(b[3], f[3])], [Infinity, Infinity, -Infinity, -Infinity]);

  const view = { zoom: 1, x: 0, z: 0 };
  function placeTopCamera() {
    const w = (bounds[2] - bounds[0]) * S, d = (bounds[3] - bounds[1]) * S;
    const cx = (bounds[0] + bounds[2]) / 2 * S, cz = (bounds[1] + bounds[3]) / 2 * S;
    const tan = Math.tan(THREE.MathUtils.degToRad(topCamera.fov / 2));
    const dist = (Math.max(d / 2 / tan, w / 2 / tan / topCamera.aspect) * 1.26 + H.ceiling) / view.zoom;
    topCamera.position.set(cx + view.x, dist, cz + view.z + dist * 0.18); // slight tilt so walls show height
    topCamera.lookAt(cx + view.x, 0, cz + view.z);
    topCamera.updateMatrixWorld();
  }

  const labels = PLAN.rooms.map(room => {
    const el = document.createElement('div');
    el.className = 'label';
    el.textContent = room.name.replace(' (Guest)', '');
    $('labels').appendChild(el);
    return { el, room };
  });

  function setTop(value) {
    top = value;
    fullWalls.visible = ceiling.visible = !top;
    cutWalls.visible = top;
    grills.visible = !top;
    for (const piece of overhead) piece.visible = !top;
    $('labels').hidden = !top || showSizes;
    $('marker').hidden = !top;
    $('pad').hidden = $('run').hidden = top;
    if (top) resetStick();
    $('top').classList.toggle('on', top);
    if (top && document.pointerLockElement) document.exitPointerLock();
  }

  let showSizes = false;
  const wallsFt = world.wallRects.map(r => r.map(v => v * S));
  const sizeLabels = Sizes.list(LAYOUT).map(s => {
    const el = document.createElement('div');
    el.className = 'size';
    el.hidden = true;
    $('sizes').appendChild(el);
    return { ...s, el };
  });

  function setSizes(value) {
    showSizes = value;
    $('sizes').hidden = $('legend').hidden = !value;
    $('labels').hidden = !top || value; // room names would be in the way
    $('size').classList.toggle('on', value);
  }

  // can the piece be seen from here, or is there a wall in the way?
  function inSight(x, z, { at: [tx, , tz], r }) {
    const dist = Math.hypot(tx - x, tz - z), steps = Math.ceil(dist / 0.2);
    for (let i = 1; i < steps; i++) {
      const px = x + (tx - x) * i / steps, pz = z + (tz - z) * i / steps;
      if (px > r[0] - 0.1 && px < r[2] + 0.1 && pz > r[1] - 0.1 && pz < r[3] + 0.1) return true;
      if (wallsFt.some(w => px > w[0] && px < w[2] && pz > w[1] && pz < w[3])) return false;
    }
    return true;
  }

  // Nearest first. A label that would cover another is nudged up, or left out until you get closer.
  function drawSizes() {
    const cam = top ? topCamera : camera, x = me.x * S, z = me.y * S;
    cam.updateMatrixWorld();
    const placed = [], said = new Set(), v = new THREE.Vector3();
    const list = sizeLabels.map(l => ({ l, dist: Math.hypot(l.at[0] - x, l.at[2] - z) })).sort((a, b) => a.dist - b.dist);
    for (const { l, dist } of list) {
      l.el.hidden = true;
      if (!top && (dist > 16 || said.has(l.name + l.full) || !inSight(x, z, l))) continue;
      v.set(...l.at).project(cam);
      if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;
      l.el.innerHTML = `<b>${l.name}</b><br>${top ? l.plan : l.full}`;
      l.el.hidden = false;
      const w = l.el.offsetWidth, h = l.el.offsetHeight;
      const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight;
      const clash = y => placed.some(p => Math.abs(p.x - px) < (p.w + w) / 2 + 2 && Math.abs(p.y - y) < (p.h + h) / 2 + 2);
      const y = [0, -1, 1, -2].map(n => py + n * (h + 3)).find(at => !clash(at));
      if (y === undefined) { l.el.hidden = true; continue; }
      l.el.style.left = px + 'px';
      l.el.style.top = y + 'px';
      placed.push({ x: px, y, w, h });
      said.add(l.name + l.full); // identical chairs need saying only once
    }
  }

  const keys = new Set();
  const stick = { f: 0, s: 0 };
  let running = false;
  const isDown = (...codes) => codes.some(c => keys.has(c));

  function step(dt) {
    const joy = stick;
    const turn = isDown('ArrowLeft', 'KeyQ') - isDown('ArrowRight', 'KeyE');
    me.yaw += turn * 2 * dt;
    const forward = isDown('KeyW', 'ArrowUp') - isDown('KeyS', 'ArrowDown') + joy.f;
    const side = isDown('KeyD') - isDown('KeyA') + joy.s;
    if (Math.abs(forward) < 0.01 && Math.abs(side) < 0.01) return;
    const speed = (isDown('ShiftLeft', 'ShiftRight') || running ? 11 : 6) * PLAN.PX_PER_FT; // ft/s
    const len = Math.max(1, Math.hypot(forward, side)); // stick leans = slower
    const sin = Math.sin(me.yaw), cos = Math.cos(me.yaw);
    const dx = (-sin * forward + cos * side) / len * speed * dt;
    const dy = (-cos * forward - sin * side) / len * speed * dt;
    // small sub-steps, one axis at a time, so you slide along walls
    const n = Math.ceil(Math.hypot(dx, dy) / 3);
    for (let i = 0; i < n; i++) {
      if (!world.blocked(me.x + dx / n, me.y)) me.x += dx / n;
      if (!world.blocked(me.x, me.y + dy / n)) me.y += dy / n;
    }
  }

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    keys.add(e.code);
    if (e.code === 'KeyT') setTop(!top);
    if (e.code === 'KeyM') setSizes(!showSizes);
    const n = Number(e.key);
    if (n >= 1 && n <= PLAN.views.length) go(PLAN.views[n - 1]);
    $('help').hidden = true;
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  const look = (dx, dy) => {
    me.yaw -= dx * 0.0025;
    me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - dy * 0.0025));
  };
  const canvas = renderer.domElement;
  let dragging = false;
  canvas.addEventListener('mousedown', e => {
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    dragging = true;
    $('help').hidden = true;
    if (!top) canvas.requestPointerLock();
  });
  addEventListener('mouseup', () => { dragging = false; });
  addEventListener('mousemove', e => {
    if (top) {
      if (!dragging) return;
      const perPixel = 2 * topCamera.position.y * Math.tan(THREE.MathUtils.degToRad(topCamera.fov / 2)) / innerHeight;
      view.x -= e.movementX * perPixel;
      view.z -= e.movementY * perPixel;
      placeTopCamera();
    } else if (document.pointerLockElement === canvas || dragging) look(e.movementX, e.movementY);
  });
  canvas.addEventListener('wheel', e => {
    if (!top) return;
    e.preventDefault();
    view.zoom = Math.max(1, Math.min(6, view.zoom * Math.exp(-e.deltaY * 0.0012)));
    if (view.zoom === 1) view.x = view.z = 0;
    placeTopCamera();
  }, { passive: false });
  $('help').addEventListener('click', () => { $('help').hidden = true; if (!isTouch) canvas.requestPointerLock(); });

  // ---- touch: stick to walk, drag to look, drag / pinch in top view ----
  const fingers = new Map();
  const spread = () => { const [p, q] = [...fingers.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    $('help').hidden = true;
  });
  canvas.addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId);
    if (!f || e.pointerType === 'mouse') return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (top) {
      const before = fingers.size === 2 ? spread() : 0;
      f.x = e.clientX; f.y = e.clientY;
      if (fingers.size === 2 && before) {
        view.zoom = Math.max(1, Math.min(6, view.zoom * spread() / before));
        if (view.zoom === 1) view.x = view.z = 0;
      } else {
        const perPixel = 2 * topCamera.position.y * Math.tan(THREE.MathUtils.degToRad(topCamera.fov / 2)) / innerHeight;
        view.x -= dx * perPixel; view.z -= dy * perPixel;
      }
      placeTopCamera();
    } else {
      f.x = e.clientX; f.y = e.clientY;
      me.yaw -= dx * 0.005;
      me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - dy * 0.005));
    }
  });
  const lift = e => fingers.delete(e.pointerId);
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);

  const pad = $('pad'), knob = $('knob');
  let stickId = null;
  function resetStick() { stickId = null; stick.f = stick.s = 0; knob.style.transform = ''; }
  function moveStick(e) {
    const r = pad.getBoundingClientRect(), R = r.width / 2;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
    const d = Math.hypot(dx, dy), max = R - 10;
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const dead = 0.12;
    const mag = v => Math.abs(v) < dead ? 0 : v;
    stick.s = mag(dx / max); stick.f = mag(-dy / max);
  }
  pad.addEventListener('pointerdown', e => { e.preventDefault(); stickId = e.pointerId; pad.setPointerCapture(e.pointerId); $('help').hidden = true; moveStick(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
  for (const ev of ['pointerup', 'pointercancel']) pad.addEventListener(ev, e => { if (e.pointerId === stickId) resetStick(); });
  $('run').addEventListener('pointerdown', e => { e.preventDefault(); running = !running; $('run').classList.toggle('on', running); });
  addEventListener('blur', resetStick);
  addEventListener('orientationchange', () => setTimeout(resize, 250));
  document.addEventListener('gesturestart', e => e.preventDefault());

  PLAN.views.forEach((view, i) => {
    const b = document.createElement('button');
    b.textContent = view.label;
    b.title = 'Key ' + (i + 1);
    b.onclick = () => { go(view); b.blur(); };
    $('views').appendChild(b);
  });
  $('top').onclick = () => { setTop(!top); $('top').blur(); };
  $('size').onclick = () => { setSizes(!showSizes); $('size').blur(); };
  for (const room of LAYOUT.rooms) $('goto').add(new Option(room.name, room.name));
  $('goto').onchange = () => {
    go(LAYOUT.rooms.find(r => r.name === $('goto').value));
    $('goto').value = '';
    $('goto').blur();
  };

  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = topCamera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    topCamera.updateProjectionMatrix();
    placeTopCamera();
  }
  addEventListener('resize', resize);

  function screenPos(x, y, el) {
    const v = new THREE.Vector3(x * S, 0, y * S).project(topCamera);
    el.style.left = (v.x + 1) / 2 * innerWidth + 'px';
    el.style.top = (1 - v.y) / 2 * innerHeight + 'px';
    return el;
  }

  let last = performance.now();
  function frame(now) {
    step(Math.min(0.05, (now - last) / 1000));
    last = now;
    camera.position.set(me.x * S, H.eye, me.y * S);
    camera.rotation.set(me.pitch, me.yaw, 0);
    const room = PLAN.rooms.find(({ r }) => me.x >= r[0] && me.x <= r[2] && me.y >= r[1] && me.y <= r[3]);
    if (room) $('room').textContent = room.name;
    if (top) {
      for (const { el, room: rm } of labels) screenPos((rm.r[0] + rm.r[2]) / 2, (rm.r[1] + rm.r[3]) / 2, el);
      screenPos(me.x, me.y, $('marker')).style.transform = `translate(-50%, -50%) rotate(${-me.yaw}rad)`;
    }
    renderer.render(scene, top ? topCamera : camera);
    if (showSizes) drawSizes();
    requestAnimationFrame(frame);
  }

  resize();
  go(LAYOUT.rooms[0]);

  // index.html?view=A or ?view=top opens straight there (handy for sharing and checking).
  const wanted = params.get('view');
  if (wanted) {
    const view = PLAN.views.find(v => v.id === wanted) || LAYOUT.rooms.find(r => r.name === wanted);
    if (view) go(view);
    if (wanted === 'top') setTop(true);
    $('help').hidden = true;
  }
  if (params.has('sizes')) setSizes(true);
  window.walk = { me, step, keys, renderer };
  requestAnimationFrame(frame);
})();
