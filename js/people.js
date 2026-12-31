/* The crowd. Each of the 23 models is drawn once for all its copies; the graphics card poses every copy
   from a small table of bone positions, so a hundred people can move at once. */
const CROWD = (() => {
  const raw = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
  const { par, chars, clips } = PEOPLE_DATA, NB = par.length, CAP = 40;
  const START = {}; for (const g of 'fm') { let r = 0; START[g] = {}; for (const c of ['sit', 'idle', 'walk']) { START[g][c] = r; r += clips[g][c].n; } START[g].rows = r; for (const c of ['sit', 'idle', 'walk']) clips[g][c].Q = raw(clips[g][c].q, Int16Array); }

  /* parents must be posed before their children */
  const depth = b => par[b] < 0 ? 0 : 1 + depth(par[b]), ORDER = par.map((_, b) => b).sort((a, b) => depth(a) - depth(b));

  /* bone table: one row per frame, three texels per bone, in metres */
  const table = (c, loc, inv) => { const g = c.g, rows = START[g].rows, out = new Float32Array(NB * 3 * rows * 4), w = par.map(() => new THREE.Matrix4()), l = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), iv = [];
    for (let b = 0; b < NB; b++) { const e = inv.subarray(b * 12, b * 12 + 12); iv.push(new THREE.Matrix4().set(...e, 0, 0, 0, 1)); }
    const hip = loc[1] / clips[g].idle.y[0];
    for (const k of ['sit', 'idle', 'walk']) { const C = clips[g][k]; for (let f = 0; f < C.n; f++) for (const b of ORDER) { const i = (f * NB + b) * 4; q.set(C.Q[i], C.Q[i + 1], C.Q[i + 2], C.Q[i + 3]).normalize(); b ? p.fromArray(loc, b * 7) : p.set(0, C.y[f] * hip, 0); l.compose(p, q, one); par[b] < 0 ? w[b].copy(l) : w[b].multiplyMatrices(w[par[b]], l); const e = l.multiplyMatrices(w[b], iv[b]).elements, o = ((START[g][k] + f) * NB + b) * 12; for (let r = 0; r < 3; r++) { out[o + r * 4] = e[r]; out[o + r * 4 + 1] = e[r + 4]; out[o + r * 4 + 2] = e[r + 8]; out[o + r * 4 + 3] = e[r + 12] * .01; } } }
    const t = new THREE.DataTexture(out, NB * 3, rows, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const HEAD = `attribute vec4 aBone; attribute vec4 aWeight; attribute vec3 aAnim; uniform sampler2D uBones; mat4 gSkin;
    mat4 boneAt(float b, float r) { ivec2 p = ivec2(int(b + .5) * 3, int(r + .5)); vec4 x = texelFetch(uBones, p, 0), y = texelFetch(uBones, p + ivec2(1, 0), 0), z = texelFetch(uBones, p + ivec2(2, 0), 0); return mat4(x.x, y.x, z.x, 0., x.y, y.y, z.y, 0., x.z, y.z, z.z, 0., x.w, y.w, z.w, 1.); }
    mat4 poseAt(float r) { mat4 m = boneAt(aBone.x, r) * aWeight.x; if (aWeight.y > 0.) m += boneAt(aBone.y, r) * aWeight.y; if (aWeight.z > 0.) m += boneAt(aBone.z, r) * aWeight.z; if (aWeight.w > 0.) m += boneAt(aBone.w, r) * aWeight.w; return m; }
    mat4 skinNow() { return aAnim.z > .001 ? poseAt(aAnim.x) * (1. - aAnim.z) + poseAt(aAnim.y) * aAnim.z : poseAt(aAnim.x); }\n`;
  const patch = (m, bones, lit) => { m.onBeforeCompile = s => { s.uniforms.uBones = { value: bones }; s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', (lit ? '' : 'gSkin = skinNow();') + 'vec3 transformed = (gSkin * vec4(position, 1.)).xyz;').replace('#include <beginnormal_vertex>', lit ? 'gSkin = skinNow(); vec3 objectNormal = mat3(gSkin) * normal;' : '#include <beginnormal_vertex>'); }; m.customProgramCacheKey = () => 'crowd' + lit; return m; };

  let meshes = [], left = chars.length, ready; const loaded = new Promise(r => ready = r);
  const init = scene => { meshes = chars.map(c => { const g = new THREE.BufferGeometry(), pos = Float32Array.from(raw(c.p, Int16Array), v => v * .0001);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(raw(c.n, Int8Array), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(raw(c.u, Uint16Array), 2, true)); g.setAttribute('aBone', new THREE.BufferAttribute(raw(c.si, Uint8Array), 4)); g.setAttribute('aWeight', new THREE.BufferAttribute(raw(c.sw, Uint8Array), 4, true)); g.setIndex(new THREE.BufferAttribute(raw(c.i, Uint16Array), 1));
    const an = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3), 3); an.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAnim', an);
    const t = new THREE.Texture(); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; if (!--left) ready(); }; im.src = c.t;
    const bones = table(c, raw(c.b, Float32Array), raw(c.iv, Float32Array)), m = new THREE.InstancedMesh(g, patch(new THREE.MeshStandardMaterial({ map: t, roughness: .78, alphaTest: .35, shadowSide: THREE.BackSide }), bones, true), CAP);
    m.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.BackSide, map: t, alphaTest: .5 }), bones, false);
    const dm = m.customDepthMaterial; dm.clone = () => dm; /* three.js clones this for cut-out textures, and a clone would lose the posing and cast the wrong shadow */
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.userData = { an, g: c.g, list: [] }; scene.add(m); return m; }); };

  const o = new THREE.Object3D(), id = Object.fromEntries(chars.map((c, i) => [c.id, i]));
  const place = p => { o.position.set(p.x, p.y + (p.b || 0), p.z); o.rotation.set(0, p.r, 0); o.scale.setScalar(p.s); o.updateMatrix(); const m = meshes[p.c]; m.setMatrixAt(p.i, o.matrix); m.instanceMatrix.needsUpdate = true; };
  /* p: { c model, x, y, z, r facing, s size, clip, t clock, go 0 standing to 1 walking } */
  const add = p => { const m = meshes[p.c], L = m.userData.list; if (L.length >= CAP) return null; Object.assign(p, { y: 0, s: 1, r: 0, go: 0, w: 0, clip: 'idle', ...p }); p.t = p.t || 0; p.i = L.length; L.push(p); m.count = L.length; place(p); return p; };
  const clear = keep => meshes.forEach(m => { m.userData.list = m.userData.list.filter(keep); m.userData.list.forEach((p, i) => { p.i = i; place(p); }); m.count = m.userData.list.length; });
  /* draw only the people `hide` lets through: hidden ones go to the end of each list and are not counted */
  const sort = hide => meshes.forEach(m => { const L = m.userData.list; L.forEach(p => p.hide = hide(p)); L.sort((a, b) => a.hide - b.hide); L.forEach((p, i) => { p.i = i; place(p); }); m.count = L.filter(p => !p.hide).length; }), arrange = hide => { sort(hide); step(0); };
  const each = fn => meshes.forEach(m => m.userData.list.forEach(fn));
  const shadows = on => meshes.forEach(m => m.castShadow = on);
  const row = (g, c, u, loop) => { const n = clips[g][c].n, f = ((u % 1) + 1) % 1 * n, a = Math.floor(f) % n; return [START[g][c] + a, START[g][c] + (a + 1) % n, f - Math.floor(f)]; };
  const step = dt => meshes.forEach(m => { const { an, g, list } = m.userData, A = an.array; list.forEach((p, i) => { p.t += dt; if (i >= m.count) return; let r = row(g, p.clip, p.t / clips[g][p.clip].d); if (p.go > .98) r = row(g, 'walk', p.w); else if (p.go > .02) { const k = row(g, 'walk', p.w); r = [r[0], k[0], p.go]; } A[i * 3] = r[0]; A[i * 3 + 1] = r[1]; A[i * 3 + 2] = r[2]; }); an.needsUpdate = true; });
  /* move the walk forward by the distance covered, so feet do not slide */
  const walked = (p, metres) => { p.w += metres / (clips[meshes[p.c].userData.g].walk.m * p.s); };
  return { each, arrange, shadows, init, add, clear, place, step, walked, id, loaded };
})();
