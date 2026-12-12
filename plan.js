// Flat A, Flat B and the common lobby, traced from flat_Moddhomoni_001.png.
// x, y are drawing pixels (measured from the point 430,2500 on the original image).
// PX_PER_FT converts them to feet. Heights (h) are already in feet.
// Rectangles are [x0, y0, x1, y1]; y grows downward on the drawing.
(function (root) {
  const PX_PER_FT = 53.5;

  // Assumed heights (none are given on the drawing).
  const H = { ceiling: 10, door: 7, head: 7, sill: 3, beam: 9, parapet: 1,
              counter: 2.85, bar: 3.5, eye: 5.25 };

  const walls = [
    // Bed Room 3 and drawing room
    [1061, -792, 1645, -770],
    [1061, -792, 1087, 93],
    [1087, -298, 1645, -272],
    [1620, -792, 1645, 208],
    // stair side, toilet 3
    [60, 93, 1061, 135],
    [190, 135, 213, 368],
    [190, 343, 593, 368],
    [570, 135, 593, 343],
    // outer wall on the kitchen / bed 2 side
    [60, 93, 82, 1655],
    // dining veranda
    [1525, 208, 1550, 296],
    [1525, 695, 1550, 785],
    [1550, 180, 1645, 208],
    [1550, 805, 1645, 828],
    // kitchen | bed 2, with the wall cabinet recess on the bed 2 side
    [60, 805, 238, 828],
    [238, 720, 258, 828],
    [238, 720, 488, 743],
    [465, 720, 488, 828],
    [465, 805, 750, 828],
    // bedrooms, small lobby, master toilet
    [725, 805, 750, 1555],
    [962, 805, 985, 1555],
    [725, 1067, 985, 1092],
    [725, 1532, 985, 1555],
    [962, 805, 1645, 828],
    [1620, 805, 1645, 1425],
    // toilet 2
    [60, 1405, 458, 1428],
    [433, 1405, 458, 1655],
    [60, 1632, 458, 1655],
    // columns
    [1040, -740, 1087, -675], [1525, -792, 1592, -748], [1040, 88, 1085, 155],
    [1525, 158, 1592, 208], [110, 93, 180, 135], [110, 785, 180, 830],
    [962, 785, 1028, 830], [1525, 785, 1592, 830], [110, 1380, 180, 1428],
    [937, 1360, 985, 1428], [1525, 1380, 1592, 1428],
  ];

  // Openings cut out of the walls: rectangle, bottom height, top height.
  const door = (x0, y0, x1, y1) => ({ r: [x0, y0, x1, y1], h0: 0, h1: H.door });
  const win = (x0, y0, x1, y1, h0 = H.sill, h1 = H.head, grill = true) =>
    ({ r: [x0, y0, x1, y1], h0, h1, grill });

  const openings = [
    door(1061, -84, 1087, 88),     // Flat A entrance
    door(1095, -298, 1255, -272),  // Bed Room 3
    door(570, 215, 593, 343),      // Toilet 3
    door(725, 840, 750, 995),      // Bed Room 2
    door(962, 840, 985, 995),      // Master Bed
    door(962, 1100, 985, 1215),    // Master Toilet
    door(308, 1405, 430, 1428),    // Toilet 2

    win(1620, -665, 1645, -410),             // Bed Room 3
    win(1620, -165, 1645, 80),               // drawing room
    win(60, 140, 82, 350, 2.5, 8),           // wash and prep area
    win(60, 508, 82, 665, 3.5, 7),           // above the kitchen sink
    win(60, 525, 82, 575, 7.8, 8.4, false),  // two small vents over it
    win(60, 598, 82, 648, 7.8, 8.4, false),
    win(190, 195, 213, 300, 5.5, 7),         // Toilet 3
    win(60, 990, 82, 1245),                  // Bed Room 2
    win(60, 1478, 82, 1580, 5.5, 7),         // Toilet 2
    win(800, 1532, 905, 1555, 5.5, 7),       // Master Toilet
    win(1620, 1005, 1645, 1245),             // Master Bed
  ];

  // Veranda edges: low wall, grill above it, beam on top.
  const rails = [
    [1620, 208, 1645, 805],                              // dining veranda
    [962, 1620, 1645, 1645], [962, 1555, 985, 1620],     // master veranda
    [1620, 1425, 1645, 1620],
    [458, 1632, 750, 1655], [725, 1555, 750, 1632],      // bed 2 veranda
  ];

  const beams = [
    [1525, 208, 1550, 785],   // dining veranda
    [985, 1410, 1620, 1428],  // master veranda
    [82, 1396, 725, 1414],    // bed 2 veranda
    [1085, 165, 1525, 195],   // drawing | dining
    [565, 135, 593, 805],     // over the bar counter
  ];

  // Masonry already on site. The bar counter uses the printed 5'0" length
  // (the drawing shows it longer, which would leave a 1.6 ft way into the kitchen).
  const BAR_Y0 = 805 - 5 * PX_PER_FT;
  const counters = [
    { r: [82, 450, 175, 805], h: H.counter },   // sink side
    { r: [175, 655, 238, 805], h: H.counter },  // stove side
    { r: [238, 655, 488, 720], h: H.counter },
    { r: [488, 655, 527, 805], h: H.counter },
    { r: [527, BAR_Y0, 565, 805], h: H.counter },
    { r: [565, BAR_Y0, 657, 805], h: H.bar },   // bar counter
  ];

  // Doors shown shut (you cannot walk through them).
  const closedDoors = [];

  const floors = [
    [60, 93, 1645, 1555], [60, 1555, 750, 1655],
    [962, 1555, 1645, 1645], [1061, -792, 1645, 93],
  ];

  const rooms = [
    { name: 'Bed Room 3 (Guest)', r: [1087, -770, 1620, -298] },
    { name: 'Drawing Room', r: [1087, -272, 1620, 180] },
    { name: 'Toilet 3', r: [213, 135, 570, 343] },
    { name: 'Wash', r: [82, 135, 190, 368] },
    { name: 'Kitchen', r: [82, 368, 565, 805] },
    { name: 'Dining & Family Living', r: [593, 135, 1525, 805] },
    { name: 'Dining Veranda', r: [1550, 208, 1620, 805] },
    { name: 'Bedroom Lobby', r: [750, 805, 962, 1067] },
    { name: 'Bed Room 2', r: [82, 828, 725, 1405] },
    { name: 'Toilet 2', r: [82, 1428, 433, 1632] },
    { name: 'Bed 2 Veranda', r: [458, 1405, 725, 1632] },
    { name: 'Master Toilet', r: [750, 1092, 962, 1532] },
    { name: 'Master Bed', r: [985, 828, 1620, 1425] },
    { name: 'Master Veranda', r: [985, 1425, 1620, 1620] },
  ];

  // Spots the site photos were taken from, plus the entrance.
  const views = [
    { id: 'In', label: 'Entrance', at: [1125, 5], look: [1500, 250] },
    { id: 'A', label: 'Photo A', at: [800, 785], look: [380, 330] },
    { id: 'B', label: 'Photo B', at: [130, 405], look: [700, 580] },
    { id: 'C', label: 'Photo C', at: [1015, 875], look: [1500, 1330] },
    { id: 'D', label: 'Photo D', at: [690, 1585], look: [430, 900] },
    { id: 'E', label: 'Photo E', at: [700, 875], look: [300, 1350] },
    { id: 'F', label: 'Photo F', at: [1450, 200], look: [800, 620] },
    { id: 'G', label: 'Photo G', at: [1520, 1465], look: [1000, 960] },
  ];

  // ---------------- Flat B, lift, stair and common lobby ----------------
  // "bare" marks parts that stay plain white even in the designed model.
  walls.push(
    // toilet 2, outer wall, bed room 2
    [55, -2255, 455, -2233], [55, -2255, 80, -345], [55, -2020, 455, -1997], [433, -2255, 455, -1997],
    [55, -1422, 750, -1400],
    // master toilet, bedroom lobby
    [725, -2152, 750, -1400], [962, -2152, 985, -1400], [725, -2152, 985, -2130], [725, -1680, 985, -1655],
    // master bed, with its wall to the veranda
    [962, -1422, 1645, -1400], [985, -2022, 1645, -1997], [1620, -2022, 1645, -770],
    // toilet 3, kitchen, bed room 3
    [387, -1400, 410, -720], [55, -1098, 410, -1072], [55, -370, 180, -345],
    [1043, -1400, 1067, -740],
    // lift and Flat B entrance wall
    [325, -723, 1043, -680], [325, -723, 372, -322], [715, -723, 740, -322],
    // stair
    [180, -367, 740, -322], [740, -347, 840, -322], [110, -322, 135, 93],
    // columns
    [110, -2022, 180, -1975], [937, -2022, 985, -1950], [1525, -2022, 1592, -1975],
    [110, -1422, 180, -1380], [962, -1422, 1028, -1377], [1525, -1422, 1592, -1377],
    [110, -367, 180, -322], [325, -723, 395, -655], [670, -723, 740, -655],
    [325, -392, 395, -322], [670, -392, 740, -322],
  );
  openings.push(...[
    door(865, -723, 1040, -680),     // Flat B entrance
    door(433, -2150, 455, -2022),    // toilet 2
    door(725, -1585, 750, -1430),    // bed room 2
    door(962, -1585, 985, -1430),    // master bed
    door(962, -1805, 985, -1680),    // master toilet
    door(985, -2022, 1115, -1997),   // master veranda
    door(387, -1220, 410, -1105),    // toilet 3
    door(387, -1072, 410, -910),     // kitchen
    door(1043, -1400, 1067, -1225),  // bed room 3
    door(715, -590, 740, -465),      // lift

    win(55, -2178, 80, -2078, 5.5, 7),       // toilet 2
    win(55, -1837, 80, -1580),               // bed room 2
    win(55, -1345, 80, -1245, 5.5, 7),       // toilet 3
    win(55, -1040, 80, -885, 3.5, 7),        // kitchen sink
    win(55, -705, 80, -545, 3.5, 7),         // kitchen stove
    win(800, -2152, 905, -2130, 5.5, 7),     // master toilet
    win(1180, -2022, 1437, -1997),           // master bed to veranda
    win(1620, -1835, 1645, -1580),           // master bed
    win(1620, -1260, 1645, -1000),           // bed room 3
    win(110, -165, 135, -65),                // stair
  ].map(o => ({ ...o, bare: true })));
  rails.push(
    [455, -2255, 750, -2232], [725, -2232, 750, -2152],                              // bed 2 veranda
    [962, -2245, 1645, -2222], [962, -2222, 985, -2152], [1620, -2222, 1645, -2022], // master veranda
  );
  counters.push({ r: [80, -1072, 172, -370], h: H.counter, bare: true });
  closedDoors.push([720, -590, 730, -465]); // lift door

  const bareFloors = [
    [55, -2255, 750, -1400], [750, -2152, 962, -1400], [962, -2245, 1645, -1400],
    [55, -1400, 1645, -792], [55, -792, 1061, -723], [55, -723, 325, -322],
    [325, -723, 1061, -322], [840, -322, 1061, 93],
  ];
  // The stair well: seen from the lobby, not walked on.
  const stair = [135, -322, 840, 93];

  rooms.push(...[
    ['Toilet 2 (B)', [80, -2233, 433, -2020]], ['Bed 2 Veranda (B)', [455, -2232, 725, -2022]],
    ['Bed Room 2 (B)', [80, -1997, 725, -1422]], ['Master Toilet (B)', [750, -2130, 962, -1680]],
    ['Bedroom Lobby (B)', [750, -1655, 962, -1422]], ['Master Veranda (B)', [985, -2222, 1620, -2022]],
    ['Master Bed (B)', [985, -1997, 1620, -1422]], ['Toilet 3 (B)', [80, -1400, 387, -1098]],
    ['Kitchen (B)', [80, -1072, 387, -370]], ['Living & Dining (B)', [410, -1400, 1043, -723]],
    ['Bed Room 3 (B)', [1067, -1400, 1620, -792]], ['Lobby', [740, -680, 1043, 93]],
  ].map(([name, r]) => ({ name, r, bare: true })));
  views.push(
    { id: 'Lobby', label: 'Lobby', at: [960, 30], look: [760, -560] },
    { id: 'FlatB', label: 'Flat B', at: [925, -965], look: [520, -1250] },
  );

  const PLAN = { PX_PER_FT, H, walls, openings, rails, beams, counters,
                 closedDoors, floors, bareFloors, stair, rooms, views };
  if (typeof module !== 'undefined') module.exports = PLAN;
  else root.PLAN = PLAN;
})(this);
