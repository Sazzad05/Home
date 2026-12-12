/* global THREE */
// Paint colours and surface patterns, drawn in code so no image files are needed.
(function () {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function canvas(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }

  const matte = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });
  const gloss = (color, extra) => new THREE.MeshPhongMaterial({ color, shininess: 60, specular: 0x050505, ...extra });
  const cache = {};
  const colour = (hex, shiny) => cache[hex + shiny] || (cache[hex + shiny] = (shiny ? gloss : matte)(hex));

  function veins(g, w, h, n, style, width) {
    g.strokeStyle = style;
    for (let v = 0; v < n; v++) {
      let x = rand() * w, y = rand() * h;
      g.lineWidth = width * (0.4 + rand());
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 9; s++) { x += rand() * 60 - 18; y += rand() * 46 - 12; g.lineTo(x, y); }
      g.stroke();
    }
  }

  // Polished marble-look floor: a square of four 32 x 32 inch tiles.
  const marble = canvas(512, 512, (g, w) => {
    g.fillStyle = '#e6e2da'; g.fillRect(0, 0, w, w);
    veins(g, w, w, 22, 'rgba(120,116,108,0.22)', 2);
    veins(g, w, w, 8, 'rgba(165,135,90,0.28)', 1.2);
    g.fillStyle = '#b9b4aa';
    for (const p of [0, 256]) { g.fillRect(p, 0, 2, w); g.fillRect(0, p, w, 2); }
  });

  // 2 ft x 2 ft of small grey anti-slip floor tiles.
  const wetFloor = canvas(256, 256, (g, w) => {
    g.fillStyle = '#8f9092'; g.fillRect(0, 0, w, w);
    for (let n = 0; n < 2500; n++) { g.fillStyle = rand() > 0.5 ? '#a3a4a5' : '#7b7c7f'; g.fillRect(rand() * w, rand() * w, 2, 2); }
    g.fillStyle = '#c8c8c6';
    for (const p of [0, 128]) { g.fillRect(p, 0, 3, w); g.fillRect(0, p, w, 3); }
  });

  const wood = base => canvas(256, 256, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    for (let n = 0; n < 90; n++) {
      g.strokeStyle = rand() > 0.5 ? 'rgba(60,28,8,0.28)' : 'rgba(255,200,140,0.14)';
      g.lineWidth = 1 + rand() * 3;
      const y = rand() * w;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + rand() * 14 - 7, 170, y + rand() * 14 - 7, w, y); g.stroke();
    }
  });

  // Wall tiles. Each canvas covers 2 ft of width and the full tiled height of 7 ft.
  const TW = 256, TH = 896, PX = TH / 7; // px per foot
  const at = ft => TH - ft * PX;          // canvas y for a height above the floor
  const flower = (g, x, y, r, petal, centre, n = 5) => {
    g.fillStyle = petal;
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n;
      g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, r * 0.48, a, 0, 7); g.fill();
    }
    g.fillStyle = centre; g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill();
  };
  const grout = g => { g.fillStyle = 'rgba(120,120,115,0.35)'; for (let ft = 0; ft < 7; ft++) g.fillRect(0, at(ft) - 1, TW, 2); g.fillRect(0, 0, 2, TH); };

  // Kitchen, bar counter and washroom wall: white ribbed with a medallion band.
  const kitchenTile = canvas(TW, TH, g => {
    g.fillStyle = '#e9e8e4'; g.fillRect(0, 0, TW, TH);
    for (let ft = 0.25; ft < 7; ft += 0.42) {
      g.fillStyle = '#fdfdfb'; g.fillRect(0, at(ft) - 5, TW, 5);
      g.fillStyle = '#c3c1bc'; g.fillRect(0, at(ft), TW, 3);
    }
    g.fillStyle = '#efede8'; g.fillRect(0, at(4.75), TW, PX * 0.7);
    for (let x = 0; x <= TW; x += TW / 3) {
      const y = at(4.4);
      g.strokeStyle = '#c2b49a'; g.lineWidth = 2;
      g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke();
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.strokeRect(-20, -20, 40, 40); g.restore();
      flower(g, x, y, 14, '#b0916a', '#e8dcc4', 8);
      flower(g, x + TW / 6, y, 6, '#c2b49a', '#9a8868', 4);
    }
    grout(g);
  });

  // Master toilet: soft waves with a floral ribbon.
  const masterTile = canvas(TW, TH, g => {
    g.fillStyle = '#d9d7d3'; g.fillRect(0, 0, TW, TH);
    for (let n = 0; n < 500; n++) { g.fillStyle = 'rgba(140,135,128,0.18)'; g.beginPath(); g.ellipse(rand() * TW, rand() * TH, 5, 2, rand() * 3, 0, 7); g.fill(); }
    const wave = (ft, lift, x) => at(ft) + lift * Math.sin(x / TW * 2 * Math.PI);
    const line = (ft, lift) => {
      for (const [dy, c, w] of [[0, '#a9a69f', 4], [-5, '#f7f6f3', 4]]) {
        g.strokeStyle = c; g.lineWidth = w; g.beginPath();
        for (let x = 0; x <= TW; x += 4) g.lineTo(x, wave(ft, lift, x) + dy);
        g.stroke();
      }
    };
    for (const ft of [0.7, 1.7, 2.7, 3.4, 5.6, 6.4]) line(ft, 13);
    g.fillStyle = '#ece9e1'; g.beginPath();
    for (let x = 0; x <= TW; x += 4) g.lineTo(x, wave(4.95, 16, x));
    for (let x = TW; x >= 0; x -= 4) g.lineTo(x, wave(4.3, 16, x));
    g.fill();
    for (let n = 0; n < 60; n++) {
      const x = rand() * TW, y = wave(4.62, 16, x) + rand() * 46 - 23;
      g.fillStyle = '#6f7d5c'; g.beginPath(); g.ellipse(x, y, 7, 2.5, rand() * 3, 0, 7); g.fill();
      if (n % 3 === 0) flower(g, x, y, 6, n % 2 ? '#d6b24a' : '#45617e', '#fff3c4');
    }
    line(4.95, 16); line(4.3, 16);
    grout(g);
  });

  // Toilet 3: faceted white with dandelions.
  const toilet3Tile = canvas(TW, TH, g => {
    const sx = TW / 4, sy = 56, pts = [];
    for (let j = 0; j <= TH / sy; j++) for (let i = 0; i <= 4; i++)
      (pts[j] || (pts[j] = []))[i] = [i * sx + (j % 2) * sx / 2 + (i % 4 ? rand() * 20 - 10 : 0), j * sy + rand() * 18 - 9];
    g.fillStyle = '#e6e7e6'; g.fillRect(0, 0, TW, TH);
    for (let j = 0; j < pts.length - 1; j++) for (let i = -1; i < 5; i++) {
      const a = pts[j][(i + 4) % 4], b = pts[j][(i + 5) % 4], c = pts[j + 1][(i + 4) % 4], d = pts[j + 1][(i + 5) % 4];
      const x = i * sx + (j % 2) * sx / 2;
      for (const tri of [[[x, a[1]], [x + sx, b[1]], [x + sx / 2, c[1]]], [[x + sx, b[1]], [x + sx * 1.5, d[1]], [x + sx / 2, c[1]]]]) {
        const v = 214 + Math.floor(rand() * 34);
        g.fillStyle = `rgb(${v},${v + 1},${v})`; g.beginPath(); tri.forEach(p => g.lineTo(...p)); g.fill();
      }
    }
    g.fillStyle = 'rgba(245,246,244,0.9)'; g.fillRect(0, at(5.2), TW, PX * 1.0);
    for (let n = 0; n < 6; n++) {
      const x = 20 + n * TW / 6, y = at(4.95) + (n % 3) * 17, dark = n % 2 ? '#7a4a34' : '#2e2b2a';
      g.strokeStyle = dark; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, at(4.2)); g.quadraticCurveTo(x + 7, (at(4.2) + y) / 2, x, y); g.stroke();
      for (let r = 0; r < 16; r++) {
        const a = r * Math.PI / 8;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.stroke();
        g.fillStyle = dark; g.beginPath(); g.arc(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 2.6, 0, 7); g.fill();
      }
    }
    grout(g);
  });

  // Toilet 2 has no tile chosen yet: a calm sand stone, the designer's suggestion.
  const toilet2Tile = canvas(TW, TH, g => {
    g.fillStyle = '#d3c6b1'; g.fillRect(0, 0, TW, TH);
    veins(g, TW, TH, 40, 'rgba(130,110,85,0.2)', 2);
    g.fillStyle = '#8c7458'; g.fillRect(0, at(4.6), TW, PX * 0.3);
    grout(g);
  });

  const teak = wood('#8a5229');
  window.MATS = {
    colour,
    matte,
    gloss,
    marble: gloss(0xe4e2de, { map: marble }),
    wetFloor: matte(0xffffff, { map: wetFloor }),
    deck: matte(0xffffff, { map: wood('#8d6b4c') }),
    teak: matte(0xffffff, { map: teak }),
    oak: matte(0xffffff, { map: wood('#bb8d5a') }),
    granite: gloss(0x2b2a2c, { shininess: 90, specular: 0x444444 }),
    steel: gloss(0xb9bec2, { shininess: 100, specular: 0x333333 }),
    black: gloss(0x17181a),
    ceramic: gloss(0xf7f8f8, { shininess: 90 }),
    mirror: gloss(0xb8ccd4, { shininess: 150, specular: 0xaaaaaa }),
    glass: new THREE.MeshPhongMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.25, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ color: 0xfff0c9 }),
    walls: {
      wall: matte(0xf1ece2),
      sage: matte(0x93a189),
      terracotta: matte(0xbe7656),
      ochre: matte(0xcb9a57),
      deepTeal: matte(0x3f5f5c),
      blue: matte(0x6c87a3),
      teal: matte(0x477370),
      navy: matte(0x3f5270),
      olive: matte(0x8b8c62),
      rose: matte(0xb07d7c),
      clay: matte(0xb98560),
      tileKitchen: matte(0xffffff, { map: kitchenTile }),
      tileMaster: matte(0xffffff, { map: masterTile }),
      tileToilet3: matte(0xffffff, { map: toilet3Tile }),
      tileToilet2: matte(0xffffff, { map: toilet2Tile }),
    },
  };
})();
