// Run with: node test.js
// Checks the furniture actually fits and the flat can still be walked.
const assert = require('assert');
const LAYOUT = require('./layout.js');
const G = require('./geometry.js');

const { plan, solid } = LAYOUT;
const S = plan.PX_PER_FT;
const world = G.build(plan);
const problems = [];
const name = i => `${i.t} [${i.r}]`;
const overlap = (a, b, slack = 0.03) =>
  Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > slack && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > slack;
const walls = world.wallRects.map(r => r.map(v => v / S));
const counters = plan.counters.map(c => c.r.map(v => v / S));

solid.forEach((a, i) => {
  if (walls.some(w => overlap(a.r, w))) problems.push('in a wall: ' + name(a));
  if (counters.some(c => overlap(a.r, c))) problems.push('in a kitchen counter: ' + name(a));
  for (const b of solid.slice(i + 1))
    if (!(a.group && a.group === b.group) && overlap(a.r, b.r)) problems.push(`collide: ${name(a)} / ${name(b)}`);
});

// Standing room in front of the things you have to use.
const NEEDS = { wardrobe: 1.5, fridge: 2, handBasin: 1.5, basin: 1, wc: 1.2, tvUnit: 1, lowSink: 1.5, nicheDesk: 1.5,
  applianceCounter: 2, laundry: 2, smallCabinet: 1, showcase: 1.5, pantry: 1.5 };
for (const a of solid.filter(i => NEEDS[i.t])) {
  const [x0, z0, x1, z1] = a.r, d = NEEDS[a.t];
  const front = { n: [x0, z0 - d, x1, z0], s: [x0, z1, x1, z1 + d], w: [x0 - d, z0, x0, z1], e: [x1, z0, x1 + d, z1] }[a.f];
  for (const w of walls) if (overlap(front, w, 0.1)) problems.push('wall right in front of ' + name(a));
  for (const b of solid) if (b !== a && b.t !== 'doorLeaf' && !(a.group && a.group === b.group) && overlap(front, b.r, 0.1))
    problems.push(`${name(b)} blocks the front of ${name(a)}`);
}

// Walk the whole flat.
const STEP = 3;
const start = LAYOUT.rooms[0].at.map(Math.round);
const key = (x, y) => x + ',' + y;
const seen = new Set([key(...start)]);
const queue = [start];
while (queue.length) {
  const [x, y] = queue.pop();
  for (const [dx, dy] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
    const nx = x + dx, ny = y + dy;
    assert(nx > 55 && nx < 1645 && ny > -2255 && ny < 1655, `walked out of the flat at ${nx},${ny}`);
    if (seen.has(key(nx, ny)) || world.blocked(nx, ny)) continue;
    seen.add(key(nx, ny));
    queue.push([nx, ny]);
  }
}
const reached = [...seen].map(k => k.split(',').map(Number));
for (const room of plan.rooms)
  if (!reached.some(([x, y]) => x > room.r[0] && x < room.r[2] && y > room.r[1] && y < room.r[3]))
    problems.push('cannot walk into ' + room.name);
for (const v of LAYOUT.rooms)
  if (!reached.some(([x, y]) => Math.hypot(x - v.at[0], y - v.at[1]) < 8)) problems.push('jump spot blocked: ' + v.name);
for (const v of plan.views) if (world.blocked(...v.at)) problems.push('photo spot inside something: ' + v.id);

assert.deepStrictEqual(problems, []);
console.log(`ok: ${LAYOUT.items.length} items placed, nothing collides, every room reachable`);

// Size labels, in feet and inches.
const Sizes = require('./sizes.js');
assert.strictEqual(Sizes.ft(2.5), '2\'6"');
assert.strictEqual(Sizes.ft(6), "6'");
assert.strictEqual(Sizes.ft(0.999), "1'");
assert.strictEqual(Sizes.ft(0.5), '6"');
const sized = Sizes.list(LAYOUT);
const DECOR = ['doorLeaf', 'curtain', 'fan', 'pendant', 'art', 'plant', 'shelf', 'rug', 'riceCooker', 'waterFilter', 'shower', 'geyser'];
for (const item of LAYOUT.items.filter(i => !DECOR.includes(i.t)))
  assert(sized.some(s => s.item === item), 'no size label for ' + name(item));
for (const s of sized) assert(s.name && s.full && !/NaN|undefined/.test(s.full + s.plan), 'bad label: ' + JSON.stringify([s.name, s.full]));
const find = n => sized.find(s => s.name === n);
assert.strictEqual(find('King bed').full, '6\' W × 7\'1" L × 3\'4" H');
assert.strictEqual(find('Bar counter').full, '5\' L × 1\'8" D × 3\'6" H');
assert.strictEqual(find('TV').plan, '72" screen');
console.log(`ok: ${sized.length} size labels`);
