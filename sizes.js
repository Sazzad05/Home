// Sizes of the furniture as modelled, for the "Sizes" button. Lengths are in feet.
(function (root) {
  function ft(v) {
    const inches = Math.round(v * 12), f = Math.floor(inches / 12), i = inches % 12;
    return (f ? f + "'" : '') + (i || !f ? i + '"' : '');
  }

  // name and height of each piece. Types not listed here (decor) get no label.
  const PIECES = {
    showcase: ['Crockery cabinet', 10], pantry: ['Pantry cabinet', 10], desk: ['Study desk', 2.47], squatPan: ['Squat pan'],
    sofa: ['Sofa (3-seat)', 2.7], armchair: ['Armchair', 2.7], coffeeTable: ['Coffee table', 1.29],
    shoeCabinet: ['Shoe cabinet', 2.7], diningTable: ['Dining table', 2.51], chair: ['Dining chair', 3.25],
    tvUnit: ['TV cabinet', 1.65], tv: ['TV', 0], stool: ['Bar stool', 2.63], bed: ['Double bed', 3.3],
    sideTable: ['Side table', 1.7], wardrobe: ['Wardrobe', 10], nicheDesk: ['Table', 2.54],
    smallCabinet: ['Small cabinet', 2.74], mirror: ['Mirror', 0], dresser: ['Dressing table', 2.4],
    bench: ['Bench', 1.52], ac: ['AC', 0.95], gardenChair: ['Veranda chair', 2.85], gardenTable: ['Veranda table', 1.86],
    fridge: ['Fridge', 6], handBasin: ['Wash basin unit', 2.42], applianceCounter: ['Appliance counter', 2.87],
    laundry: ['Washing machine', 2.85], hob: ['Stove'], hood: ['Stove hood'], wallUnit: ['Wall cabinet'],
    sink: ['Kitchen sink'], lowSink: ['Low sink', 1.45], basin: ['Wash basin', 2.35], wc: ['WC'],
  };
  // where the label floats, for things that do not stand on the floor
  const FLOAT = { tv: 4, mirror: 4.5, ac: 7.9, hob: 3.2, hood: 5.9, wallUnit: 6, sink: 3.2 };

  const text = (w, d, h, long) => ({
    plan: `${ft(w)} × ${ft(d)}`,
    full: `${ft(w)} W × ${ft(d)} ${long ? 'L' : 'D'}` + (h ? ` × ${ft(h)} H` : ''),
  });

  function list(layout) {
    const { H, PX_PER_FT: S } = layout.plan;
    const out = [];
    const add = (name, x, y, z, size, item) =>
      out.push({ name, at: [x, y, z], r: item ? item.r : [x, z, x, z], item, ...size });

    for (const item of layout.items) {
      if (!PIECES[item.t]) continue;
      let [name, h] = PIECES[item.t];
      const [x0, z0, x1, z1] = item.r;
      const sideways = item.f === 'e' || item.f === 'w';
      let w = sideways ? z1 - z0 : x1 - x0, d = sideways ? x1 - x0 : z1 - z0;
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      const y = FLOAT[item.t] || Math.min(h || 3, 4.5) + 0.3;
      if (item.king) name = 'King bed';
      if (item.low) { name = 'Stool'; h = 1.63; }
      if (item.t === 'chair') w = d = Math.min(w, d) - 0.05;
      if (item.t === 'gardenChair') w = d = Math.min(w, d) - 0.1;
      if (item.t === 'stool') w = d = Math.min(w, d) * 0.8;
      if (item.t === 'wc') w = 1.3; // the rest of its space is elbow room
      if (item.t === 'wallUnit') h = H.ceiling - 4.7;

      if (item.t === 'tv') {
        const tall = w * 0.56, inches = Math.round(Math.hypot(w, tall) * 12);
        add(name, x, y, z, { plan: `${inches}" screen`, full: `${inches}" screen: ${ft(w)} W × ${ft(tall)} H` }, item);
      } else if (item.t === 'mirror') {
        add(name, x, y, z, { plan: `${ft(w)} wide`, full: `${ft(w)} W × ${ft(item.h)} H` }, item);
      } else if (item.t === 'laundry') {
        add(name, x1 - 1.05, 3.2, z, text(2, d - 0.05, h), item);
        add('Cupboard above', x, 6, z, text(w, 1.2, H.ceiling - 4.7), item);
      } else {
        add(name, x, y, z, text(w, d, h, item.t === 'bed'), item);
        if (item.t === 'nicheDesk') add('Cupboard above', x, 6, z, text(w, d - item.proud, H.ceiling - 4.3), item);
      }
    }

    // the built-in kitchen masonry
    const counter = (name, x, y, z, long, deep, high) => add(name, x, y, z,
      { plan: `${ft(long)} × ${ft(deep)}`, full: `${ft(long)} L × ${ft(deep)} D × ${ft(high)} H` });
    counter('Counter, sink side', 2.4, 3.1, 12.6, (805 - 450) / S, (175 - 82) / S, H.counter);
    counter('Counter, stove side', 7.9, 3.1, 12.8, (527 - 175) / S, (720 - 655) / S, H.counter);
    counter('Counter (B)', 2.4, 3.1, -15.5, (1072 - 370) / S, (172 - 80) / S, H.counter);
    counter('Bar counter', 11.5, 3.8, 12.5, 5, 20 / 12, H.bar); // the plan prints 5'0" x 20"
    return out;
  }

  const Sizes = { ft, list };
  if (typeof module !== 'undefined') module.exports = Sizes;
  else root.Sizes = Sizes;
})(this);
