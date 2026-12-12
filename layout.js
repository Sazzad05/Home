// The interior design: what goes where. All numbers here are FEET
// (x left to right on the drawing, z top to bottom).
//   r: footprint [x0, z0, x1, z1]     f: which way the front faces (n s e w on the drawing)
//   solid: false  -> you can walk past/under it (rugs, wall or ceiling items, things on a counter)
//   group         -> items that are meant to tuck into each other (chairs at a table)
(function (root) {
  const P = typeof module !== 'undefined' ? require('./plan.js') : root.PLAN;
  const soft = { solid: false };
  const items = [];
  const add = (t, x0, z0, x1, z1, f = 's', extra = {}) => items.push({ t, r: [x0, z0, x1, z1], f, ...extra });

  // ---------------- Drawing room ----------------
  add('sofa', 23.7, -5.05, 29.9, -2.35, 's', { color: '#d9ccb4', cushion: '#b5652f' });
  add('armchair', 27.6, -0.9, 30.2, 1.7, 'w', { color: '#4f6b5a' });
  add('coffeeTable', 24.6, -1.6, 26.8, 0.4);
  add('rug', 23.0, -3.0, 29.0, 2.0, 's', { ...soft, color: '#a9623f' });
  add('shoeCabinet', 20.35, -3.9, 21.45, -1.75, 'e');
  add('plant', 29.1, 1.85, 30.2, 2.9);
  add('art', 24.6, -5.08, 28.8, -5.0, 's', { ...soft, y: 4.3, h: 2.3, seed: 3 });
  add('curtain', 30.0, -3.9, 30.25, -3.05, 'w', soft);
  add('curtain', 30.0, 1.5, 30.25, 2.35, 'w', soft);
  add('fan', 23.3, -2.9, 27.3, 1.1, 's', soft);

  // ---------------- Dining ----------------
  // along the stair wall, left to right: wash basin, appliance counter, fridge
  add('handBasin', 11.15, 2.52, 12.75, 3.65, 's');
  add('applianceCounter', 12.95, 2.52, 17.05, 4.12, 's');
  add('fridge', 17.15, 2.52, 19.38, 4.62, 's');
  add('art', 13.2, 2.52, 16.8, 2.6, 's', { ...soft, y: 4.7, h: 1.9, seed: 8 });
  // table and chairs: no end chair on the kitchen side, so the way past the bar stays open
  add('diningTable', 14.2, 7.9, 18.8, 10.7, 's', { group: 'dine' });
  for (const x of [14.75, 16.95]) {
    add('chair', x, 6.6, x + 1.3, 8.05, 's', { group: 'dine' });
    add('chair', x, 10.55, x + 1.3, 12.0, 'n', { group: 'dine' });
  }
  add('chair', 18.65, 8.65, 20.1, 9.95, 'w', { group: 'dine' });
  add('pendant', 15.5, 8.8, 17.5, 9.8, 's', { ...soft, drop: 6.3 });

  // ---------------- Family living ----------------
  add('sofa', 21.6, 7.6, 27.4, 10.2, 's', { color: '#6d7f8e', cushion: '#e0b450' });
  add('coffeeTable', 23.5, 11.0, 25.5, 12.2);
  add('rug', 21.4, 9.9, 27.6, 13.6, 's', { ...soft, color: '#c9b48d' });
  add('tvUnit', 20.4, 13.65, 27.6, 15.03, 'n');
  add('tv', 21.38, 14.88, 26.62, 15.05, 'n', { ...soft, y: 2.3 });
  add('plant', 27.75, 13.7, 28.4, 14.6);
  add('plant', 29.05, 5.6, 30.2, 6.8);
  add('plant', 29.05, 11.4, 30.2, 12.8);
  add('curtain', 28.6, 5.6, 28.95, 6.7, 'w', soft);
  add('curtain', 28.6, 11.9, 28.95, 13.0, 'w', soft);
  add('fan', 21.8, 9.0, 25.8, 13.0, 's', soft);

  // ---------------- Kitchen ----------------
  add('hob', 5.6, 12.3, 7.8, 13.4, 'n', soft);
  add('hood', 5.5, 12.45, 7.9, 13.46, 'n', soft);
  add('wallUnit', 4.5, 12.55, 5.45, 13.46, 'n', soft);
  add('wallUnit', 7.95, 12.55, 9.1, 13.46, 'n', soft);
  add('wallUnit', 1.55, 14.0, 4.4, 15.05, 'n', soft);
  add('wallUnit', 9.15, 14.0, 10.5, 15.05, 'n', soft);
  add('sink', 1.75, 9.5, 3.1, 11.8, 'e', soft);
  add('riceCooker', 1.8, 13.6, 2.9, 14.7, 'n', soft);
  add('waterFilter', 9.3, 14.0, 10.3, 14.95, 'n', soft);
  add('stool', 12.35, 10.6, 13.45, 11.7, 'w');
  add('stool', 12.35, 13.0, 13.45, 14.1, 'w');
  add('pendant', 11.1, 10.8, 11.8, 11.5, 's', { ...soft, drop: 6.6 });
  add('pendant', 11.1, 13.2, 11.8, 13.9, 's', { ...soft, drop: 6.6 });
  add('lowSink', 1.65, 2.65, 3.45, 4.0, 's');
  add('shelf', 1.6, 2.55, 3.5, 3.25, 's', { ...soft, y: 5 });

  // ---------------- Bed Room 3 (guest) ----------------
  add('bed', 23.9, -13.95, 28.9, -7.25, 's', { sheet: '#efe9df', throw_: '#b86b4b' });
  add('sideTable', 29.05, -13.9, 30.2, -12.8, 's');
  add('wardrobe', 20.35, -14.35, 22.15, -9.9, 'e');
  add('art', 24.6, -14.39, 28.2, -14.31, 's', { ...soft, y: 4.6, h: 2, seed: 5 });
  add('curtain', 30.0, -13.2, 30.25, -12.35, 'w', soft);
  add('curtain', 30.0, -7.7, 30.25, -6.85, 'w', soft);
  add('shelf', 25.0, -6.35, 29.0, -5.6, 'n', { ...soft, y: 4.6 });
  add('fan', 23.3, -12.0, 27.3, -8.0, 's', soft);

  // ---------------- Bed Room 2 ----------------
  add('bed', 1.55, 18.5, 8.35, 23.5, 'e', { sheet: '#eef1f4', throw_: '#47688c' });
  add('sideTable', 1.6, 17.1, 3.0, 18.35, 'e');
  add('sideTable', 1.6, 23.65, 3.0, 24.9, 'e');
  // recess in the wall: table standing 6" proud of it, cupboard above kept flush
  add('nicheDesk', 4.85, 13.9, 8.66, 15.98, 's', { group: 'niche', proud: 0.5 });
  add('stool', 6.2, 15.55, 7.3, 16.65, 'n', { group: 'niche', low: true });
  add('wardrobe', 11.55, 19.4, 13.52, 25.6, 'w');
  add('smallCabinet', 3.45, 24.95, 5.7, 26.22, 'n');
  add('mirror', 9.3, 15.48, 10.3, 15.55, 's', { ...soft, y: 0.6, h: 5.4 });
  add('curtain', 1.57, 17.6, 1.82, 18.45, 'e', soft);
  add('curtain', 1.57, 23.3, 1.82, 24.15, 'e', soft);
  add('ac', 1.55, 19.6, 2.35, 22.4, 'e', { ...soft, y: 7.5 });
  add('fan', 5.5, 19.0, 9.5, 23.0, 's', soft);
  add('gardenChair', 8.7, 28.6, 10.3, 30.2, 'e');
  add('plant', 10.55, 29.35, 11.55, 30.3);

  // ---------------- Master bedroom ----------------
  add('bed', 22.7, 15.52, 28.7, 22.6, 's', { sheet: '#f4f0e8', throw_: '#2f5d5a', king: true });
  add('sideTable', 21.4, 15.55, 22.65, 16.8, 's');
  add('sideTable', 28.75, 15.55, 30.1, 16.85, 's');
  add('bench', 24.0, 22.85, 27.4, 23.9, 's');
  add('wardrobe', 18.45, 22.9, 20.45, 26.6, 'e');
  add('dresser', 28.9, 23.6, 30.25, 25.6, 'w', { group: 'dress' });
  add('stool', 27.75, 24.05, 28.85, 25.15, 'e', { group: 'dress', low: true });
  add('rug', 21.8, 19.0, 29.6, 25.0, 's', { ...soft, color: '#cdbfa6' });
  add('art', 23.8, 15.48, 27.6, 15.56, 's', { ...soft, y: 4.7, h: 2, seed: 11 });
  add('curtain', 30.0, 17.9, 30.25, 18.75, 'w', soft);
  add('curtain', 30.0, 23.3, 30.25, 24.15, 'w', soft);
  add('curtain', 19.3, 26.25, 21.3, 26.5, 'n', soft);
  add('curtain', 26.4, 26.25, 28.4, 26.5, 'n', soft);
  add('ac', 29.45, 19.6, 30.25, 22.4, 'w', { ...soft, y: 7.5 });
  add('fan', 23.7, 20.0, 27.7, 24.0, 's', soft);
  add('gardenChair', 21.4, 27.7, 23.2, 29.5, 'e');
  add('gardenChair', 25.2, 27.7, 27.0, 29.5, 'w');
  add('gardenTable', 23.5, 27.9, 24.9, 29.3);
  add('plant', 18.6, 29.0, 19.8, 30.15);
  add('plant', 29.0, 29.0, 30.15, 30.15);

  // ---------------- Bedroom lobby ----------------
  add('laundry', 14.05, 18.1, 17.95, 19.92, 'n');   // washing machine, cupboard above

  // ---------------- Bathrooms ----------------
  add('wc', 4.0, 3.7, 6.2, 5.2, 'e');                  // toilet 3
  add('basin', 6.9, 2.55, 8.4, 3.8, 's');
  add('shower', 4.0, 2.55, 5.0, 3.3, 's', soft);
  add('wc', 1.6, 28.0, 3.8, 29.5, 'e');                // toilet 2
  add('basin', 5.1, 29.25, 6.6, 30.48, 'n');
  add('shower', 1.55, 26.75, 2.55, 27.5, 'e', soft);
  add('geyser', 1.55, 29.3, 2.55, 30.45, 'e', { ...soft, y: 7.6 });
  add('basin', 14.05, 20.5, 15.45, 22.2, 'e');         // master toilet
  add('shower', 14.05, 24.0, 15.05, 24.8, 'e', soft);
  add('wc', 15.25, 26.4, 16.75, 28.6, 'n');
  add('geyser', 14.05, 27.4, 15.1, 28.5, 'e', { ...soft, y: 7.6 });

  // ---------------- Door leaves, standing open as drawn on the plan ----------------
  for (const [x0, z0, x1, z1] of [
    [20.47, -8.5, 20.65, -5.58], [8.5, 6.17, 10.64, 6.35], [10.65, 15.55, 13.5, 15.72],
    [18.45, 15.55, 21.35, 15.72], [15.85, 20.45, 17.95, 20.62], [7.9, 26.72, 8.07, 28.7],
  ]) add('doorLeaf', x0, z0, x1, z1, x1 - x0 > z1 - z0 ? 's' : 'e');
  add('doorLeaf', 20.35, 1.65, 23.35, 1.82, 's', { main: true });

  // ================ Flat B ================
  // No site photos or tile choices for this flat, so these are all the designer's picks.

  // ---------------- B: living and dining ----------------
  add('sofa', 10.2, -18.8, 15.2, -16.3, 's', { color: '#b9b2a4', cushion: '#47688c' });
  add('rug', 10.2, -16.6, 15.2, -14.6, 's', { ...soft, color: '#54708a' });
  add('tvUnit', 9.4, -14.75, 15.6, -13.52, 'n');
  add('tv', 10.6, -13.67, 14.4, -13.52, 'n', { ...soft, y: 2.4 });
  add('diningTable', 10.4, -24.2, 13.8, -21.6, 's', { group: 'dineB' });
  for (const x of [10.6, 12.3]) {
    add('chair', x, -25.45, x + 1.3, -24.05, 's', { group: 'dineB' });
    add('chair', x, -21.75, x + 1.3, -20.35, 'n', { group: 'dineB' });
  }
  add('pendant', 11.1, -23.4, 13.1, -22.4, 's', { ...soft, drop: 6.3 });
  add('art', 9.6, -26.17, 13.4, -26.09, 's', { ...soft, y: 4.4, h: 2.2, seed: 4 });
  add('showcase', 18.2, -21.5, 19.48, -17.5, 'w');
  add('shoeCabinet', 18.4, -16.1, 19.48, -14.2, 'w');
  add('plant', 7.75, -26.1, 8.8, -25.0);
  add('fan', 10.2, -25.0, 14.2, -21.0, 's', soft);
  add('fan', 10.8, -19.0, 14.8, -15.0, 's', soft);

  // ---------------- B: kitchen ----------------
  add('sink', 1.65, -19.2, 3.05, -16.9, 'e', soft);
  add('hob', 1.75, -12.8, 2.95, -10.6, 'e', soft);
  add('wallUnit', 1.5, -16.3, 2.6, -13.5, 'e', soft);
  add('wallUnit', 1.5, -9.9, 2.6, -6.95, 'e', soft);
  add('riceCooker', 1.8, -15.5, 2.9, -14.4, 'e', soft);
  add('waterFilter', 1.8, -8.6, 2.8, -7.6, 'e', soft);
  add('pantry', 6.1, -16.9, 7.21, -13.6, 'w');
  add('fridge', 3.5, -9.1, 5.75, -6.95, 'n');

  // ---------------- B: master bedroom and veranda ----------------
  add('bed', 22.2, -37.3, 28.2, -30.6, 's', { sheet: '#f4f0e8', throw_: '#8d5f66', king: true });
  add('sideTable', 20.95, -37.3, 22.15, -36.05, 's');
  add('sideTable', 28.25, -36.85, 29.4, -35.6, 's');
  add('wardrobe', 22.0, -28.6, 30.25, -26.62, 'n');
  add('dresser', 28.9, -34.0, 30.25, -32.0, 'w', { group: 'dressB' });
  add('stool', 28.25, -33.5, 29.35, -32.4, 'e', { group: 'dressB', low: true });
  add('rug', 21.3, -34.0, 29.1, -29.4, 's', { ...soft, color: '#d5c3b4' });
  add('curtain', 21.55, -37.3, 22.05, -37.05, 's', soft);
  add('curtain', 26.9, -37.3, 27.4, -37.05, 's', soft);
  add('ac', 29.45, -31.6, 30.25, -28.8, 'w', { ...soft, y: 7.5 });
  add('fan', 23.2, -33.5, 27.2, -29.5, 's', soft);
  add('gardenChair', 23.0, -40.6, 24.8, -38.8, 'e');
  add('gardenChair', 26.8, -40.6, 28.6, -38.8, 'w');
  add('gardenTable', 25.1, -40.4, 26.5, -39.0);
  add('plant', 29.0, -41.4, 30.15, -40.25);

  // ---------------- B: bed room 2 and its veranda ----------------
  add('bed', 1.55, -34.5, 8.3, -29.5, 'e', { sheet: '#eef1f4', throw_: '#6f7f4e' });
  add('sideTable', 1.6, -35.9, 3.0, -34.6, 'e');
  add('sideTable', 1.6, -29.4, 3.0, -28.1, 'e');
  add('wardrobe', 11.55, -36.5, 13.52, -30.4, 'w');
  add('desk', 4.0, -27.85, 6.6, -26.62, 'n', { group: 'deskB' });
  add('chair', 4.6, -29.25, 5.95, -27.85, 's', { group: 'deskB' });
  add('mirror', 9.0, -37.33, 10.0, -37.26, 's', { ...soft, y: 0.6, h: 5.4 });
  add('curtain', 1.57, -35.3, 1.82, -34.45, 'e', soft);
  add('curtain', 1.57, -29.55, 1.82, -28.7, 'e', soft);
  add('ac', 1.55, -33.4, 2.35, -30.6, 'e', { ...soft, y: 7.5 });
  add('fan', 5.5, -34.0, 9.5, -30.0, 's', soft);
  add('gardenChair', 11.6, -40.6, 13.2, -39.0, 'w');
  add('plant', 8.7, -41.4, 9.8, -40.3);

  // ---------------- B: bed room 3 ----------------
  add('bed', 24.0, -21.55, 29.0, -14.85, 'n', { sheet: '#efe9df', throw_: '#c2853c' });
  add('sideTable', 29.1, -16.1, 30.2, -14.85, 'n');
  add('wardrobe', 19.97, -21.0, 21.97, -16.0, 'e');
  add('desk', 25.0, -26.15, 28.0, -24.9, 's', { group: 'deskB3' });
  add('chair', 25.8, -24.9, 27.15, -23.5, 'n', { group: 'deskB3' });
  add('art', 24.6, -14.88, 28.2, -14.8, 'n', { ...soft, y: 4.6, h: 2, seed: 9 });
  add('curtain', 30.0, -24.4, 30.25, -23.55, 'w', soft);
  add('curtain', 30.0, -18.7, 30.25, -17.85, 'w', soft);
  add('fan', 23.3, -23.0, 27.3, -19.0, 's', soft);

  // ---------------- B: bathrooms ----------------
  add('squatPan', 2.2, -25.9, 3.6, -23.5, 's', soft);   // toilet 3, as drawn on the plan
  add('basin', 5.2, -26.15, 6.7, -24.9, 's');
  add('shower', 1.55, -22.3, 2.55, -21.5, 'e', soft);
  add('wc', 1.9, -41.72, 3.4, -39.5, 's');              // toilet 2
  add('basin', 5.9, -41.72, 7.4, -40.5, 's');
  add('shower', 1.55, -39.0, 2.55, -38.2, 'e', soft);
  add('geyser', 1.55, -40.2, 2.55, -39.1, 'e', { ...soft, y: 7.6 });
  add('wc', 15.3, -39.78, 16.8, -37.6, 's');            // master toilet
  add('basin', 14.05, -33.4, 15.45, -31.8, 'e');
  add('shower', 14.05, -36.0, 15.05, -35.2, 'e', soft);
  add('geyser', 14.05, -39.6, 15.1, -38.5, 'e', { ...soft, y: 7.6 });

  // ---------------- B: door leaves ----------------
  for (const [x0, z0, x1, z1] of [
    [16.18, -16.7, 16.35, -13.55], [19.97, -26.02, 22.8, -25.85], [5.2, -20.7, 7.2, -20.53],
    [6.0, -38.0, 8.08, -37.83], [10.65, -26.9, 13.5, -26.73], [18.45, -26.9, 21.35, -26.73],
    [15.9, -31.6, 17.95, -31.43],
  ]) add('doorLeaf', x0, z0, x1, z1, x1 - x0 > z1 - z0 ? 's' : 'e');

  // Paint and tile zones, in drawing pixels like plan.js.
  const zones = [
    { key: 'wall', r: [258, 743, 465, 828] },   // bed 2 recess: painted, not kitchen tile
    { key: 'tileKitchen', r: [82, 368, 593, 540] }, { key: 'tileKitchen', r: [82, 540, 565, 805] },
    { key: 'tileKitchen', r: [82, 135, 190, 368] }, { key: 'tileKitchen', r: [593, 135, 605, 368] },
    { key: 'tileToilet3', r: [213, 135, 570, 343] },
    { key: 'tileToilet2', r: [82, 1428, 433, 1632] },
    { key: 'tileMaster', r: [750, 1092, 962, 1532] },
    // accent walls: a thin strip in front of the wall, plus the way the wall faces
    { key: 'sage', r: [1087, -272, 1620, -262], n: [0, 0, 1] },
    { key: 'terracotta', r: [1087, -770, 1620, -740], n: [0, 0, 1] },
    { key: 'tileKitchen', r: [593, 135, 1061, 145], n: [0, 0, 1] },  // wall behind basin, counter, fridge
    { key: 'ochre', r: [605, 135, 1061, 145], n: [0, 0, 1] },        // shows above the tile
    { key: 'tileKitchen', r: [565, 795, 750, 805], n: [0, 0, -1], full: true }, // wall at the end of the bar
    { key: 'deepTeal', r: [962, 775, 1525, 805], n: [0, 0, -1] },
    { key: 'blue', r: [82, 828, 92, 1405], n: [1, 0, 0] },
    { key: 'teal', r: [985, 828, 1620, 838], n: [0, 0, 1] },
    // Flat B
    { key: 'tileKitchen', r: [80, -1072, 387, -370] },
    { key: 'tileToilet3', r: [80, -1400, 387, -1098] },
    { key: 'tileToilet2', r: [80, -2233, 433, -2020] },
    { key: 'tileMaster', r: [750, -2130, 962, -1680] },
    { key: 'navy', r: [410, -733, 865, -723], n: [0, 0, -1] },
    { key: 'olive', r: [410, -1400, 750, -1390], n: [0, 0, 1] },
    { key: 'rose', r: [985, -1997, 1620, -1987], n: [0, 0, 1] },
    { key: 'olive', r: [80, -1997, 90, -1422], n: [1, 0, 0] },
    { key: 'clay', r: [1067, -803, 1620, -793], n: [0, 0, -1] },
  ];

  const rooms = [
    ['Entrance', [21, 0], [29, 0]],
    ['Drawing room', [21.2, 2.4], [28, -3.5]],
    ['Family living', [27.6, 6.0], [21, 14]],
    ['Dining', [21.3, 5.6], [13.5, 9]],
    ['Basin and counter', [12.2, 6.2], [17.5, 2.6]],
    ['Washing machine', [16, 13.3], [16, 20]],
    ['Kitchen', [9.2, 9.5], [2, 13]],
    ['Bar counter', [16.5, 13.5], [8, 10]],
    ['Toilet 3', [9.8, 5.6], [5, 3]],
    ['Guest room', [22.6, -6.4], [28, -12]],
    ['Bed room 2', [12.3, 17.0], [3, 23]],
    ['Bed room 2 table', [10.4, 17.7], [5.6, 14.3]],
    ['Toilet 2', [6.9, 27.4], [2, 29.8]],
    ['Master bed', [19.6, 19.5], [28, 20]],
    ['Master toilet', [17.0, 21.6], [15, 28]],
    ['Master veranda', [20.6, 28.2], [29, 28.6]],
    ['B: Living room', [17.4, -18.4], [9, -16]],
    ['B: Dining', [16.4, -23.0], [9, -22]],
    ['B: Kitchen', [5.0, -18.2], [2.5, -9]],
    ['B: Bed room 3', [21.8, -23.6], [28, -16]],
    ['B: Bed room 2', [12.3, -28.3], [3, -34]],
    ['B: Master bed', [19.8, -30.2], [28, -28]],
    ['B: Toilet 3', [6.3, -22.3], [2.5, -26]],
    ['B: Master veranda', [20.0, -39.6], [29, -39.6]],
  ].map(([name, at, look]) => ({ name, at: at.map(v => v * P.PX_PER_FT), look: look.map(v => v * P.PX_PER_FT) }));

  const solid = items.filter(i => i.solid !== false);
  const furniture = solid.map(i => i.r.map(v => v * P.PX_PER_FT));
  const lobby = f => f[1] >= -723 && f[2] > 325;
  const plan = {
    ...P, zones, furniture,
    floors: [...P.floors, ...P.bareFloors.filter(f => !lobby(f))],
    bareFloors: P.bareFloors.filter(lobby),
    rooms: P.rooms.map(r => ({ ...r, bare: r.name === 'Lobby' })),
    counters: P.counters.map(c => ({ ...c, bare: false })),
    openings: P.openings.map(o => ({ ...o, bare: o.r[0] === 715 })), // the lift keeps no wooden frame
  };
  const LAYOUT = { items, solid, rooms, plan };
  if (typeof module !== 'undefined') module.exports = LAYOUT;
  else root.LAYOUT = LAYOUT;
})(this);
