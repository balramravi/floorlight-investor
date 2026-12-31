/* The casino from the street: a podium around floor 1, a glass storey around floor 2, a roof deck with a pool,
   and a curved hotel tower. Everything is clipped by one level plane, so the building can be wiped away from the top. */
const OUTSIDE = palm => {
  const { M, at, add, RB, Cy, tex, std, bake } = MD, g = new THREE.Group(), cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 60), R = MD.R;
  /* footprints: closed outlines, counter-clockwise seen from below, so walls face outwards. e grows the outline */
  const block = (x0, z0, x1, z1, r) => e => { const p = [], a = x0 - e, b = z0 - e, c = x1 + e, d = z1 + e, q = r + e; for (const [cx, cz, s] of [[c - q, d - q, 0], [c - q, b + q, 1], [a + q, b + q, 2], [a + q, d - q, 3]]) for (let i = 0; i <= 8; i++) { const t = Math.PI / 2 - (s + i / 8) * Math.PI / 2; p.push([cx + Math.cos(t) * q, cz + Math.sin(t) * q]); } return p; };
  const curve = (cx, cz, half, deep, bow) => e => { const p = [], H = half + e, D = deep + e, N = 28; for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N; p.push([cx + t * H, cz + bow * t * t + D]); } for (let i = N; i >= 0; i--) { const t = -1 + 2 * i / N; p.push([cx + t * H, cz + bow * t * t - D]); } return p; };
  /* wall along an outline. uw and uh are the size in metres of one texture tile */
  const wall = (pts, y0, h, m, uw = 1, uh = h) => { const P = [], N = [], U = [], I = []; let L = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .001) continue; const k = P.length / 3; for (const [q, u] of [[a, L], [b, L + l]]) for (const y of [0, h]) { P.push(q[0], y0 + y, q[1]); N.push(-dz / l, 0, dx / l); U.push(u / uw, y / uh); } I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); L += l; }
    /* round off the shading where the wall only bends a little */
    const F = pts.length, dir = i => { const a = pts[(i + F) % F], b = pts[(i + 1 + F) % F], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }; if (P.length === F * 12) for (let i = 0; i < F; i++) { const c = dir(i), soft = q => { const d = q[0] * c[0] + q[1] * c[1]; if (d < .93) return c; const x = q[0] + c[0], z = q[1] + c[1], l = Math.hypot(x, z); return [x / l, z / l]; }; [soft(dir(i - 1)), soft(dir(i + 1))].forEach((n, j) => { for (const v of [0, 1]) { const k = (i * 4 + j * 2 + v) * 3; N[k] = n[0]; N[k + 2] = n[1]; } }); }
    /* turn the faces if the outline runs the other way */
    let s = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; }); if (s > 0) { for (let i = 0; i < N.length; i++) N[i] *= -1; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return add(g, o, m); };
  const cap = (pts, y, m) => { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), o = new THREE.ShapeGeometry(s); o.rotateX(-Math.PI / 2); o.translate(0, y, 0); return add(g, o, m); };
  const ledge = (pts, y, h, m) => { wall(pts, y, h, m); cap(pts, y + h, m); };

  /* façades: one picture for the day, one that glows at night */
  const lit = [];
  const facade = (w, h, draw, rough, metal) => { const paint = night => tex(w, h, (c) => { const keep = MD.R; draw(c, night); }); const m = new THREE.MeshStandardMaterial({ map: paint(false), emissiveMap: paint(true), emissive: 0xffffff, emissiveIntensity: 0, roughness: rough, metalness: metal, envMapIntensity: 1.2 }); lit.push(m); return m; };
  const warm = ['#ffd89a', '#ffc879', '#ffe6bd', '#f7b765'], die = Array.from({ length: 400 }, () => R());
  /* podium: stone piers with tall bronze windows, 4 bays of 6 m */
  const podM = facade(1024, 256, (c, n) => { c.fillStyle = n ? '#000' : '#d8c6ab'; c.fillRect(0, 0, 1024, 256); for (let i = 0; i < 4; i++) { const x = i * 256; if (!n) { c.fillStyle = 'rgba(110,84,56,.16)'; for (let y = 0; y < 256; y += 32) c.fillRect(x, y, 256, 1.5); c.fillStyle = '#7a5528'; c.fillRect(x + 42, 34, 172, 206); }
      const q = c.createLinearGradient(0, 40, 0, 236); n ? (q.addColorStop(0, '#6b3a14'), q.addColorStop(1, warm[i])) : (q.addColorStop(0, '#5f7f8c'), q.addColorStop(.55, '#2e4650'), q.addColorStop(1, '#1b2a31')); c.fillStyle = q; c.fillRect(x + 48, 40, 160, 194); c.fillStyle = n ? '#000' : '#7a5528'; for (const k of [100, 153]) c.fillRect(x + k, 40, 4, 194); c.fillRect(x + 48, 92, 160, 4); } }, .55, .1);
  /* floor 2: a band of glass with slim bronze fins */
  const midM = facade(1024, 256, (c, n) => { c.fillStyle = n ? '#000' : '#e6dccb'; c.fillRect(0, 0, 1024, 256); for (let i = 0; i < 8; i++) { const x = i * 128, q = c.createLinearGradient(0, 30, 0, 226); n ? (q.addColorStop(0, '#2c1530'), q.addColorStop(1, i % 3 ? '#a8562c' : '#8c2f60')) : (q.addColorStop(0, '#8fb0ba'), q.addColorStop(.5, '#3f5d69'), q.addColorStop(1, '#243840')); c.fillStyle = q; c.fillRect(x, 30, 128, 196); c.fillStyle = n ? '#000' : '#6d4a22'; c.fillRect(x, 30, 6, 196); c.fillRect(x, 128, 128, 3); } }, .3, .25);
  /* tower: 8 rooms across, 5 floors, repeated */
  const towM = facade(2048, 1024, (c, n) => { c.fillStyle = n ? '#000' : '#efe6d8'; c.fillRect(0, 0, 2048, 1024); for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const x = i * 256, y = j * 204.8, d = die[j * 8 + i], on = d < .56; if (!n) { const q = c.createLinearGradient(0, y + 26, 0, y + 200); q.addColorStop(0, '#7f9ba6'); q.addColorStop(1, '#2c414b'); c.fillStyle = q; } else c.fillStyle = on ? warm[Math.floor(d * 40) % 4] : '#0b0d14'; c.fillRect(x + 20, y + 26, 216, 178);
      c.fillStyle = n ? (on ? '#8a4d1c' : '#000') : '#cdbda6'; const s = 24 + die[90 + j * 8 + i] * 60; c.fillRect(x + 20, y + 26, s, 178); c.fillRect(x + 236 - s * .7, y + 26, s * .7, 178); c.fillStyle = n ? '#000' : '#7a5528'; c.fillRect(x + 126, y + 26, 5, 178); } }, .35, .15);

  const stone = std(0xe9dfd0, .6), deck = new THREE.MeshStandardMaterial({ roughness: .9, map: tex(256, 256, (c) => { c.fillStyle = '#c9bba6'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(90,72,52,.35)'; for (let i = 0; i < 9; i++) c.fillRect(0, i * 32, 256, 2); }) }); deck.map.repeat.set(.25, .25);
  const pod = block(-31, -21, 31, 21, 2.6), up = block(-22, -14, 28, 20, 1), Y1 = 5.6, Y2 = 11.4, tow = curve(3, -8, 20, 5, 4), FL = 3.4, NF = 10, Y3 = Y2 + FL * NF;
  wall(pod(1.5), -.35, Y1 + .35, podM, 24); ledge(pod(1.75), -.35, .55, M.stone); ledge(pod(1.95), Y1 - .35, .5, stone); wall(pod(2), Y1 + .15, .1, M.brass); cap(pod(1.4), Y1 + .16, deck);
  wall(pod(1.5), Y1 + .15, .9, stone); wall(pod(1.1).reverse().map(p => p), Y1 + .15, .9, stone);
  wall(up(.9), Y1, Y2 - Y1, midM, 20); ledge(up(1.5), Y2 - .3, .45, stone); wall(up(1.55), Y2 - .12, .1, M.brass); cap(up(1.2), Y2 + .16, deck);
  /* glass rail round the roof deck */
  { const o = wall(up(1), Y2 + .16, 1.05, M.glass); o.castShadow = false; wall(up(1.03), Y2 + 1.2, .07, M.brass); }
  wall(tow(0), Y2, Y3 - Y2, towM, 32, FL * 5); for (let i = 1; i <= NF; i++) ledge(tow(.55), Y2 + i * FL - .14, .28, stone); ledge(tow(.9), Y3, .9, stone); wall(tow(.95), Y3 + .3, .3, M.brass); ledge(tow(-1.6), Y3 + .9, 1.6, std(0xb9ab98, .8));
  /* bronze fins on the podium and piers at the tower ends */
  for (let x = -27; x <= 27; x += 6) if (Math.abs(x) > 6) add(g, at(RB(.32, Y1 + .1, .7, .04), x, Y1 / 2 - .1, 22.7), M.brass); for (let z = -18; z <= 18; z += 6) add(g, at(RB(.7, Y1 + .1, .32, .04), 32.7, Y1 / 2 - .1, z), M.brass);

  /* name on the tower, and over the door */
  const letters = (t, w, h) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, alphaTest: .4, side: THREE.DoubleSide, map: tex(2048, Math.round(2048 * h / w), (c, a, b) => { c.clearRect(0, 0, a, b); c.fillStyle = '#fff'; c.font = `600 ${b * .74}px "Bodoni Moda",Didot,Georgia`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, a / 2, b * .54); }) });
  const nameM = letters('The Juniper', 26, 5.6), name2M = letters('CASINO', 15, 3); add(g, at(new THREE.PlaneGeometry(26, 5.6), 3, Y3 + 4.4, -2.6), nameM, false); for (let x = -8; x <= 14; x += 4.4) add(g, at(Cy(.09, 2.6), x, Y3 + 1.6, -2.8), M.brass); add(g, at(new THREE.PlaneGeometry(15, 3), 3, 8.3, 21.15), name2M, false);

  /* roof deck: pool, loungers, umbrellas, palms, bar hut */
  const water = new THREE.MeshStandardMaterial({ color: 0x2fa7c4, roughness: .06, metalness: .1, emissive: 0x1fb4dc, emissiveIntensity: .12 }), cloth = std(0xf3ead9, .9), red = std(0x8a1f47, .85), D = Y2 + .16;
  const oval = block(-9, 8.2, 11, 14.4, 3); ledge(oval(.55), D, .22, M.stone); cap(oval(0), D + .24, water);
  for (let i = 0; i < 9; i++) { const x = -9 + i * 2.5; add(g, at(RB(.75, .16, 1.9, .05), x, D + .35, 17.2), cloth); add(g, at(RB(.75, .12, .7, .04), x, D + .62, 16.35, -.7), cloth); if (i % 2 === 0) { add(g, at(Cy(.04, 2.3), x + 1.2, D + 1.15, 17), M.brass); add(g, at(new THREE.ConeGeometry(1.35, .55, 10), x + 1.2, D + 2.4, 17), i % 4 ? cloth : red); } }
  add(g, at(RB(5, .2, 3.4, .05), 21, D + 2.9, 10), stone); add(g, at(RB(4.2, 1.1, .7, .05), 21, D + .55, 11), M.wood); for (const x of [18.8, 23.2]) for (const z of [8.7, 11.3]) add(g, at(Cy(.09, 2.8), x, D + 1.4, z), M.brass); add(g, at(new THREE.PlaneGeometry(4.6, .08), 21, D + 2.78, 11.72), M.lamp, false);
  const solid = bake(g); g.clear(); g.add(solid);
  for (const [x, z] of [[-19.5, 17], [-19.5, 9], [-14, 13], [14.5, 14], [25, 17], [25.4, 5], [15, 6.2], [-13, 6]]) { const p = palm.clone(); p.position.set(x, D, z); p.rotation.y = x; g.add(p); }
  /* own copies of every material, so only the outside is clipped */
  const own = new Map(); g.traverse(o => { if (!o.isMesh) return; if (!own.has(o.material)) { const m = lit.includes(o.material) || o.material === nameM || o.material === name2M || o.material === water ? o.material : o.material.clone(); m.clippingPlanes = [cut]; m.clipShadows = true; own.set(o.material, m); } o.material = own.get(o.material); });
  /* the edge of each floor once the building is open: the outer wall cut low, with a gap at the front door */
  const edge = (outline, box, e, y, h, gap, m) => { const keep = g.children.slice(); g.clear(); const [x0, z0, x1, z1] = box, ring = (e, i) => { const zf = z1 + e; return [[gap, zf], ...outline(e), [-gap, zf], [-gap, z1 + i], [x0 - i, z1 + i], [x0 - i, z0 - i], [x1 + i, z0 - i], [x1 + i, z1 + i], [gap, z1 + i]]; };
    ledge(ring(e, .04), y, h, m || stone); if (!m) ledge(ring(e + .05, .1), y + h * .5, .12, M.brass); const r = new THREE.Group(); r.add(...g.children.slice()); g.clear(); g.add(...keep); return r; };
  const B1 = [-31, -21, 31, 21], B2 = [-22, -14, 28, 20];
  const edges = { 1: edge(pod, B1, 1.35, -.35, 1.19, 5), 2: edge(up, B2, .75, -1.5, 2.34, .01) };
  /* bright band shown round a floor while it is pointed at */
  const glowM = new THREE.MeshBasicMaterial({ color: 0x12b5f0, toneMapped: false }), halo = { 1: edge(pod, B1, 1.42, .86, .06, .01, glowM), 2: edge(up, B2, .82, .86, .06, .01, glowM) };
  Object.values(halo).forEach(o => { o.visible = false; o.traverse(q => q.castShadow = false); });
  return { edges, halo, group: g, cut, top: Y3 + 8, boxes: [[-32.5, 0, -22.5, 32.5, Y1, 22.5], [-23, Y1, -15, 29, Y2, 21], [-17.5, Y2, -13.5, 23.5, Y3 + 7, 1.5]].map(b => new THREE.Box3(new THREE.Vector3(...b.slice(0, 3)), new THREE.Vector3(...b.slice(3)))),
    night(on) { lit.forEach((m, i) => m.emissiveIntensity = on ? [1.5, 1.4, 1.15][i] : 0); nameM.color.set(on ? 0xffcf7d : 0x8a5a1c); name2M.color.set(on ? 0xffffff : 0xf4dcae); water.emissiveIntensity = on ? .9 : .12; } };
};
