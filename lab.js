// ═════════════════════════ 광전 효과 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const COL = { e: "#5fd0ff", zn: "#b9c3cf", gold: "#e8c45a", cu: "#d08a4a" };
function wl2rgb(w) {
  if (w < 380) return [0.74, 0.48, 1];     // 자외선: 보랏빛으로 표시
  if (w > 750) return [0.78, 0.2, 0.16];   // 적외선: 어두운 빨강으로 표시
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else r = 1;
  const f = w < 420 ? 0.45 + (0.55 * (w - 380)) / 40 : w > 700 ? 0.35 + (0.65 * (750 - w)) / 50 : 1;
  return [r * f, g * f, b * f].map((v) => Math.pow(v, 0.8));
}
const wlHex = (nm) => "#" + wl2rgb(nm).map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("");
const wlName = (nm) => nm < 380 ? "자외선" : nm < 430 ? "보라" : nm < 495 ? "파랑" : nm < 570 ? "초록" : nm < 590 ? "노랑" : nm < 620 ? "주황" : nm <= 750 ? "빨강" : "적외선";
const HC = 1239.84;                       // hc (eV·nm)
const eph = (nm) => HC / nm;              // 빛알 하나의 에너지 (eV)
const fOf = (nm) => 299792.458 / nm;      // 진동수 (×10¹² Hz)
const f14 = (nm) => 2997.92458 / nm;      // 진동수 (×10¹⁴ Hz)
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
const METALS = {
  Cs: { n: "세슘", W: 2.14, col: "#e3c98d" }, K: { n: "칼륨", W: 2.30, col: "#cfd6e0" }, Na: { n: "나트륨", W: 2.36, col: "#dde3ea" },
  Zn: { n: "아연", W: 4.33, col: "#a9b4c2" }, Cu: { n: "구리", W: 4.65, col: "#d58b5c" } };
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
function sweep() { TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function metal(hex, e = 0.1) { const m = keep(new B.StandardMaterial("mt", scene)); m.diffuseColor = C3.FromHexString(hex); m.emissiveColor = C3.FromHexString(hex).scale(e); m.specularColor = new C3(0.85, 0.85, 0.85); m.specularPower = 48; m._base = C3.FromHexString(hex); m._e = e; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function vcMat(e = 0.25) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.25, 0.25, 0.25); return m; }   // 색 = 인스턴스 색(빛을 받는 재질)
function glassMat() { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.15; of.power = 2.2; of.leftColor = new C3(0.75, 0.75, 0.75); of.rightColor = new C3(0.08, 0.08, 0.08); m.opacityFresnelParameters = of; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
const lite = (nm, k = 0.4) => "#" + wl2rgb(nm).map((v) => Math.round((clamp(v) * (1 - k) + k) * 255).toString(16).padStart(2, "0")).join("");
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
function orient(m, dir) { m.rotationQuaternion = upTo(dir, new B.Quaternion()); return m; }   // 메시의 위(+y)를 dir 쪽으로
// 고칠 수 있는 관(빛의 물결)
function wtube(n, radius, mat) {
  const path = []; for (let i = 0; i < n; i++) path.push(new V(i * 0.01, Math.sin(i) * 0.001, 0));
  const m = B.MeshBuilder.CreateTube("wt", { path, radius, tessellation: 8, updatable: true, cap: B.Mesh.NO_CAP }, scene);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m._path = path; m._r = radius; return m;
}
function setTube(m, fn) { const p = m._path; for (let i = 0; i < p.length; i++) fn(i, p[i], p.length); B.MeshBuilder.CreateTube("wt", { path: p, radius: m._r, instance: m }); }
const perpOf = (d) => { const p = V.Cross(d, new V(0, 0, 1)); if (p.lengthSquared() < 1e-4) V.CrossToRef(d, new V(1, 0, 0), p); return p.normalize(); };
class Pho {   // 빛알(광자) 하나: 파장에 맞는 색과 물결
  constructor(len = 2.2, amp = 0.2, r = 0.05) { this.len = len; this.amp = amp; this.mat = emat("#ffffff"); this.m = wtube(150, r, this.mat); this.m.setEnabled(false); this.nm = 0; this.lv = 0.2; }
  color(nm) { if (nm !== this.nm) { this.nm = nm; const c = wl2rgb(nm); this.mat.emissiveColor.set(c[0], c[1], c[2]); this.lv = 0.17 * Math.pow(nm / 400, 0.85); } }
  place(head, dir, nm, s = 1, perp) {
    this.color(nm); perp = perp || perpOf(dir); const L = this.len * s, A = this.amp * s, lv = this.lv * s;
    setTube(this.m, (i, p, n) => { const u = i / (n - 1), q = -L + u * L, env = Math.sin(Math.PI * u) ** 2, w = A * env * Math.sin((2 * Math.PI * q) / lv); p.set(head.x + dir.x * q + perp.x * w, head.y + dir.y * q + perp.y * w, head.z + dir.z * q + perp.z * w); });
    this.m.setEnabled(true);
  }
  hide() { this.m.setEnabled(false); }
}
function beamMesh(from, to, r0, r1) {   // 등에서 나가는 빛줄기(원뿔)
  const d = from.subtract(to), L = d.length(), m = B.MeshBuilder.CreateCylinder("beam", { height: L, diameterTop: 2 * r0, diameterBottom: 2 * r1, tessellation: 40, cap: B.Mesh.NO_CAP }, scene);
  orient(m, d); m.position.copyFrom(V.Center(from, to)); m.isPickable = false;
  const mat = keep(new B.StandardMaterial("bmm", scene)); mat.disableLighting = true; mat.emissiveColor = C3.White(); mat.alpha = 0.1; mat.backFaceCulling = false; mat.disableDepthWrite = true; m.material = mat;
  if (glow) glow.addExcludedMesh(m);
  m.setCol = (nm, a) => { const c = wl2rgb(nm); mat.emissiveColor.set(c[0], c[1], c[2]); mat.alpha = a; m.setEnabled(a > 0.005); };
  return m;
}
function lampMesh(pos, to, info) {   // 빛을 내는 등(몸통 + 색 필터)
  const d = to.subtract(pos).normalize();
  const body = cyl(1.9, 2.4, pos.subtract(d.scale(1.25)), M("#3b4556", { e: 0.2, s: 0.5 }), info); orient(body, d);
  const rim = B.MeshBuilder.CreateTorus("lr", { diameter: 1.95, thickness: 0.18, tessellation: 40 }, scene); orient(rim, d); rim.position.copyFrom(pos.subtract(d.scale(0.05))); rim.material = M("#7b8799", { e: 0.25, s: 0.7 }); rim.isPickable = false;
  const fm = keep(new B.StandardMaterial("flt", scene)); fm.disableLighting = true; fm.emissiveColor = C3.White(); fm.backFaceCulling = false;
  const f = cyl(1.6, 0.06, pos, fm); orient(f, d);
  return { body, f, setCol: (nm, on) => { const c = wl2rgb(nm), k = on ? 1 : 0.18; fm.emissiveColor.set(c[0] * k, c[1] * k, c[2] * k); } };
}
function texPlane(w, h, pw, ph, pos, info) {   // 글씨·눈금을 그리는 판(DynamicTexture)
  const dt = keep(new B.DynamicTexture("dt", { width: pw, height: ph }, scene, true)); dt.hasAlpha = true;
  const mat = keep(new B.StandardMaterial("dtm", scene)); mat.diffuseTexture = dt; mat.useAlphaFromDiffuseTexture = true; mat.emissiveColor = C3.White(); mat.disableLighting = true; mat.backFaceCulling = false;
  const m = B.MeshBuilder.CreatePlane("tp", { width: w, height: h }, scene); m.material = mat; m.position.copyFrom(pos);
  if (info) m.metadata = { info }; else m.isPickable = false; if (glow) glow.addExcludedMesh(m);
  m.g = dt.getContext(); m.dt = dt; m.W = pw; m.H = ph; return m;
}
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, false); m.setVerticesData(B.VertexBuffer.ColorKind, col, false, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}
// 입자 묶음(전자): 빛나는 작은 공
function swarm(n, hex, d = 0.22) { const s = new Dyn(sphereM(10), n, "#ffffff", null, emat(hex)); s.on = new Uint8Array(n); s.p = []; s.v = []; s.a = new Float32Array(n); s.d = d; for (let i = 0; i < n; i++) { s.p.push(new V()); s.v.push(new V()); s.hide(i); } s.flush(); s.free = () => { for (let i = 0; i < n; i++) if (!s.on[i]) return i; return -1; }; s.clear = () => { s.on.fill(0); for (let i = 0; i < n; i++) s.hide(i); s.flush(); }; return s; }
function signSprite(pos, parent) { const m = B.MeshBuilder.CreatePlane("sg", { size: 0.5 }, scene); m.position.copyFrom(pos); if (parent) m.parent = parent; m.billboardMode = B.Mesh.BILLBOARDMODE_ALL; m.isPickable = false; if (glow) glow.addExcludedMesh(m); return m; }

// ═════════════════════════ ① 발견: 검전기와 아연판 ═════════════════════════
const NE = {};
const EP = { plate: v3(0, 3.62, 0), lamp: v3(-6.4, 8.4, -2.6), hinge: v3(0, -0.9, 0), N: 18 };
const ST_E = [
  { n: "(−)로 대전된 검전기", t0: 0, d: H`검전기 위에 <b>아연판</b>을 올리고 (−)전하를 주었다. 남는 <b>전자</b>가 아연판과 금박에 퍼져 서로 밀어내므로 두 금박이 <b>벌어진다</b>.` },
  { n: "센 빨간빛을 비추면", t0: 6, d: H`아주 <b>밝은 빨간빛</b>을 오래 비춰도 금박은 그대로이다. 빛이 에너지를 실어 오는데도 전자가 하나도 빠져나오지 못한다.` },
  { n: "자외선을 비추면", t0: 13, d: H`<b>자외선</b>(수은등)을 비추자마자 아연판에서 <b>전자가 튀어나온다</b>(광전자). (−)전하가 줄어들어 금박이 점점 <b>오므라든다</b>. 어두운 자외선이어도 곧바로 일어난다.` },
  { n: "유리판으로 가리면", t0: 22, d: H`다시 (−)로 대전시키고 등 앞을 <b>유리판</b>으로 가리면 금박이 그대로이다. 유리는 가시광선은 통과시키지만 <b>자외선을 흡수</b>한다. 유리판을 치우면 다시 오므라든다 — 원인은 자외선이다.` },
  { n: "(+)로 대전되어 있으면", t0: 30, d: H`아연판이 <b>(+)</b>로 대전되어 있으면 자외선을 비춰도 금박이 그대로이다. 튀어나온 전자가 (+)전하에 끌려 <b>되돌아오기</b> 때문이다. 빠져나오는 것이 (−)전하, 곧 전자라는 증거이다.` },
  { n: "중요한 것은 빛의 ‘색’", t0: 38, d: H`전자가 나오느냐는 빛의 <b>세기가 아니라 진동수(색)</b>에 달려 있었다. 빛을 파동으로만 보던 19세기 물리학으로는 설명할 수 없는 결과였다 — 1905년 아인슈타인의 <b>광양자설</b>로 이어진다.` }];
const CAM_E = [[v3(0, 1.4, 0), 23, -Math.PI / 2 - 0.3, 1.3], [v3(-2.2, 3.2, 0), 25, -2.0, 1.18], [v3(-0.8, 3.0, 0), 19, -1.85, 1.2], [v3(-2.6, 3.4, 0), 25, -2.15, 1.15], [v3(0, 3.6, 0), 17, -1.75, 1.22], [v3(-2, 2.6, 0), 28, -1.95, 1.22]];
function qE(t) {   // 아연판의 전하(−1 ~ +1)
  const d1 = (s) => -Math.exp(-s / 2.2);
  if (t < 14) return -1;
  if (t < 22) return d1(t - 14);
  if (t < 23) return lerp(d1(8), -1, smooth(22, 23, t));
  if (t < 27.9) return -1;
  if (t < 30) return d1((t - 27.9) * 1.6);
  if (t < 31) return lerp(d1(2.1 * 1.6), 1, smooth(30, 31, t));
  return 1;
}
function lightE(t) {   // [파장, 켜짐]
  if (t >= 6.5 && t < 13) return [650, 1];
  if ((t >= 14 && t < 22) || (t >= 24.2 && t < 30) || (t >= 31.6 && t < 38)) return [254, 1];
  return [t < 13 ? 650 : 254, 0];
}
const glassE = (t) => (t < 23 || t > 30 ? 0 : smooth(23, 23.9, t) * (1 - smooth(27.1, 27.8, t)));
function buildScope() {
  sweep(); setGlow(); for (const k in NE) delete NE[k];
  box(10, 0.5, 9, v3(0, -3.45, 0), M("#6b4a32", { e: 0.15, s: 0.2 }));
  const jar = noGlow(cyl(6.2, 5.0, v3(0, -0.7, 0), glassMat(), INFO.jar, { tess: 64 }));
  const jr = B.MeshBuilder.CreateTorus("jr", { diameter: 6.25, thickness: 0.16, tessellation: 64 }, scene); jr.position.y = 1.8; jr.material = M("#8a96a8", { e: 0.1, s: 0.6 }); jr.isPickable = false; noGlow(jr);
  cyl(1.9, 0.7, v3(0, 2.05, 0), M("#2b2f38", { e: 0.1, s: 0.2 }), INFO.stopper);
  cyl(0.18, 4.5, v3(0, 1.3, 0), metal("#c9ced6"), INFO.rod);
  ball(0.34, EP.hinge, metal("#c9ced6"));
  NE.plate = noGlow(cyl(3.8, 0.16, EP.plate, metal(COL.zn, 0.12), INFO.zinc, { tess: 64 }));
  ball(0.42, EP.plate.add(v3(0, -0.2, 0)), metal("#c9ced6"));
  NE.leaf = [-1, 1].map((s) => { const pv = new B.TransformNode("lp", scene); pv.position.copyFrom(EP.hinge); const l = noGlow(box(0.5, 2.3, 0.03, v3(s * 0.27, -1.15, 0), metal(COL.gold, 0.18), INFO.leaf)); l.parent = pv; l.material.backFaceCulling = false; pv._s = s; return pv; });
  // 전하 표시
  NE.sg = [];
  for (let i = 0; i < EP.N; i++) { const r = i < 6 ? 0.7 : 1.45, a = (i < 6 ? i / 6 : (i - 6) / 12) * 2 * Math.PI + (i < 6 ? 0.3 : 0); NE.sg.push(signSprite(EP.plate.add(v3(r * Math.cos(a), 0.36, r * Math.sin(a))))); }
  NE.leaf.forEach((pv) => [-0.5, -1.25, -2.0].forEach((y) => NE.sg.push(signSprite(v3(pv._s * 0.27, y, -0.3), pv))));
  [-0.2, 0.8, 2.5].forEach((y) => NE.sg.push(signSprite(v3(0.32, y, 0))));
  NE.sgN = NE.sg.length; NE.sign = 0;
  // 등과 빛
  NE.lamp = lampMesh(EP.lamp, EP.plate, INFO.lampUV);
  NE.beam = beamMesh(EP.lamp, EP.plate.add(v3(0, 0.1, 0)), 0.75, 1.9);
  NE.ph = []; for (let i = 0; i < 14; i++) NE.ph.push({ o: new Pho(1.5, 0.13, 0.04), on: false });
  NE.el = swarm(80, COL.e, 0.2);
  NE.glassC = V.Center(EP.lamp, EP.plate);
  NE.glass = box(3.4, 3.4, 0.12, NE.glassC, M("#cfeeff", { a: 0.3, e: 0.35, s: 0.9 }), INFO.glass); NE.glass.lookAt(EP.plate);
  NE.acc = 0; NE.lastT = 0;
  // 이름표
  tag("아연판", EP.plate.add(v3(2.6, 0.2, 0)), "dim"); tag("금박", v3(1.6, -2.6, 0), "dim"); tag("검전기", v3(3.6, -2.2, 0), "dim");
  NE.lTag = tag("", () => (lightE(TL.t)[1] ? EP.lamp.add(v3(0, 1.6, 0)) : null), "");
  tag("벌어진다: 전자끼리 밀어낸다", win(0.8, 6, () => v3(0, -4.6, 0)), "hot");
  tag("✘ 전자가 나오지 않는다", win(8.5, 13, () => EP.plate.add(v3(0, 2.1, 0))), "dim");
  tag("광전자가 튀어나온다", win(14.6, 21.5, () => EP.plate.add(v3(1.2, 3.4, 0))), "hot");
  tag("오므라든다", win(16, 22, () => v3(0, -4.6, 0)), "hot");
  tag("유리가 자외선을 흡수한다", win(24.2, 27.4, () => NE.glassC.add(v3(0, 2.2, 0))), "hot");
  tag("되돌아온다: (+)가 끌어당긴다", win(32, 38, () => EP.plate.add(v3(0, 2.8, 0))), "hot");
  tag(H`(−) 전하 = 남는 전자`, win(0, 13, () => EP.plate.add(v3(-2.9, 0.3, 0))), "val");
  tag(H`(+) 전하 = 모자란 전자`, win(31, 44, () => EP.plate.add(v3(-2.9, 0.3, 0))), "val");
  scopeAt(0, 0);
}
function scopeAt(t, dt) {
  const q = qE(t), ang = 0.05 + 0.6 * Math.abs(q);
  NE.leaf.forEach((pv) => (pv.rotation.z = pv._s * ang));
  const sg = q < 0 ? -1 : 1;
  if (sg !== NE.sign) { NE.sign = sg; const mt = sg < 0 ? signMat("−", "#7fd8ff") : signMat("+", "#ff8a7a"); NE.sg.forEach((m) => (m.material = mt)); }
  const k = Math.round(Math.abs(q) * NE.sgN); NE.sg.forEach((m, i) => m.setEnabled(((i * 7) % NE.sgN) < k));
  const [nm, on] = lightE(t), gl = glassE(t), uv = nm < 300;
  NE.lamp.setCol(nm, on); NE.beam.setCol(nm, on ? (nm > 600 ? 0.16 : 0.1) : 0);
  NE.lTag.el.textContent = nm > 600 ? "센 빨간빛 (650 nm)" : "자외선 (수은등 254 nm)";
  NE.glass.position.copyFrom(NE.glassC.add(v3(0, 0, 7 * (1 - gl)))); NE.glass.setEnabled(gl > 0.01);
  // 빛알
  if (t < NE.lastT - 0.05 || t - NE.lastT > 1) { NE.ph.forEach((p) => { p.on = false; p.o.hide(); }); NE.el.clear(); }
  NE.lastT = t;
  if (on && dt > 0) { NE.acc += dt * (nm > 600 ? 11 : 6); while (NE.acc >= 1) { NE.acc -= 1; const p = NE.ph.find((x) => !x.on); if (p) { const a = rnd() * 2 * Math.PI, r = 1.5 * Math.sqrt(rnd()); p.on = true; p.u = 0; p.nm = nm; p.to = EP.plate.add(v3(r * Math.cos(a), 0.1, r * Math.sin(a))); p.fr = EP.lamp.add(v3(rr(-0.4, 0.4), rr(-0.4, 0.4), rr(-0.4, 0.4))); } } }
  for (const p of NE.ph) {
    if (!p.on) continue; p.u += (dt * 11) / V.Distance(p.fr, p.to);
    const stop = uv && gl > 0.5 ? 0.5 : 1;
    if (p.u >= stop) {
      p.on = false; p.o.hide();
      if (stop === 1 && uv) { const i = NE.el.free(); if (i >= 0) { NE.el.on[i] = 1; NE.el.a[i] = 0; NE.el.p[i].copyFrom(p.to).addInPlaceFromFloats(0, 0.15, 0); const d = v3(rr(-0.6, 0.6), 1, rr(-0.6, 0.6)).normalize(); NE.el.v[i].copyFrom(d.scale(rr(3.5, 6))); } }
      continue;
    }
    const h = V.Lerp(p.fr, p.to, p.u); p.o.place(h, p.to.subtract(p.fr).normalize(), p.nm, 1);
  }
  // 광전자
  const S = NE.el;
  for (let i = 0; i < S.n; i++) {
    if (!S.on[i]) { S.hide(i); continue; }
    S.a[i] += dt; const p = S.p[i], v = S.v[i];
    if (q > 0.2) { const d = EP.plate.subtract(p); v.addInPlace(d.normalize().scale(dt * 22 / Math.max(1, d.length() * 0.6))); }
    else v.addInPlace(p.subtract(EP.plate).normalize().scale(dt * 3 * Math.abs(q)));
    p.addInPlace(v.scale(dt));
    if ((q > 0.2 && p.y < EP.plate.y + 0.12 && S.a[i] > 0.1) || S.a[i] > 2.6) { S.on[i] = 0; S.hide(i); continue; }
    S.set(i, p, null, 0.2);
  }
  S.flush();
  flash(NE.plate.material, on && uv && gl < 0.5 ? 0.25 + 0.15 * Math.sin(WT * 20) : 0, "#b98cff");
}
function updScope(t, dt) { WT += dt; scopeAt(t, TL.playing ? dt * TL.speed : 0); }
function graphScope(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 70, Bm = Hh - 58, F = "'Noto Sans KR', sans-serif";
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 44, -1.15, 1.15, [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40 s"]], [[-1, "−"], [0, "0"], [1, "+"]], "시간", 0);
  const band = (a, b, c) => { g.fillStyle = c; g.fillRect(A.X(a), T, A.X(b) - A.X(a), Bm - T); };
  band(6.5, 13, "rgba(255,70,60,.16)"); band(14, 22, "rgba(185,140,255,.2)"); band(24.2, 30, "rgba(185,140,255,.2)"); band(31.6, 38, "rgba(185,140,255,.2)"); band(23.4, 27.6, "rgba(190,235,255,.18)");
  g.strokeStyle = "#ffd24a"; g.lineWidth = 3.5; g.beginPath(); for (let k = 0; k <= 440; k++) { const x = k / 10, y = qE(x); if (x > t) break; k ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y)); } g.stroke();
  nowLine(g, A, t, T, Bm);
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("아연판의 전하 (금박이 벌어진 정도)", 14, 26);
  g.font = `16px ${F}`; g.fillStyle = "#ff8a7a"; g.fillText("■ 빨간빛", 14, 52); g.fillStyle = "#c9a8ff"; g.fillText("■ 자외선", 104, 52); g.fillStyle = "#bfe8ff"; g.fillText("■ 유리판", 194, 52);
}

// ═════════════════════════ 광전관과 회로(② · ④ 탭이 함께 쓴다) ═════════════════════════
const TB = { xc: -1.8, xa: 1.8, Rp: 1.5, Rc: 1.2, Ra: 2.2, K: 2.6, wy: -6.6, amX: -4.8, Imax: 8 };
TB.d = TB.xa - TB.xc;
const LAMP = v3(6.4, 4.4, -2.6), CC = v3(TB.xc + 0.1, 0, 0);
const NCOS = 11;   // 광전자가 튀어나오는 방향: cos^10 분포(앞쪽으로 몰림)
const SMP = (() => { const a = [], h = (i, k) => hsh(i * 1.37 + 0.11, k, 7.7); for (let i = 0; i < 1500; i++) a.push([Math.sqrt(h(i, 1)), Math.pow(h(i, 2), 1 / NCOS), h(i, 3) * 2 * Math.PI, TB.Rc * Math.sqrt(h(i, 4)), h(i, 5) * 2 * Math.PI]); return a; })();
function frac(Vv, Ek) {   // 전압 Vv 에서 양극에 닿는 광전자의 비율(같은 운동 법칙으로 계산)
  if (Ek <= 0) return 0;
  const a = Vv / TB.d; let n = 0;
  for (const [s, ct, ph, r0, a0] of SMP) {
    const v = Math.sqrt(2 * Ek * s), vn = v * ct, vt = v * Math.sqrt(1 - ct * ct), D = vn * vn + 2 * a * TB.d;
    if (D < 0) continue;
    const t = Math.abs(a) < 1e-6 ? TB.d / Math.max(vn, 1e-9) : (-vn + Math.sqrt(D)) / a;
    const x = r0 * Math.cos(a0) + vt * t * Math.cos(ph), y = r0 * Math.sin(a0) + vt * t * Math.sin(ph);
    if (x * x + y * y <= TB.Ra * TB.Ra) n++;
  }
  return n / SMP.length;
}
const IVC = {};
function ivCurve(Ek) {   // 전압 −3 ~ +3 V 의 전류 비율(캐시)
  const k = Ek.toFixed(3); if (IVC[k]) return IVC[k];
  const out = []; for (let i = 0; i <= 240; i++) { const Vv = -3 + (6 * i) / 240; out.push(frac(Vv, Ek)); }
  return (IVC[k] = out);
}
const ivAt = (Ek, Vv) => { if (Ek <= 0) return 0; const c = ivCurve(Ek), j = clamp((Vv + 3) / 0.025, 0, 239.999), i = Math.floor(j); return lerp(c[i], c[i + 1], j - i); };
const curOf = (P) => { const Ek = eph(P.nm) - P.W; return P.on && Ek > 0 ? TB.Imax * P.I * ivAt(Ek, P.V) : 0; };
const NT = {};
function buildTube() {
  sweep(); setGlow(); for (const k in NT) delete NT[k];
  const { xc, xa, Rp, Ra, wy, amX } = TB, amY = (wy - 4.4) / 2;
  // 진공 유리관
  const g = B.MeshBuilder.CreateSphere("bulb", { diameter: 1, segments: 56 }, scene); g.scaling.set(8.6, 6.6, 6.6); g.material = glassMat(); g.isPickable = false; noGlow(g);
  box(5.4, 0.9, 2.4, v3(0, -3.55, 0), M("#2a2f3a", { e: 0.12, s: 0.4 }), INFO.base);
  // 음극(금속판)과 양극(그물)
  NT.cm = metal(METALS.Na.col, 0.14);
  NT.cath = noGlow(cyl(2 * Rp, 0.14, v3(xc - 0.07, 0, 0), NT.cm, INFO.cathode, { rz: Math.PI / 2, tess: 56 }));
  cyl(2 * Rp + 0.2, 0.08, v3(xc - 0.18, 0, 0), M("#5b6577", { e: 0.2 }), null, { rz: Math.PI / 2, tess: 56 });
  NT.am = metal("#c4ccd8", 0.16);
  const rim = B.MeshBuilder.CreateTorus("ar", { diameter: 2 * Ra, thickness: 0.12, tessellation: 64 }, scene); rim.rotation.z = Math.PI / 2; rim.position.x = xa; rim.material = NT.am; rim.metadata = { info: INFO.anode };
  const gl = []; for (let k = -4; k <= 4; k++) { const y = k * 0.48, h = Math.sqrt(Ra * Ra - y * y); gl.push(B.MeshBuilder.CreateTube("gw", { path: [v3(xa, y, -h), v3(xa, y, h)], radius: 0.022, tessellation: 6 }, scene)); gl.push(B.MeshBuilder.CreateTube("gw", { path: [v3(xa, -h, y), v3(xa, h, y)], radius: 0.022, tessellation: 6 }, scene)); }
  const grid = B.Mesh.MergeMeshes(gl, true); grid.material = NT.am; grid.metadata = { info: INFO.anode };
  const cu = M(COL.cu, { e: 0.25, s: 0.6 });
  wire([v3(xc - 0.1, -Rp, 0), v3(xc - 0.1, -3.9, 0)], 0.06, M("#9aa4b4", { e: 0.2 })); wire([v3(xa, -Ra, 0), v3(xa, -3.9, 0)], 0.06, M("#9aa4b4", { e: 0.2 }));
  NT.path = [v3(xa, -4.0, 0), v3(xa, wy, 0), v3(amX, wy, 0), v3(amX, -4.4, 0), v3(xc - 0.1, -4.4, 0), v3(xc - 0.1, -4.0, 0)];
  wire(NT.path, 0.07, cu, INFO.wire);
  NT.plen = []; let L = 0; for (let i = 1; i < NT.path.length; i++) { L += V.Distance(NT.path[i - 1], NT.path[i]); NT.plen.push(L); } NT.L = L;
  // 전원 장치와 전류계
  box(3.4, 1.8, 1.4, v3(-0.3, wy, 0), M("#26303f", { e: 0.15, s: 0.5 }), INFO.supply);
  NT.sup = texPlane(3.2, 1.6, 512, 256, v3(-0.3, wy, -0.72), INFO.supply);
  cyl(2.5, 0.45, v3(amX, amY, 0.05), M("#2b3444", { e: 0.15, s: 0.5 }), INFO.ammeter, { rx: Math.PI / 2, tess: 48 });
  NT.amF = texPlane(2.3, 2.3, 300, 300, v3(amX, amY, -0.24), INFO.ammeter);
  // 등
  NT.lamp = lampMesh(LAMP, CC, INFO.lamp);
  NT.beam = beamMesh(LAMP, CC, 0.7, 1.35);
  NT.ph = []; for (let i = 0; i < 22; i++) NT.ph.push({ o: new Pho(1.5, 0.15, 0.045), on: false });
  NT.el = swarm(160, COL.e, 0.2); NT.wd = swarm(70, COL.e, 0.16);
  NT.glint = ball(0.5, CC, emat("#ffffff", 0.0)); NT.glint.setEnabled(false);
  NT.acc = 0; NT.cur = 0; NT.key = ""; NT.fl = 0; NT.cfl = 0;
  tag("빛을 받는 금속판 (음극)", v3(xc - 0.4, Rp + 0.9, 0), "dim"); tag("양극", v3(xa + 0.2, Ra + 0.7, 0), "dim");
  tag("진공 유리관", v3(0, -2.4, -3.6), "dim"); tag("전류계", v3(amX - 2.0, amY, 0), "dim"); tag("전원 (전압 조절)", v3(-0.3, wy - 1.4, 0), "dim");
  NT.lTag = tag("", () => (NT.on ? V.Lerp(LAMP, CC, 0.22).add(v3(0, -1.5, 0)) : null), "");
  drawSup(0); drawAm(0);
}
function drawSup(Vv) {
  const m = NT.sup, g = m.g, W = m.W, Hh = m.H; g.clearRect(0, 0, W, Hh);
  g.fillStyle = "#0b1a14"; g.fillRect(70, 40, 372, 140); g.strokeStyle = "#3e5a4c"; g.lineWidth = 4; g.strokeRect(70, 40, 372, 140);
  g.fillStyle = "#7dffb0"; g.font = "bold 92px monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText((Vv >= 0 ? "+" : "−") + Math.abs(Vv).toFixed(2) + " V", 256, 112);
  const pos = Vv >= 0; g.font = "bold 66px sans-serif";
  g.fillStyle = pos ? "#7fd8ff" : "#ff8a7a"; g.fillText(pos ? "−" : "+", 34, 112);
  g.fillStyle = pos ? "#ff8a7a" : "#7fd8ff"; g.fillText(pos ? "+" : "−", 478, 112);
  g.fillStyle = "#a9b9cc"; g.font = "28px sans-serif"; g.fillText("음극 쪽", 110, 218); g.fillText("양극 쪽", 402, 218); g.fillText("양극 전압", 256, 218);
  m.dt.update();
}
function drawAm(I) {
  const m = NT.amF, g = m.g, W = m.W, c = W / 2; g.clearRect(0, 0, W, W);
  g.fillStyle = "#e9edf2"; g.beginPath(); g.arc(c, c, c - 6, 0, 2 * Math.PI); g.fill(); g.strokeStyle = "#5b6577"; g.lineWidth = 8; g.stroke();
  const a0 = Math.PI * 1.17, a1 = Math.PI * 1.83, cy = c + 46, R = 118;
  g.strokeStyle = "#1c2430"; g.lineWidth = 3; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 24px sans-serif"; g.fillStyle = "#1c2430";
  for (let k = 0; k <= 10; k++) { const a = lerp(a0, a1, k / 10), L = k % 2 ? 12 : 22; g.beginPath(); g.moveTo(c + R * Math.cos(a), cy + R * Math.sin(a)); g.lineTo(c + (R - L) * Math.cos(a), cy + (R - L) * Math.sin(a)); g.stroke(); if (k % 2 === 0) g.fillText(String(k), c + (R + 22) * Math.cos(a), cy + (R + 22) * Math.sin(a)); }
  g.font = "bold 30px sans-serif"; g.fillText("μA", c, cy - 30);
  g.fillStyle = "#0b3d66"; g.font = "bold 34px monospace"; g.fillText(I.toFixed(2), c, cy + 44);
  const a = lerp(a0, a1, clamp(I / 10)); g.strokeStyle = "#d8322a"; g.lineWidth = 6; g.beginPath(); g.moveTo(c, cy); g.lineTo(c + (R - 8) * Math.cos(a), cy + (R - 8) * Math.sin(a)); g.stroke();
  g.fillStyle = "#1c2430"; g.beginPath(); g.arc(c, cy, 12, 0, 2 * Math.PI); g.fill();
  m.dt.update();
}
function pathAt(s) { const P = NT.path; let i = 0; while (i < NT.plen.length - 1 && s > NT.plen[i]) i++; const s0 = i ? NT.plen[i - 1] : 0, seg = NT.plen[i] - s0; return V.Lerp(P[i], P[i + 1], clamp((s - s0) / seg)); }
function simTube(dt, P) {   // P = { nm, I, V, W, on }
  const E = eph(P.nm), Ek = E - P.W; NT.on = P.on && P.I > 0.001;
  NT.lamp.setCol(P.nm, NT.on); NT.beam.setCol(P.nm, NT.on ? 0.04 + 0.12 * P.I : 0);
  NT.lTag.el.textContent = `${wlName(P.nm)} ${Math.round(P.nm)} nm · 빛알 ${E.toFixed(2)} eV`;
  // 빛알
  if (NT.on && dt > 0) { NT.acc += dt * 16 * P.I; while (NT.acc >= 1) { NT.acc -= 1; const p = NT.ph.find((x) => !x.on); if (p) { const a = rnd() * 2 * Math.PI, r = TB.Rc * Math.sqrt(rnd()); p.on = true; p.u = 0; p.to = v3(TB.xc + 0.06, r * Math.cos(a), r * Math.sin(a)); p.fr = LAMP.add(v3(rr(-0.4, 0.4), rr(-0.4, 0.4), rr(-0.4, 0.4))); p.L = V.Distance(p.fr, p.to); p.d = p.to.subtract(p.fr).normalize(); } } }
  for (const p of NT.ph) {
    if (!p.on) continue; p.u += (dt * 10) / p.L;
    if (p.u >= 1) {
      p.on = false; p.o.hide();
      if (Ek > 0) { const i = NT.el.free(); if (i >= 0) { const s = Math.sqrt(rnd()), ct = Math.pow(rnd(), 1 / NCOS), st = Math.sqrt(1 - ct * ct), ph = rnd() * 2 * Math.PI, v = TB.K * Math.sqrt(2 * Ek * s); NT.el.on[i] = 1; NT.el.a[i] = 0; NT.el.p[i].copyFrom(p.to); NT.el.v[i].set(v * ct, v * st * Math.cos(ph), v * st * Math.sin(ph)); NT.cfl = 1; } }
      else { NT.glint.position.copyFrom(p.to); NT.gl = 1; }
      continue;
    }
    p.o.place(V.Lerp(p.fr, p.to, p.u), p.d, P.nm, 1);
  }
  NT.gl = Math.max(0, (NT.gl || 0) - dt * 4); NT.glint.setEnabled(NT.gl > 0.02); if (NT.gl > 0) { NT.glint.material.alpha = NT.gl * 0.7; NT.glint.material.emissiveColor.copyFromFloats(...wl2rgb(P.nm)); NT.glint.scaling.setAll(0.6 + (1 - NT.gl)); }
  // 광전자: 판 사이의 전기장 속에서 운동
  const S = NT.el, acc = (TB.K * TB.K * P.V) / TB.d;
  for (let i = 0; i < S.n; i++) {
    if (!S.on[i]) continue;
    const p = S.p[i], v = S.v[i]; S.a[i] += dt; v.x += acc * dt; p.addInPlace(v.scale(dt));
    let off = false;
    if (p.x >= TB.xa && v.x > 0) { if (p.y * p.y + p.z * p.z <= TB.Ra * TB.Ra) { off = true; NT.fl = 1; const j = NT.wd.free(); if (j >= 0) { NT.wd.on[j] = 1; NT.wd.a[j] = 0; } } }
    if (p.x <= TB.xc + 0.04 && v.x < 0) off = true;
    if ((p.x / 4.3) ** 2 + (p.y / 3.3) ** 2 + (p.z / 3.3) ** 2 > 0.97 || S.a[i] > 9) off = true;
    if (off) { S.on[i] = 0; S.hide(i); } else S.set(i, p, null, S.d);
  }
  S.flush();
  // 도선 속 전자: 양극 → 전원 → 전류계 → 음극
  const D = NT.wd;
  for (let j = 0; j < D.n; j++) { if (!D.on[j]) continue; D.a[j] += dt * 2.6; if (D.a[j] >= NT.L) { D.on[j] = 0; D.hide(j); continue; } D.set(j, pathAt(D.a[j]), null, D.d); }
  D.flush();
  NT.fl = Math.max(0, NT.fl - dt * 5); flash(NT.am, NT.fl * 0.5, "#7fe7ff");
  NT.cfl = Math.max(0, NT.cfl - dt * 4); flash(NT.cm, NT.cfl * 0.35, "#ffffff");
  // 계기
  const Ith = curOf(P); NT.cur += (Ith - NT.cur) * Math.min(1, dt * 6 + (dt === 0 ? 1 : 0));
  const key = P.V.toFixed(2) + "|" + NT.cur.toFixed(2);
  if (key !== NT.key) { NT.key = key; drawSup(P.V); drawAm(NT.cur); }
}
function setMetal(k) { const c = C3.FromHexString(METALS[k].col); NT.cm._base = c; NT.cm.diffuseColor = c; NT.cm.emissiveColor = c.scale(NT.cm._e); }
function ivGraph(g, W, Hh, curves, op, title) {   // 전류–전압 그래프
  const L = 64, R = W - 16, T = 74, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif";
  const A = axes(g, W, Hh, L, R, T, Bm, -3, 3, 0, 10, [[-3, "−3"], [-2, "−2"], [-1, "−1"], [0, "0"], [1, "1"], [2, "2"], [3, "3 V"]], [[0, "0"], [4, "4"], [8, "8"]], "양극 전압", null);
  g.strokeStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.moveTo(A.X(0), T); g.lineTo(A.X(0), Bm); g.stroke();
  curves.forEach((c, j) => {
    const Ek = eph(c.nm) - c.W; g.setLineDash(c.dash ? [8, 6] : []);
    curve(g, (Vv) => (Ek > 0 ? TB.Imax * c.I * ivAt(Ek, Vv) : 0), -3, 3, A.X, A.Y, c.col || lite(c.nm), c.lw || 3.5, 240); g.setLineDash([]);
    if (c.vs && Ek > 0 && Ek < 3) { g.fillStyle = c.col || lite(c.nm); g.beginPath(); g.arc(A.X(-Ek), A.Y(0), 6, 0, 2 * Math.PI); g.fill(); g.font = `16px ${F}`; g.textAlign = "center"; g.fillText(`−${Ek.toFixed(2)} V`, A.X(-Ek) - 8, A.Y(1.6 + 1.1 * j)); g.textAlign = "left"; g.strokeStyle = g.fillStyle; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(A.X(-Ek), A.Y(0)); g.lineTo(A.X(-Ek), A.Y(1.6 + 1.1 * j) + 6); g.stroke(); g.setLineDash([]); }
    if (c.lab) { g.font = `16px ${F}`; g.fillStyle = c.col || lite(c.nm); g.fillText(c.lab, 14, 52 + j * 20); }
  });
  if (op) { const I = curOf(op); g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(op.V), A.Y(I), 7, 0, 2 * Math.PI); g.fill(); g.strokeStyle = "#04222a"; g.lineWidth = 2; g.stroke(); }
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(title || "광전류 (μA)", 14, 26);
  return A;
}

// ═════════════════════════ ② 광전관 실험 ═════════════════════════
const ST_T = [
  { n: "광전관과 회로", t0: 0, d: H`진공 유리관 속에 <b>금속판(음극, 나트륨)</b>과 <b>양극</b>이 마주 보고 있다. 전원으로 두 극 사이에 전압을 걸고, 회로에 흐르는 아주 작은 전류를 <b>전류계</b>로 잰다. 아직 빛을 비추지 않아 전류는 0이다.` },
  { n: "빛을 비추면 곧바로 전류", t0: 7, d: H`파란빛(436 nm)을 비추자 <b>곧바로</b>(10⁻⁹ s 안에) 금속판에서 전자가 튀어나와 양극으로 날아간다. 이 전자를 <b>광전자</b>, 흐르는 전류를 <b>광전류</b>라 한다.` },
  { n: "빛을 세게 하면", t0: 15, d: H`빛의 세기를 두 배로 하면 튀어나오는 광전자의 <b>수</b>가 두 배가 되어 광전류도 두 배가 된다. 그러나 광전자 하나하나의 <b>빠르기는 그대로</b>이다.` },
  { n: "문턱 진동수보다 작으면", t0: 23, d: H`초록빛(546 nm)으로 바꾸면 <b>아무리 세게</b> 비춰도 광전자가 하나도 나오지 않는다. 나트륨은 진동수가 <b>문턱 진동수</b> $f_0$(파장 약 525 nm) 보다 큰 빛에서만 광전자를 낸다.` },
  { n: "거꾸로 전압을 걸면: 정지 전압", t0: 31, d: H`양극 전압을 (−)로 내리면 광전자가 되밀려 돌아온다. 가장 빠른 광전자까지 되돌아오는 전압이 <b>정지 전압</b> $V_s$ 이다. 이때 $eV_s = E_{k,\max}$ — 정지 전압으로 광전자의 <b>최대 운동 에너지</b>를 잰다. 파란빛: $V_s = 0.48\ \text{V}$.` },
  { n: "진동수를 높이면", t0: 41, d: H`더 진동수가 큰 자외선(365 nm)을 비추면 정지 전압이 $1.04\ \text{V}$ 로 커진다. 광전자의 최대 운동 에너지는 빛의 <b>세기가 아니라 진동수</b>에 따라 커진다.` },
  { n: "정리: 네 가지 실험 결과", t0: 50, d: H`① 문턱 진동수보다 작으면 광전자가 나오지 않는다 ② 최대 운동 에너지는 진동수에 따라 커진다 ③ 광전자 수(광전류)는 빛의 세기에 비례한다 ④ 빛을 비추자마자 나온다.` }];
const CAM_T = [[v3(0.6, -1.2, 0), 26, -Math.PI / 2 - 0.25, 1.32], [v3(1.2, 0, 0), 19, -Math.PI / 2 - 0.3, 1.3], [v3(0.4, -1.2, 0), 22, -Math.PI / 2 - 0.15, 1.32], [v3(0.6, 0.2, 0), 19, -Math.PI / 2 - 0.45, 1.25], [v3(-0.6, -1.6, 0), 20, -Math.PI / 2, 1.4], [v3(-0.6, -1.6, 0), 20, -Math.PI / 2 + 0.2, 1.4], [v3(0.6, -1.2, 0), 26, -Math.PI / 2 - 0.25, 1.32]];
function P2(t) {
  let nm = 436, I = 0.5, Vv = 2;
  if (t >= 15) I = lerp(0.5, 1, smooth(15.5, 17, t));
  if (t >= 23 && t < 31) { nm = t < 23.6 ? 436 : 546; I = 1; }
  if (t >= 31 && t < 41) { I = 0.7; Vv = lerp(2, -1, smooth(32.5, 39.5, t)); }
  if (t >= 41 && t < 50) { nm = 365; I = 0.7; Vv = lerp(2, -1.6, smooth(42.5, 48.8, t)); }
  if (t >= 50) { nm = 365; I = 0.7; }
  return { nm, I, V: Vv, W: METALS.Na.W, on: t >= 7 };
}
function buildT2() {
  buildTube(); setMetal("Na");
  tag("광전자", win(8, 31, () => v3(0, 1.2, -1.2)), "hot");
  tag("빛알", win(7.5, 15, () => V.Lerp(LAMP, CC, 0.3).add(v3(0, 1.0, 0))), "hot");
  tag("✘ 광전자가 없다", win(24.5, 31, () => v3(TB.xc + 0.8, 1.9, -1)), "hot");
  tag("되밀려 돌아온다", win(36, 41, () => v3(0, 1.8, -1)), "hot");
  tag("되밀려 돌아온다", win(46.5, 50, () => v3(0, 1.8, -1)), "hot");
}
function updT2(t, dt) { WT += dt; simTube(TL.playing ? dt * TL.speed : 0, P2(t)); }
function graphT2(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const Na = METALS.Na.W, P = P2(t);
  const sets = [[], [{ nm: 436, I: 0.5, W: Na, lab: "파란빛 436 nm" }], [{ nm: 436, I: 0.5, W: Na, dash: 1, col: "#7c8ea4", lab: "세기 ×1" }, { nm: 436, I: 1, W: Na, lab: "세기 ×2" }],
    [{ nm: 436, I: 1, W: Na, dash: 1, col: "#7c8ea4", lab: "파란빛 436 nm" }, { nm: 546, I: 1, W: Na, col: "#66e09a", lw: 4.5, lab: "초록빛 546 nm: 0" }],
    [{ nm: 436, I: 0.7, W: Na, vs: 1, lab: "파란빛 436 nm" }], [{ nm: 436, I: 0.7, W: Na, vs: 1, lab: "파란빛 436 nm" }, { nm: 365, I: 0.7, W: Na, vs: 1, lab: "자외선 365 nm" }],
    [{ nm: 436, I: 0.7, W: Na, vs: 1, lab: "파란빛 436 nm" }, { nm: 365, I: 0.7, W: Na, vs: 1, lab: "자외선 365 nm" }]][i];
  ivGraph(g, W, Hh, sets, i ? P : null, "광전류 (μA) — 금속: 나트륨");
  if (i === 0) { g.fillStyle = "#a9b9cc"; g.font = "18px 'Noto Sans KR', sans-serif"; g.fillText("빛을 비추면 그래프가 그려진다", 120, 220); }
}

// ═════════════════════════ ④ 직접 실험하기 ═════════════════════════
const PF = { metal: "Na", nm: 436, I: 0.6, V: 1.5, msg: "" };
let REC = [];
const ST_F = [
  { n: "과제 1: 정지 전압 재기", t0: 0, p: ["Na", 436, 0.6, 1.5], d: H`<b>전압</b> 밀대를 (−) 쪽으로 천천히 내려 전류가 <b>막 0이 되는</b> 전압을 찾고 <b>정지 전압 기록</b>을 누르자. 최대 운동 에너지 $E_{k,\max} = eV_s$ 이다.` },
  { n: "과제 2: 세기를 바꿔도?", t0: 20, p: ["Na", 405, 0.3, -0.3], d: H`빛의 <b>세기</b>만 바꿔 보자. 광전류(포화 전류)는 세기에 비례하지만, 전류가 0이 되는 <b>정지 전압은 그대로</b>이다.` },
  { n: "과제 3: 문턱 파장 찾기", t0: 40, p: ["K", 620, 1, 1.5], d: H`칼륨 판에 빨간빛을 아무리 세게 비춰도 전류가 없다. <b>파장</b>을 조금씩 줄여 전류가 처음 흐르는 <b>문턱 파장</b>을 찾자. ($\lambda_0 = hc/W$)` },
  { n: "과제 4: 금속을 바꾸면", t0: 60, p: ["Zn", 405, 1, 1.5], d: H`아연은 일함수가 커서 보라색 빛으로도 광전자가 나오지 않는다. 몇 nm 보다 짧은 <b>자외선</b>이 필요할까? — 검전기 실험에서 자외선이 필요했던 까닭이다.` },
  { n: "과제 5: 플랑크 상수 구하기", t0: 80, p: ["Na", 365, 0.6, 0], d: H`같은 금속에서 파장을 서너 가지로 바꿔 가며 정지 전압을 기록하자. 진동수–정지 전압 그래프의 <b>기울기 × e</b> 가 플랑크 상수 $h$, 가로축과 만나는 점이 문턱 진동수 $f_0$ 이다 (밀리컨, 1916).` }];
const CAM_F = [[v3(0.6, -1.2, 0), 24, -Math.PI / 2 - 0.25, 1.32]];
function buildT4() { buildTube(); setMetal(PF.metal); NT.gkey = ""; }
const PFP = () => ({ nm: PF.nm, I: PF.I, V: PF.V, W: METALS[PF.metal].W, on: true });
function updT4(t, dt) {
  WT += dt; simTube(dt, PFP()); $("meterV").textContent = `${NT.cur.toFixed(2)} μA`;
  const key = [PF.metal, PF.nm, PF.I, PF.V, REC.length].join("|");
  if (key !== NT.gkey) { NT.gkey = key; graphT4(); syncT4(); }
}
function applyPreset(i) { const p = ST_F[i].p; PF.metal = p[0]; PF.nm = p[1]; PF.I = p[2]; PF.V = p[3]; PF.msg = ""; if (NT.cm) setMetal(PF.metal); syncT4(true); }
function syncT4(sl) {
  if (!$("lamSl")) return;
  if (sl) { $("lamSl").value = PF.nm; $("intSl").value = Math.round(PF.I * 100); $("vSl").value = PF.V; }
  document.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", b.dataset.m === PF.metal));
  const E = eph(PF.nm), m = METALS[PF.metal];
  $("lamOut").innerHTML = `<b style="color:${lite(PF.nm)}">${PF.nm} nm</b> (${wlName(PF.nm)})`;
  $("intOut").textContent = Math.round(PF.I * 100) + "%"; $("vOut").textContent = (PF.V >= 0 ? "+" : "−") + Math.abs(PF.V).toFixed(2) + " V";
  $("fOut").innerHTML = H`진동수 $f = ${f14(PF.nm).toFixed(2)}\times10^{14}\ \text{Hz}$ · 빛알 하나 $hf = ${E.toFixed(2)}\ \text{eV}$<br>${m.n}의 일함수 $W = ${m.W.toFixed(2)}\ \text{eV}$ · 광전류 <b>${curOf(PFP()).toFixed(2)} μA</b>`;
  $("recMsg").innerHTML = PF.msg;
  $("recTab").innerHTML = REC.length ? `<tr><th>금속</th><th>파장</th><th>진동수 (10¹⁴ Hz)</th><th>정지 전압</th></tr>` + REC.map((r) => `<tr><td>${METALS[r.m].n}</td><td>${r.nm} nm</td><td>${r.f.toFixed(2)}</td><td>${r.vs.toFixed(2)} V</td></tr>`).join("") : `<tr><td>아직 기록이 없다.</td></tr>`;
}
function recordVs() {
  const P = PFP(), Ek = eph(PF.nm) - P.W, I = curOf(P);
  if (Ek <= 0) PF.msg = "<b style='color:#ff8a7a'>이 빛으로는 광전자가 나오지 않는다</b> — 진동수가 문턱 진동수보다 작다.";
  else if (PF.V > 0 || I > 0.02) PF.msg = "전압을 (−) 쪽으로 더 내려 전류가 <b>0</b>이 되는 곳에서 눌러 주세요.";
  else if (-PF.V > Ek + 0.06) PF.msg = "너무 많이 내렸다 — 전류가 <b>막 0이 되는</b> 전압을 찾아 주세요.";
  else { REC = REC.filter((r) => !(r.m === PF.metal && r.nm === PF.nm)); REC.push({ m: PF.metal, nm: PF.nm, f: f14(PF.nm), vs: -PF.V }); PF.msg = `<b style='color:#66e09a'>기록했다</b>: ${METALS[PF.metal].n}, ${PF.nm} nm, 정지 전압 ${(-PF.V).toFixed(2)} V`; }
  syncT4();
}
function fitRec(m) { const a = REC.filter((r) => r.m === m); if (a.length < 2) return null; const n = a.length, sx = a.reduce((s, r) => s + r.f, 0), sy = a.reduce((s, r) => s + r.vs, 0), sxx = a.reduce((s, r) => s + r.f * r.f, 0), sxy = a.reduce((s, r) => s + r.f * r.vs, 0), D = n * sxx - sx * sx; if (Math.abs(D) < 1e-9) return null; const k = (n * sxy - sx * sy) / D, b = (sy - k * sx) / n; return { k, b, n }; }
function graphT4() {
  const cv = $("graph"); if (cv) { const g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height); ivGraph(g, cv.width, cv.height, [{ nm: PF.nm, I: PF.I, W: METALS[PF.metal].W }], PFP(), `광전류 (μA) — ${METALS[PF.metal].n}, ${PF.nm} nm`); }
  const c2 = $("graph2"); if (!c2) return; const g = c2.getContext("2d"), W = c2.width, Hh = c2.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 74, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif";
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 15, 0, 3.2, [[0, "0"], [5, "5"], [10, "10"], [15, "15"]], [[0, "0"], [1, "1"], [2, "2"], [3, "3 V"]], "진동수 (×10¹⁴ Hz)", null);
  const cols = { Cs: "#ffd24a", K: "#ff9ad2", Na: "#7fe7ff", Zn: "#9dff8a", Cu: "#ff9a5a" };
  let line = 0;
  for (const m of Object.keys(METALS)) {
    const pts2 = REC.filter((r) => r.m === m); if (!pts2.length) continue;
    const fit = fitRec(m);
    if (fit) { g.strokeStyle = cols[m]; g.lineWidth = 2.5; g.setLineDash([8, 6]); const f0 = -fit.b / fit.k; g.beginPath(); g.moveTo(A.X(clamp(f0, 0, 15)), A.Y(Math.max(0, fit.k * clamp(f0, 0, 15) + fit.b))); g.lineTo(A.X(15), A.Y(fit.k * 15 + fit.b)); g.stroke(); g.setLineDash([]);
      g.fillStyle = cols[m]; g.font = `16px ${F}`; g.fillText(`${METALS[m].n}: h ≈ ${(fit.k * 16.02).toFixed(2)}×10⁻³⁴ J·s, f₀ ≈ ${f0.toFixed(2)}×10¹⁴ Hz`, 14, 52 + 20 * line++); }
    pts2.forEach((r) => { g.fillStyle = cols[m]; g.beginPath(); g.arc(A.X(r.f), A.Y(r.vs), 6.5, 0, 2 * Math.PI); g.fill(); });
  }
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("정지 전압 기록", 14, 26);
  if (!REC.length) { g.fillStyle = "#7c8ea4"; g.font = `17px ${F}`; g.fillText("기록한 점이 여기에 찍힌다", 130, 220); }
  else if (!line) { g.fillStyle = "#7c8ea4"; g.font = `16px ${F}`; g.fillText("같은 금속에서 두 점 이상 기록하면 직선을 긋는다", 14, 52); }
}
function bindT4() {
  document.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { PF.metal = b.dataset.m; setMetal(PF.metal); PF.msg = ""; setPlay(false); syncT4(); }));
  $("lamSl").oninput = (e) => { PF.nm = +e.target.value; PF.msg = ""; setPlay(false); syncT4(); };
  $("intSl").oninput = (e) => { PF.I = +e.target.value / 100; setPlay(false); syncT4(); };
  $("vSl").oninput = (e) => { PF.V = +e.target.value; setPlay(false); syncT4(); };
  document.querySelectorAll("[data-dv]").forEach((b) => (b.onclick = () => { PF.V = clamp(+(PF.V + +b.dataset.dv).toFixed(2), -3, 3); setPlay(false); syncT4(true); }));
  $("recBtn").onclick = recordVs; $("recClr").onclick = () => { REC = []; PF.msg = ""; syncT4(); };
  syncT4(true); NT.gkey = ""; setPlay(false);
}

// ═════════════════════════ ③ 아인슈타인의 광양자설 ═════════════════════════
const NP = {};
const ES = 1.6, WNa = METALS.Na.W, YF = -WNa * ES;   // 에너지 1 eV = 화면 1.6, 진공 준위 y = 0
const SLOT = (k) => -12.6 + 1.3 * k;
const ST_P = [
  { n: "파동설의 예상", t0: 0, d: H`빛이 <b>파동</b>이라면 빛의 에너지는 금속 표면에 고르게 퍼져 전자에 <b>조금씩 쌓인다</b>. 그렇다면 ⓐ 어떤 색의 빛이든 오래 비추면 전자가 나오고 ⓑ 밝을수록 더 빠른 전자가 나오며 ⓒ 어두운 빛이면 나오기까지 <b>시간이 걸려야</b> 한다 — 실험은 모두 아니었다.` },
  { n: "빛알: E = hf", t0: 9, d: H`1905년 아인슈타인: 빛은 에너지 $E = hf$ 를 가진 알갱이, <b>광자(빛알)</b>의 흐름이다. 진동수 $f$ 가 클수록 빛알 하나의 에너지가 크다. 빨간빛 1.89 eV, 초록 2.27 eV, 보라 3.06 eV, 자외선 4.13 eV.` },
  { n: "일함수: 금속을 빠져나오는 문턱", t0: 16, d: H`금속 속 전자는 원자핵들에 붙잡혀 있다. 전자를 금속 밖으로 꺼내는 데 필요한 최소 에너지가 <b>일함수</b> $W$ 이다. 나트륨은 $W = 2.36\ \text{eV}$ — 사다리의 높이와 같다.` },
  { n: "hf < W: 아무리 많아도 못 나온다", t0: 23, d: H`빛알 <b>하나</b>는 전자 <b>하나</b>에게 에너지를 한꺼번에 준다. 빨간 빛알(1.89 eV)은 문턱(2.36 eV)을 넘지 못해 전자가 다시 내려앉는다(열이 된다). 빛알이 아무리 많아도 둘이 힘을 합치지 못한다 → <b>문턱 진동수</b>.` },
  { n: "hf > W: 곧바로 튀어나온다", t0: 31, d: H`보라 빛알(3.06 eV)을 받은 전자는 문턱을 넘고 남는 에너지를 운동 에너지로 가지고 <b>곧바로</b> 튀어나온다: $E_{k,\max} = hf - W = 3.06 - 2.36 = 0.70\ \text{eV}$. 에너지를 모을 시간이 필요 없다.` },
  { n: "밝은 빛 = 빛알이 많다", t0: 38, d: H`빛을 밝게 하면 빛알의 <b>수</b>가 늘어 튀어나오는 전자의 수(광전류)가 늘어난다. 하지만 빛알 하나의 에너지는 그대로라 전자의 최대 운동 에너지(높이)는 <b>같다</b>.` },
  { n: "진동수를 높이면 더 빠르게", t0: 45, d: H`자외선(300 nm, 4.13 eV) 빛알을 받은 전자는 $4.13 - 2.36 = 1.77\ \text{eV}$ 로 더 높이, 더 빠르게 날아간다. 최대 운동 에너지는 진동수에 <b>일차 함수</b>로 커진다: $E_{k,\max} = hf - W$.` },
  { n: "밀리컨의 검증 (1916)", t0: 52, d: H`밀리컨은 광양자설이 틀렸음을 보이려고 10년 동안 정밀하게 쟀지만, 결과는 아인슈타인의 식과 꼭 맞았다. 금속마다 직선의 위치(일함수)는 달라도 <b>기울기는 모두 h</b> 이다. 1921년 아인슈타인은 이 연구로 노벨상을 받았다.` }];
const CAM_P = [[v3(-4, -1.5, 0), 34, -Math.PI / 2, 1.42], [v3(2, -1, 0), 34, -Math.PI / 2, 1.45], [v3(-3, -2, 0), 32, -Math.PI / 2 - 0.1, 1.42], [v3(-5, -2, 0), 27, -Math.PI / 2 - 0.12, 1.42], [v3(-3, -1.5, 0), 24, -Math.PI / 2 - 0.15, 1.42], [v3(-1, -1, 0), 32, -Math.PI / 2 - 0.12, 1.42], [v3(0, 0, 0), 34, -Math.PI / 2 - 0.12, 1.42], [v3(-1, 0, 0), 36, -Math.PI / 2 - 0.15, 1.38]];
const EV3 = [];
[[24, 2], [24.7, 6], [25.3, 4], [26, 1], [26.6, 7], [27.3, 3], [28, 5], [28.8, 0], [29.5, 8]].forEach(([t, k], j) => EV3.push({ t, k, nm: 656, lab: j === 0 }));
EV3.push({ t: 33, k: 4, nm: 405, lab: 1 });
[39, 39.4, 39.9, 40.3, 40.8, 41.2, 41.7, 42.1, 42.6, 43.1].forEach((t, j) => EV3.push({ t, k: (j * 4) % 9, nm: 405 }));
[[46.3, 2, 300, 1], [47.5, 6, 405, 1], [48.7, 4, 300], [49.9, 1, 405], [51, 7, 300]].forEach(([t, k, nm, lab]) => EV3.push({ t, k, nm, lab }));
[[53.4, 3, 254], [54.5, 6, 300], [55.6, 1, 405], [56.7, 5, 656]].forEach(([t, k, nm]) => EV3.push({ t, k, nm }));
EV3.forEach((e) => { e.E = eph(e.nm); e.Ek = e.E - WNa; e.top = YF + e.E * ES; e.x = SLOT(e.k); e.spd = 4 + 7 * Math.sqrt(Math.max(0, e.Ek)); e.end = e.Ek > 0 ? e.t + 0.5 + (17 - e.x) / e.spd : e.t + 1.3; });
const BARS = [656, 546, 405, 300];
function buildPhoton() {
  sweep(); setGlow(); for (const k in NP) delete NP[k];
  // 금속과 전자의 바다
  NP.block = box(13, 9 + YF, 4, v3(-7.5, (YF - 9) / 2, 0), M("#41597d", { a: 0.5, e: 0.3, s: 0.5 }), INFO.metalBlock);
  const N = 2600, Pp = new Float32Array(N * 3), Cc = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const y = YF - 0.25 - 4.8 * Math.pow(hsh(i, 2), 0.7); Pp.set([-13.8 + 12.6 * hsh(i, 1), y, -1.8 + 3.6 * hsh(i, 3)], i * 3); Cc.set([0.37, 0.82, 1, 0.5], i * 4); }
  NP.sea = pts(Pp, Cc, 0.16, 0.55);
  NP.slot = []; for (let k = 0; k < 9; k++) NP.slot.push(ball(0.42, v3(SLOT(k), YF + 0.21, 0), emat(COL.e), INFO.electron));
  // 진공 준위와 일함수
  const dash = []; for (let x = -15; x < 17; x += 0.8) { const m = B.MeshBuilder.CreateBox("ds", { width: 0.45, height: 0.05, depth: 0.05 }, scene); m.position.set(x, 0, 0); dash.push(m); }
  const dl = B.Mesh.MergeMeshes(dash, true); dl.material = emat("#cfe3ff"); dl.isPickable = false;
  NP.wb = [wire([v3(-0.5, YF, 0), v3(-0.5, -0.02, 0)], 0.06, emat("#ffd24a")), wire([v3(-0.85, 0, 0), v3(-0.15, 0, 0)], 0.05, emat("#ffd24a")), wire([v3(-0.85, YF, 0), v3(-0.15, YF, 0)], 0.05, emat("#ffd24a"))];
  // 빛알 에너지 막대
  NP.bars = BARS.map((nm, j) => { const x = 3 + 3.2 * j, c = wlHex(nm), b = cyl(0.7, 1, v3(x, YF, 0), emat(c, 0.75)); b.setPivotPoint(v3(0, -0.5, 0)); const o = new Pho(1.6, 0.22, 0.06); return { nm, x, b, o, E: eph(nm) }; });
  // 파동설
  NP.waves = [0, 1, 2].map(() => wtube(260, 0.06, emat("#ff5a4a", 0.85)));
  // 사건마다: 빛알, 전자, 에너지 화살표
  NP.ev = EV3.map((e) => {
    const c = wlHex(e.nm), o = { o: new Pho(1.8, 0.24, 0.06), el: ball(0.42, v3(e.x, YF, 0), emat(COL.e)), ar: cyl(0.16, 1, v3(e.x, YF + 0.5, 0), emat(c, 0.85)), tip: cyl(0.5, 0.45, v3(e.x, 0, 0), emat(c, 0.85), null, { dt: 0, db: 0.5 }), ek: cyl(0.09, 1, v3(e.x + 0.5, 0, 0), emat("#66e09a")) };
    o.ar.setPivotPoint(v3(0, -0.5, 0)); o.ek.setPivotPoint(v3(0, -0.5, 0)); [o.el, o.ar, o.tip, o.ek].forEach((m) => m.setEnabled(false));
    if (e.lab) { o.tg = tag(`hf = ${e.E.toFixed(2)} eV`, () => (TL.t > e.t && TL.t < e.t + 2.4 ? v3(e.x - 1.6, (YF + e.top) / 2, 0) : null), "val"); if (e.Ek > 0) tag(H`$E_k$ = ${e.Ek.toFixed(2)} eV`, () => (TL.t > e.t + 0.45 && TL.t < e.end ? v3(Math.min(15, e.x + 0.5 + (TL.t - e.t - 0.5) * e.spd), e.top + 0.75, 0) : null), "hot"); else tag("✘ 다시 내려앉는다 → 열", () => (TL.t > e.t + 0.4 && TL.t < e.t + 1.8 ? v3(e.x, e.top + 0.9, 0) : null), "dim"); }
    return o;
  });
  tag("진공 준위 E = 0 (금속 밖, 멈춘 전자)", v3(10.5, 0.55, 0), "dim");
  tag("금속(나트륨) 속 전자", v3(-7.5, YF - 5.2, 0), "dim");
  tag(H`일함수 $W$ = 2.36 eV`, () => (TL.t >= 16 ? v3(1.6, YF / 2, 0) : null), "na");
  NP.acc = tag("", () => (TL.t < 9 ? v3(-7.5, YF + 2.6, 0) : null), "hot");
  tag("파동설: 에너지가 고르게 퍼져 조금씩 쌓인다(?)", win(0.3, 9, () => v3(4, 6.5, 0)), "dim");
  NP.barTags = NP.bars.map((b) => tag(`${b.nm} nm · ${b.E.toFixed(2)} eV`, () => (TL.t >= 9.6 && TL.t < 23 ? v3(b.x, YF + b.E * ES + 1.6, 0) : null), "val"));
  tag("밝게 해도 높이(Ek)는 같다", win(39.5, 45, () => v3(9, eph(405) * ES + YF + 1.4, 0)), "hot");
}
function updPhoton(t, dt) {
  WT += dt;
  const st = stageIdx(t);
  // 파동설
  const w0 = t < 9; NP.waves.forEach((m, j) => { m.setEnabled(w0); if (!w0) return; const x0 = -11 + 4.5 * j, d = v3(-0.55, -1, 0).normalize(), pp = v3(-d.y, d.x, 0), L = 13, A = 0.55;
    setTube(m, (i, p, n) => { const s = (i / (n - 1)) * L, q = A * Math.sin((2 * Math.PI * s) / 1.3 + WT * 7); p.set(x0 - d.x * (L - s) + pp.x * q, YF + 0.3 - d.y * (L - s) + pp.y * q, 0); }); });
  const amp = w0 ? 0.06 + 0.22 * smooth(0.5, 8.5, t) : 0;
  if (w0) NP.acc.el.textContent = `전자 하나에 쌓인 에너지 ${(0.004 * t * t).toFixed(2)} eV / 필요 2.36 eV (어두운 빛이면 몇 분)`;
  // 사건
  const busy = new Array(9).fill(false);
  EV3.forEach((e, j) => {
    const o = NP.ev[j], on = t > e.t - 1.15 && t < e.end + 1.6;
    if (!on) { o.o.hide(); [o.el, o.ar, o.tip, o.ek].forEach((m) => m.setEnabled(false)); return; }
    if (t < e.end) busy[e.k] = true;
    // 빛알
    if (t < e.t) { const d = v3(-0.6, -1, 0).normalize(), u = (t - (e.t - 1.15)) / 1.15, L = 9; o.o.place(v3(e.x, YF + 0.3, 0).subtract(d.scale(L * (1 - u))), d, e.nm, 1); } else o.o.hide();
    // 전자와 화살표
    const rise = smooth(e.t, e.t + 0.45, t), fade = 1 - smooth(e.end - 0.2, e.end + 1.5, t);
    let ex = e.x, ey = YF + 0.21 + (e.top - YF) * rise;
    if (e.Ek <= 0 && t > e.t + 0.45) ey = lerp(e.top, YF + 0.21, smooth(e.t + 0.45, e.t + 1.25, t));
    if (e.Ek > 0 && t > e.t + 0.45) { ex = e.x + (t - e.t - 0.45) * e.spd; ey = e.top + 0.21; }
    o.el.setEnabled(t >= e.t && t < e.end); o.el.position.set(ex, ey, 0);
    const hA = (e.top - YF) * rise; o.ar.setEnabled(t >= e.t && fade > 0.02); o.ar.scaling.y = Math.max(0.01, hA - 0.4); o.ar.material.alpha = 0.85 * fade;
    o.tip.setEnabled(t >= e.t && fade > 0.02); o.tip.position.y = YF + Math.max(0.01, hA - 0.4) + 0.22; o.tip.material.alpha = 0.85 * fade;
    const ekOn = e.Ek > 0 && t > e.t + 0.45 && fade > 0.02; o.ek.setEnabled(ekOn); if (ekOn) { o.ek.position.set(e.x + 0.5, 0.5, 0); o.ek.scaling.y = e.Ek * ES; o.ek.material.alpha = fade; }
  });
  NP.slot.forEach((m, k) => { m.setEnabled(!busy[k]); m.position.y = YF + 0.21 + (amp ? amp * Math.sin(WT * 9 + k * 1.3) : 0.03 * Math.sin(WT * 3 + k)); });
  // 빛알 에너지 막대
  const bOn = t >= 9 && t < 23; NP.bars.forEach((b, j) => { b.b.setEnabled(bOn); if (!bOn) { b.o.hide(); return; } const g = smooth(9.6 + 0.5 * j, 11 + 0.5 * j, t), h = Math.max(0.01, b.E * ES * g); b.b.scaling.y = h; b.b.position.y = YF + 0.5; b.o.place(v3(b.x + 0.8 + 0.25 * Math.sin(WT * 3 + j), YF + h + 0.8, 0), v3(1, 0, 0), b.nm, 1); });
  const wbOn = t >= 16; NP.wb.forEach((m) => m.setEnabled(wbOn));
}
function graphPhoton(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 78, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif";
  if (i === 0) {
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 10, 0, 3, [[0, "0"], [5, "빛의 세기"], [10, ""]], [[0, "0"], [1, "1"], [2, "2"], [3, "3"]], "", null);
    g.setLineDash([9, 7]); curve(g, (x) => 0.25 * x, 0, 10, A.X, A.Y, "#ff8a7a", 3.5); g.setLineDash([]);
    if (t > 4) curve(g, () => 0.7, 0, 10, A.X, A.Y, "#7fe7ff", 4);
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("광전자의 최대 운동 에너지 (eV)", 14, 26);
    g.font = `16px ${F}`; g.fillStyle = "#ff8a7a"; g.fillText("┅ 파동설의 예상: 밝을수록 커진다", 14, 52); if (t > 4) { g.fillStyle = "#7fe7ff"; g.fillText("━ 실제 (보라 405 nm): 세기와 상관없다", 14, 72); }
    return;
  }
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 13, 0, 5.2, [[0, "0"], [5, "5"], [10, "10"]], [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]], "진동수 (×10¹⁴ Hz)", null);
  const h14 = 0.41357;   // eV / (10¹⁴ Hz)
  g.setLineDash(i >= 2 ? [8, 6] : []); curve(g, (f) => h14 * f, 0, 12.6, A.X, A.Y, i >= 2 ? "rgba(255,255,255,.55)" : "#ffffff", 3); g.setLineDash([]);
  g.font = `16px ${F}`; g.fillStyle = "#ffffff"; g.fillText("E = hf (빛알 하나의 에너지)", A.X(6.2), A.Y(h14 * 12) - 6);
  if (i === 1) BARS.forEach((nm) => { const f = f14(nm); g.fillStyle = wlHex(nm); g.beginPath(); g.arc(A.X(f), A.Y(h14 * f), 7, 0, 2 * Math.PI); g.fill(); });
  const line = (Wm, col, name, up) => { const f0 = Wm / h14; curve(g, (f) => h14 * f - Wm, f0, 13, A.X, A.Y, col, 4); g.fillStyle = col; g.beginPath(); g.arc(A.X(f0), A.Y(0), 6, 0, 2 * Math.PI); g.fill(); g.textAlign = "right"; g.fillText(name, R - 2, A.Y(h14 * 13 - Wm) + (up ? -10 : 22)); g.textAlign = "left"; };
  if (i >= 2) {
    line(WNa, "#7fe7ff", "나트륨");
    const f0 = WNa / h14; g.fillStyle = "#7fe7ff"; g.fillText(`f₀ = ${f0.toFixed(2)}`, A.X(f0) + 8, Bm - 10);
    const fx0 = 9; g.strokeStyle = "#ffd24a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(A.X(fx0), A.Y(h14 * fx0)); g.lineTo(A.X(fx0), A.Y(h14 * fx0 - WNa)); g.stroke(); g.fillStyle = "#ffd24a"; g.fillText("W", A.X(fx0) + 8, A.Y(h14 * fx0 - WNa / 2));
  }
  if (i >= 7) { line(METALS.Cs.W, "#ffd24a", "세슘", 1); line(METALS.Zn.W, "#9dff8a", "아연"); }
  EV3.forEach((e) => { if (i < 3 || t < e.t + 0.45) return; const f = f14(e.nm); g.fillStyle = wlHex(e.nm); g.beginPath(); g.arc(A.X(f), A.Y(Math.max(0, e.Ek)), 7, 0, 2 * Math.PI); g.fill(); if (e.Ek <= 0) { g.fillStyle = "#ff8a7a"; g.fillText("✘", A.X(f) - 6, A.Y(0) - 16); } });
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(i === 1 ? "빛알 하나의 에너지 (eV)" : "광전자의 최대 운동 에너지 (eV)", 14, 26);
  g.font = `16px ${F}`; if (i >= 2) { g.fillStyle = "#7fe7ff"; g.fillText("━ E_k,max = hf − W", 14, 52); } if (i >= 7) { g.fillStyle = "#ffd24a"; g.fillText("기울기 = h: 모든 금속에서 같다", 180, 52); }
}

// ═════════════════════════ ⑤ 광전 효과의 이용 ═════════════════════════
const NU = {};
const X2 = v3(70, 0, 0), X3 = v3(140, 0, 0);
const DYN = []; for (let k = 0; k < 10; k++) DYN.push(v3(-7.4 + 1.9 * k, k % 2 ? 1.25 : -1.25, 0));
const ANODE = v3(11.6, 0, 0), PCATH = v3(-12.4, 0, 0);
const ST_U = [
  { n: "광전자 증배관: 빛알 하나를 잡는다", t0: 0, d: H`관 앞쪽 안쪽 면에 일함수가 작은 금속(알칼리 금속)을 얇게 입힌 <b>광전 음극</b>이 있다. 빛알 <b>하나</b>가 들어오면 광전 효과로 전자 <b>하나</b>가 튀어나온다.` },
  { n: "다이노드: 전자가 불어난다", t0: 8, d: H`전자는 100 V씩 높아지는 전극(<b>다이노드</b>)에 차례로 부딪히고, 부딪힐 때마다 전자 약 4개를 새로 떼어 낸다. 10단을 지나면 $4^{10} \approx 10^6$ 개 — 빛알 하나가 잴 수 있는 전류 신호가 된다.` },
  { n: "수퍼카미오칸데", t0: 18, d: H`일본 가미오카 광산 지하 1000 m의 물탱크(물 5만 톤) 벽에 지름 50 cm 광전자 증배관 약 <b>11,000개</b>가 붙어 있다. 중성미자가 물속 전자를 때리면 생기는 희미한 빛(체렌코프 빛)의 고리를 잡는다(2002·2015 노벨상).` },
  { n: "디지털카메라의 이미지 센서", t0: 28, d: H`이미지 센서의 화소(포토다이오드)마다 빛알이 반도체 속 전자를 떼어 내고, 떼어 낸 전자가 화소에 <b>쌓인다</b>. 쌓인 전자 수가 그 화소의 밝기가 된다(내부 광전 효과). 스마트폰 카메라에는 화소가 수천만 개 있다.` },
  { n: "정리: 빛 → 전자 → 신호", t0: 38, d: H`위에서 보면 화소마다 쌓인 전자의 양이 그림이 된다. 광전 효과는 빛알 하나하나를 전기 신호로 바꾸는 방법 — 카메라, 광센서, 의료 영상(PET), 천문 관측, 입자 물리 실험에 쓰인다.` }];
const CAM_U = [[v3(-8, 0, 0), 22, -Math.PI / 2 - 0.3, 1.22], [v3(0, 0, 0), 31, -Math.PI / 2 - 0.12, 1.2], [X2.add(v3(0, 0, 2)), 50, -Math.PI / 2, 1.33], [X3.add(v3(0, 0.5, 0)), 21, -Math.PI / 2 - 0.45, 0.95], [X3.add(v3(0, 0, 1.2)), 27, -Math.PI / 2, 0.03]];
const GAIN = 4;
const hopT = (k) => 9 + 0.75 * k;
function buildUse() {
  sweep(); setGlow(); for (const k in NU) delete NU[k];
  // 광전자 증배관
  noGlow(cyl(7.2, 26, v3(0, 0, 0), glassMat(), null, { rz: Math.PI / 2, tess: 64 }));
  NU.pc = cyl(6.6, 0.06, PCATH, emat("#d9a441", 0.55), INFO.pcath, { rz: Math.PI / 2, tess: 64 });
  const fr = B.MeshBuilder.CreateTorus("fr", { diameter: 5.2, thickness: 0.18, tessellation: 56 }, scene); fr.rotation.z = Math.PI / 2; fr.position.x = -9.8; fr.material = metal("#9aa7b8"); fr.isPickable = false;
  NU.dm = DYN.map((p, k) => { const m = box(1.6, 0.16, 3.2, p, metal("#a7b3c4", 0.1), INFO.dynode); m.rotation.z = k % 2 ? -0.38 : 0.38; return m; });
  NU.an = box(0.2, 2.6, 3.0, ANODE, metal("#c4ccd8", 0.3), INFO.panode);
  for (let k = 0; k < 12; k++) wire([v3(12.6, -1.6 + (k % 6) * 0.64, k < 6 ? -0.9 : 0.9), v3(14.6, -1.6 + (k % 6) * 0.64, k < 6 ? -0.9 : 0.9)], 0.05, M("#9aa4b4", { e: 0.2 }));
  cyl(7.4, 1.6, v3(13.6, 0, 0), M("#2a2f3a", { e: 0.12 }), null, { rz: Math.PI / 2, tess: 48 });
  NU.ph = new Pho(2.4, 0.3, 0.07); NU.ph2 = new Pho(2.4, 0.3, 0.07);
  NU.el = swarm(90, COL.e, 0.2); NU.jit = []; for (let j = 0; j < 90; j++) NU.jit.push([rr(-0.55, 0.55), rr(-1.2, 1.2), rr(-0.4, 0.4)]);
  tag("광전 음극", PCATH.add(v3(0, 4.2, 0)), "dim"); tag("다이노드 (100 V씩 높아진다)", v3(0, 3.0, -2), "dim"); tag("양극 → 신호", ANODE.add(v3(0, 2.4, 0)), "dim");
  tag("빛알 하나", win(1.2, 3.1, () => PCATH.add(v3(-4.2, 1.2, 0))), "hot"); tag("광전자 하나", win(3.1, 8, () => PCATH.add(v3(2.6, -2.2, 0))), "hot");
  DYN.forEach((p, k) => tag(k === 9 ? `4¹⁰ ≈ 100만` : String(GAIN ** (k + 1)), () => (TL.t > hopT(k) + 0.1 && TL.t < 18 ? (k === 9 ? ANODE.add(v3(0.6, -2.2, 0)) : p.add(v3(0, k % 2 ? 1.0 : -1.0, 0))) : null), k === 9 ? "hot" : "val"));
  // 수퍼카미오칸데
  const tank = B.MeshBuilder.CreateCylinder("tank", { diameter: 30, height: 20, arc: 0.5, tessellation: 64, sideOrientation: B.Mesh.DOUBLESIDE, enclose: false }, scene);
  tank.rotation.y = Math.PI; tank.position.copyFrom(X2); tank.material = M("#16233a", { e: 0.25, s: 0.1 }); tank.metadata = { info: INFO.superK };
  const fl = B.MeshBuilder.CreateDisc("fl", { radius: 15, arc: 0.5, tessellation: 48, sideOrientation: B.Mesh.DOUBLESIDE }, scene); fl.rotation.x = Math.PI / 2; fl.position.copyFrom(X2.add(v3(0, -10, 0))); fl.material = M("#1b2a44", { e: 0.2 }); fl.isPickable = false;
  NU.pm = []; for (let r = 0; r < 14; r++) for (let c = 0; c < 36; c++) { const a = Math.PI * (c + 0.5) / 36, y = -8.8 + 1.36 * r; NU.pm.push(X2.add(v3(14.3 * Math.cos(a), y, 14.3 * Math.sin(a)))); }
  NU.pmD = new Dyn(sphereM(10), NU.pm.length, "#ffffff", INFO.pmtWall, vcMat(0.04));
  NU.pm.forEach((p, i) => { NU.pmD.set(i, p, p.subtract(X2).multiplyByFloats(-1, 0, -1), 0.95, 0.5, 0.95); });
  NU.mu0 = X2.add(v3(-1.5, 1.2, 1.5)); NU.muD = v3(0.1, -0.06, 1).normalize();
  NU.pmT = NU.pm.map((q) => { const d = q.subtract(NU.mu0), s = V.Dot(d, NU.muD), ang = Math.acos(clamp(s / d.length(), -1, 1)); return Math.abs(ang - 0.73) < 0.075 ? 20.4 + d.length() / 14 : -1; });
  NU.trk = wtube(2, 0.09, emat("#ffffff")); NU.cone = wtube(2, 0.05, emat("#7fd8ff"));
  tag("광전자 증배관 약 11,000개", X2.add(v3(0, 11.2, 8)), "dim"); NU.cnt = tag("", win(19.5, 28, () => X2.add(v3(-12, -11.5, 0))), "hot");
  tag("체렌코프 빛의 고리", win(21.5, 28, () => X2.add(v3(0, 0, 13))), "hot"); tag("뮤온(중성미자가 만든 입자)", win(19.6, 23, () => NU.mu0.add(v3(0, 1.2, 0))), "dim");
  // 이미지 센서
  const GW = 40, GH = 26, cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const g = cv.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, GW, GH); g.fillStyle = "#fff"; g.font = "bold 22px 'Noto Sans KR', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("빛", GW / 2 - 8, GH / 2 + 1);
  g.beginPath(); g.arc(GW - 8, 7, 4.2, 0, 2 * Math.PI); g.fill();
  const id = g.getImageData(0, 0, GW, GH).data; NU.img = []; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) NU.img.push(0.06 + 0.94 * (id[(j * GW + i) * 4] / 255));
  NU.GW = GW; NU.GH = GH; NU.cum = []; let s = 0; NU.img.forEach((v) => NU.cum.push((s += v))); NU.sum = s;
  box(GW * 0.5 + 1, 0.5, GH * 0.5 + 1, X3.add(v3(0, -0.3, 0)), M("#2b3240", { e: 0.15, s: 0.5 }), INFO.sensor);
  NU.px = new Dyn(B.MeshBuilder.CreateBox("px", { size: 1 }, scene), GW * GH, "#ffffff", INFO.pixel, vcMat(0.08));
  NU.rain = swarm(70, "#ffffff", 0.16);
  tag("화소마다 쌓인 전자", win(30, 38, () => X3.add(v3(0, 4.2, -7))), "hot");
  NU.lastT = 0;
}
const pxAt = (i, j) => X3.add(v3((i - (NU.GW - 1) / 2) * 0.5, 0, ((NU.GH - 1) / 2 - j) * 0.5));
function updUse(t, dt) {
  WT += dt;
  // 빛알 → 광전 음극
  const pOn = t > 1.6 && t < 3.0; if (pOn) NU.ph.place(PCATH.add(v3(-7 * (1 - smooth(1.6, 3.0, t)) - 0.1, 0, 0)), v3(1, 0, 0), 430, 1); else NU.ph.hide();
  const S = NU.el; for (let j = 0; j < S.n; j++) S.hide(j);
  if (t > 3 && t < 9.05) { const u = smooth(3, 4.6, t), p = V.Lerp(PCATH.add(v3(0.3, 0.4, 0)), DYN[0], u); p.y -= Math.sin(Math.PI * u) * 1.2; S.set(0, p, null, 0.3); }
  for (let k = 0; k < 10; k++) {
    const a = hopT(k), b = a + 0.75; if (t < a || t > b + 0.05) continue;
    const u = smooth(a, b, t), from = DYN[k], to = k < 9 ? DYN[k + 1] : ANODE, n = Math.min(GAIN ** (k + 1), S.n);
    for (let j = 0; j < n; j++) { const J = NU.jit[j], p = V.Lerp(from, to, u); p.x += J[0] * Math.sin(Math.PI * u); p.y += (from.y > 0 ? -1 : 1) * Math.sin(Math.PI * u) * 0.9 + J[1] * 0.3 * Math.sin(Math.PI * u); p.z += J[2] * 2.4 * (0.4 + u); S.set(j, p, null, n > 20 ? 0.16 : 0.22); }
  }
  S.flush();
  NU.dm.forEach((m, k) => flash(m.material, bump(t, hopT(k), 0.18) * 0.9, "#7fe7ff"));
  flash(NU.an.material, bump(t, hopT(9) + 0.75, 0.3) * 1.2, "#7fe7ff");
  // 수퍼카미오칸데
  const muOn = t > 19.4 && t < 28; NU.trk.setEnabled(muOn); NU.cone.setEnabled(false);
  if (muOn) { const L = 9 * smooth(19.5, 20.8, t); setTube(NU.trk, (i, p) => p.copyFrom(NU.mu0.add(NU.muD.scale(i ? Math.max(0.05, L) : 0)))); }
  let lit = 0;
  NU.pm.forEach((p, i) => { const tt = NU.pmT[i]; let k = 0; if (tt > 0 && t > tt && t < 28.5) { k = Math.exp(-(t - tt) / 5) * (0.75 + 0.25 * hsh(i, 9)); lit++; } NU.pmD.setCol(i, [0.3 + 0.7 * k, 0.24 + 0.74 * k, 0.1 + 0.6 * k]); });
  NU.pmD.flush(true); if (muOn) NU.cnt.el.textContent = `빛을 받은 광전자 증배관 ${lit}개`;
  // 이미지 센서
  if (t < NU.lastT - 0.05) NU.rain.clear(); NU.lastT = t;
  const fill = smooth(28.8, 36.5, t), R = NU.rain, sdt = TL.playing ? dt * TL.speed : 0;
  if (t > 28.6 && t < 36.5 && sdt > 0) { NU.racc = (NU.racc || 0) + sdt * 40; while (NU.racc >= 1) { NU.racc -= 1; const i = R.free(); if (i < 0) break; const u = rnd() * NU.sum; let q = NU.cum.findIndex((c) => c >= u); if (q < 0) q = 0; R.on[i] = 1; R.p[i].copyFrom(pxAt(q % NU.GW, Math.floor(q / NU.GW))).addInPlaceFromFloats(0, 9, 0); R.a[i] = q; } }
  for (let i = 0; i < R.n; i++) { if (!R.on[i]) continue; R.p[i].y -= sdt * 16; if (R.p[i].y < X3.y + 0.3) { R.on[i] = 0; R.hide(i); continue; } R.set(i, R.p[i], null, R.d); }
  R.flush();
  for (let j = 0; j < NU.GH; j++) for (let i = 0; i < NU.GW; i++) {
    const q = j * NU.GW + i, c = NU.img[q] * fill * (0.92 + 0.08 * hsh(i, j, Math.floor(t * 3))), h = 0.06 + 3.2 * c, p = pxAt(i, j); p.y += h / 2;
    NU.px.set(q, p, null, 0.44, h, 0.44); NU.px.setCol(q, [lerp(0.13, 1, c), lerp(0.19, 0.95, c), lerp(0.28, 0.6, c)]);
  }
  NU.px.flush(true);
}
function graphUse(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 74, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif";
  if (i <= 1) {
    const A = axes(g, W, Hh, L, R, T, Bm, -0.6, 10.6, 0, 6.6, [[0, "음극"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], [[0, "1"], [2, "10²"], [4, "10⁴"], [6, "10⁶"]], "다이노드 번호", null);
    for (let k = 0; k <= 10; k++) { const on = k === 0 ? t > 3 : t > hopT(k - 1) + 0.6, v = k * Math.log10(GAIN); g.fillStyle = on ? (k === 10 ? "#ffd24a" : "#7fe7ff") : "rgba(127,231,255,.15)"; g.fillRect(A.X(k) - 13, A.Y(v), 26, A.Y(0) - A.Y(v) + (k === 0 ? 0 : 0)); if (k === 0) { g.fillRect(A.X(0) - 13, A.Y(0) - 3, 26, 3); } }
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("전자의 수 (눈금 하나 = 100배)", 14, 26); g.font = `16px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("한 단마다 약 4배 → 10단이면 약 100만 배", 14, 52);
    return;
  }
  if (i === 2) {
    const qe = mono([[250, 18], [300, 25], [350, 28], [400, 27], [450, 22], [500, 14], [550, 6.5], [600, 2], [650, 0.4], [700, 0]]);
    const A = axes(g, W, Hh, L, R, T, Bm, 250, 700, 0, 32, [[300, "300"], [400, "400"], [500, "500"], [600, "600"], [700, "700 nm"]], [[0, "0"], [10, "10"], [20, "20"], [30, "30%"]], "빛의 파장", null);
    for (let w = 380; w < 700; w += 4) { g.fillStyle = wlHex(w); g.globalAlpha = 0.35; g.fillRect(A.X(w), Bm - 8, A.X(w + 4) - A.X(w) + 1, 8); } g.globalAlpha = 1;
    curve(g, (w) => qe(w), 250, 700, A.X, A.Y, "#ffd24a", 4);
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("양자 효율: 빛알 100개 중 광전자 수", 14, 26); g.font = `16px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("알칼리 금속 음극 — 긴 파장(빨강)에서는 문턱을 못 넘는다", 14, 52);
    return;
  }
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 20, 0, 12, [[0, "0"], [5, "5"], [10, "10"], [15, "15"], [20, "20"]], [[0, "0"], [5, "5"], [10, "10"]], "받은 빛알 수 (×1000)", null);
  curve(g, (n) => Math.min(10, 0.6 * n), 0, 20, A.X, A.Y, "#ffd24a", 4);
  g.setLineDash([8, 6]); g.strokeStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.moveTo(L, A.Y(10)); g.lineTo(R, A.Y(10)); g.stroke(); g.setLineDash([]);
  g.font = `16px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("화소가 가득 참 (더 밝아도 하얗게)", A.X(7.5), A.Y(10) - 10);
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("화소에 쌓인 전자 수 (×1000)", 14, 26); g.font = `16px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("빛알을 받은 만큼 전자가 쌓인다 (효율 약 60%)", 14, 52);
}

// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  jar: H`<b>검전기</b> — 금속 막대 끝에 얇은 금박 두 장을 매단 기구. 전하를 띠면 두 금박이 같은 종류의 전하를 나눠 가져 서로 밀어내며 벌어진다.`,
  stopper: H`<b>마개(절연체)</b> — 금속 막대를 유리병과 떼어 놓아 전하가 빠져나가지 않게 한다.`,
  rod: H`<b>금속 막대</b> — 아연판과 금박을 잇는다. 전하가 막대를 따라 자유롭게 옮겨 간다.`,
  zinc: H`<b>아연판</b> — 아연의 일함수는 약 4.3 eV. 파장이 약 290 nm보다 짧은 자외선이어야 전자가 튀어나온다. 표면이 산화되면 잘 안 되므로 사포로 닦아서 쓴다.`,
  leaf: H`<b>금박</b> — 아주 얇은 금 조각. 가벼워서 작은 전기력에도 벌어진다.`,
  lampUV: H`<b>등</b> — 자외선은 수은등(석영관)으로, 빨간빛은 밝은 등에 빨간 필터를 끼워 비춘다.`,
  glass: H`<b>유리판</b> — 보통 유리는 가시광선은 통과시키지만 파장이 약 320 nm보다 짧은 자외선은 흡수한다.`,
  base: H`<b>광전관 받침</b> — 음극과 양극의 도선이 이곳을 지나 밖으로 나온다.`,
  cathode: H`<b>음극(광전 음극)</b> — 빛을 받는 금속판. 일함수가 작은 알칼리 금속(나트륨, 칼륨, 세슘)을 쓰면 가시광선으로도 광전자가 나온다.`,
  anode: H`<b>양극</b> — 광전자를 모으는 전극. 여기서는 빛과 전자가 잘 보이도록 그물로 그렸다.`,
  wire: H`<b>도선</b> — 양극에 닿은 광전자가 도선을 따라 전원과 전류계를 지나 음극으로 돌아온다. 그래서 회로에 전류가 흐른다.`,
  supply: H`<b>전원 장치</b> — 음극에 대한 양극의 전압을 정한다. (+)이면 광전자를 끌어당기고, (−)이면 되밀어 낸다.`,
  ammeter: H`<b>전류계</b> — 광전류는 마이크로암페어(μA, 100만분의 1 A) 정도로 아주 작다. 1 μA는 1초에 전자 약 6×10¹²개가 지나가는 전류이다.`,
  lamp: H`<b>광원과 필터</b> — 수은등의 선 스펙트럼(365, 405, 436, 546, 578 nm)에서 한 색만 골라 비춘다. 밀리컨도 수은등을 썼다.`,
  metalBlock: H`<b>금속 속 전자</b> — 금속에는 원자에서 떨어져 나와 자유롭게 움직이는 전자가 많다. 하지만 금속 밖으로 나가려면 일함수만큼의 에너지가 필요하다.`,
  electron: H`<b>전자</b> — 질량 $9.11\times10^{-31}\ \text{kg}$, 전하 $-1.6\times10^{-19}\ \text{C}$.`,
  pcath: H`<b>광전 음극</b> — 유리 안쪽에 알칼리 금속 화합물을 얇게 입힌 막. 빛알 100개 중 약 25개가 광전자를 만든다(양자 효율 약 25%).`,
  dynode: H`<b>다이노드</b> — 빠르게 부딪힌 전자 하나가 표면에서 전자 여러 개를 떼어 낸다(2차 전자 방출). 다음 다이노드가 약 100 V 더 높아 전자를 끌어당긴다.`,
  panode: H`<b>양극</b> — 불어난 전자 약 100만 개를 모아 짧은 전류 펄스(신호)로 내보낸다.`,
  superK: H`<b>수퍼카미오칸데</b> — 지름 39 m, 높이 42 m의 원통 물탱크. 1998년 중성미자 진동을 발견했고(2015 노벨상), 1987년에는 초신성에서 온 중성미자를 잡았다(2002 노벨상, 앞선 가미오칸데).`,
  pmtWall: H`<b>광전자 증배관</b> — 지름 50 cm. 깜깜한 물속에서 빛알 하나까지 잡아낸다.`,
  sensor: H`<b>이미지 센서</b> — 규소(실리콘) 반도체 위에 화소가 바둑판처럼 늘어서 있다. 화소 하나의 크기는 1 μm 안팎이다.`,
  pixel: H`<b>화소(포토다이오드)</b> — 빛알이 규소 속 전자를 떼어 내면 화소에 전자가 쌓인다. 노출이 끝나면 쌓인 전자 수를 읽어 밝기로 바꾼다.`,
};

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const metalTable = () => `<table class="cmp pt"><tr><th>금속</th><th>일함수 W</th><th>문턱 파장 λ₀</th></tr>${Object.values(METALS).map((m) => `<tr><td>${m.n}</td><td>${m.W.toFixed(2)} eV</td><td>${Math.round(HC / m.W)} nm</td></tr>`).join("")}</table><p style="font-size:12px">일함수는 표면 상태에 따라 조금씩 다르게 측정된다.</p>`;
const curMeter = () => ["광전류", `${(NT.cur || 0).toFixed(2)} μA`];
const TABS = {
  scope: { name: "① 발견: 검전기", unit: "s", build: buildScope, update: updScope, dur: 44, stages: ST_E, cam: CAM_E[0], onStage: (i) => camTo(...CAM_E[i]), graph: graphScope,
    ui: (t, i) => hlRows("etab", i, (s) => s),
    meter: (t) => { const q = qE(t); return ["아연판의 전하", (q < -0.02 ? "(−) " : q > 0.02 ? "(+) " : "") + Math.round(Math.abs(q) * 100) + "%"]; },
    panel: () => `<section class="card"><h2>광전 효과의 발견</h2>
      <p>금속에 빛을 비추면 전자가 튀어나오는 현상이 <b>광전 효과</b>이다. 1887년 헤르츠가 처음 알아챘고, 1888년 할바크스가 검전기 위의 아연판으로 이 실험을 했다. 금박이 벌어진 정도로 아연판의 전하를 본다.</p>${lg([[COL.e, "전자"], ["#b98cff", "자외선 빛알"], ["#ff3b2f", "빨간 빛알"], ["#7fd8ff", "(−) 전하"], ["#ff8a7a", "(+) 전하"]])}</section>
      <section class="card"><h3>아연판의 전하</h3><canvas id="graph" class="gr" width="500" height="380"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>실험 결과</h3><table class="cmp" id="etab"><tr><th>아연판</th><th>비춘 빛</th><th>금박</th><th>까닭</th></tr>
        <tr data-s="1"><td>(−)</td><td>센 빨간빛</td><td>그대로</td><td>전자가 나오지 않는다</td></tr>
        <tr data-s="2"><td>(−)</td><td>자외선</td><td>오므라든다</td><td>전자가 튀어나온다</td></tr>
        <tr data-s="3"><td>(−)</td><td>유리판 + 자외선</td><td>그대로</td><td>유리가 자외선을 흡수</td></tr>
        <tr data-s="4"><td>(+)</td><td>자외선</td><td>그대로</td><td>나온 전자가 되돌아온다</td></tr></table></section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("헤르츠의 우연한 발견 (1887)", "전자기파를 만들고 받는 실험을 하던 헤르츠는 받는 쪽 불꽃 틈에 자외선이 닿으면 불꽃이 더 잘 튄다는 것을 알아챘다. 무엇 때문인지는 몰랐다 — 전자가 발견된 것은 10년 뒤인 1897년이다.")}
        ${fact("튀어나온 것은 전자 (1899~1902)", "J. J. 톰슨과 레나르트는 빛을 받은 금속에서 나오는 입자의 전하와 질량의 비가 음극선(전자)과 같다는 것을 보였다. 레나르트는 광전자의 최대 속력이 빛의 세기와 상관없다는 이상한 결과도 얻었다.")}
        ${fact("왜 아연에는 자외선이어야 할까", "아연의 일함수는 약 4.3 eV로, 빛알의 에너지가 이보다 커야 한다. 파장으로는 약 290 nm보다 짧은 자외선이다. 가시광선의 빛알은 1.6~3.3 eV밖에 안 된다.")}
        ${fact("유리와 석영", "보통 유리는 짧은 자외선을 흡수한다. 그래서 자외선을 내는 수은등이나 살균등은 자외선이 통과하는 석영 유리로 만든다.")}
        ${fact("햇볕에 피부가 타는 까닭", "자외선 빛알 하나의 에너지는 가시광선보다 커서 피부 세포의 분자를 바꿀 수 있다. 아무리 밝은 빨간 등을 쬐어도 피부가 타지 않는 것과 같은 원리이다.")}
      </section>
      ${selCard}` },
  tube: { name: "② 광전관 실험", unit: "s", build: buildT2, update: updT2, dur: 56, stages: ST_T, cam: CAM_T[0], onStage: (i) => camTo(...CAM_T[i]), graph: graphT2, meter: curMeter,
    ui: (t, i) => hlRows("ttab", i, (s) => s),
    panel: () => `<section class="card"><h2>광전관 실험 — 네 가지 수수께끼</h2>
      <p>광전관은 빛을 받는 금속판(음극)과 전자를 모으는 양극을 진공 유리관에 넣은 것이다. 빛의 <b>색(진동수)</b>, <b>세기</b>, 두 극 사이의 <b>전압</b>을 바꾸며 광전류를 잰다. 음극은 나트륨(일함수 2.36 eV).</p>${lg([[COL.e, "광전자"], ["#3d6bff", "빛알(색 = 파장)"], [COL.cu, "도선"]])}</section>
      <section class="card"><h3>전류–전압 그래프</h3><canvas id="graph" class="gr" width="500" height="430"></canvas><p style="font-size:12.5px">흰 점이 지금 상태이다. 전압을 충분히 높이면 광전자가 모두 양극에 닿아 전류가 더 늘지 않는다(포화 전류). 전류가 0이 되는 (−)전압이 정지 전압이다.</p></section>
      ${stagesCard()}
      <section class="card"><h3>실험 결과와 파동설</h3><table class="cmp" id="ttab"><tr><th>실험 결과</th><th>빛이 파동이라면?</th></tr>
        <tr data-s="1"><td>빛을 비추자마자 광전자가 나온다</td><td>어두운 빛이면 에너지가 쌓일 때까지 기다려야 한다</td></tr>
        <tr data-s="2"><td>세기를 키우면 광전자 <b>수</b>만 늘어난다</td><td>세기를 키우면 더 빠른 전자가 나와야 한다</td></tr>
        <tr data-s="3"><td>문턱 진동수보다 작으면 아무리 세도 안 나온다</td><td>세기만 크면 어떤 색이든 나와야 한다</td></tr>
        <tr data-s="5"><td>진동수가 클수록 정지 전압(최대 운동 에너지)이 크다</td><td>진동수와 상관없어야 한다</td></tr></table></section>
      ${eqCard("식", [[H`eV_s = E_{k,\max} = \tfrac12 m v_{\max}^2`, "정지 전압 V_s로 광전자의 최대 운동 에너지를 잰다 (e = 1.6×10⁻¹⁹ C)"], [H`I_{\text{포화}} \propto \text{빛의 세기}`, "포화 전류는 1초에 튀어나오는 광전자 수에 비례한다"], [H`1\ \text{eV} = 1.6\times10^{-19}\ \text{J}`, "전자 하나가 1 V의 전압을 지날 때 얻는 에너지"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("왜 진공일까", "관 속에 공기가 있으면 광전자가 공기 분자와 부딪혀 에너지를 잃는다. 그러면 광전자의 운동 에너지를 정확히 잴 수 없다.")}
        ${fact("알칼리 금속을 쓰는 까닭", "나트륨·칼륨·세슘은 바깥 껍질의 전자 하나가 약하게 묶여 있어 일함수가 작다. 그래서 가시광선으로도 광전 효과가 일어난다.")}
        ${fact("포화 전류가 생기는 까닭", "광전자는 여러 방향으로 튀어나온다. 양극 전압이 작으면 옆으로 나간 전자가 양극에 닿지 못한다. 전압을 높이면 이 전자들까지 끌려와 결국 모두 모인다 — 이 탭의 전류는 같은 운동 법칙으로 계산했다.")}
        ${fact("영화의 소리", "옛날 영화 필름 가장자리에는 소리가 밝고 어두운 무늬로 찍혀 있었다. 빛을 통과시켜 광전관으로 받으면 무늬대로 전류가 변해 소리가 났다.")}
      </section>
      ${selCard}` },
  photon: { name: "③ 아인슈타인의 광양자설", unit: "s", build: buildPhoton, update: updPhoton, dur: 58, stages: ST_P, cam: CAM_P[0], onStage: (i) => camTo(...CAM_P[i]), graph: graphPhoton,
    ui: (t, i) => hlRows("ptab", i, (s) => s),
    panel: () => `<section class="card"><h2>광양자설 — 빛은 알갱이다</h2>
      <p>1905년 아인슈타인은 빛이 에너지 $hf$ 를 가진 알갱이(광자, 빛알)의 흐름이라고 보았다. 화면은 <b>에너지 사다리</b>이다: 위로 갈수록 에너지가 크고, 점선(진공 준위)보다 높이 올라간 전자만 금속 밖으로 나간다.</p>${lg([[COL.e, "전자"], ["#ffd24a", "일함수 W"], ["#66e09a", "운동 에너지 Eₖ"], ["#b98cff", "빛알이 준 에너지 hf"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="430"></canvas></section>
      ${stagesCard()}
      ${eqCard("식", [[H`E = hf = \frac{hc}{\lambda},\quad h = 6.63\times10^{-34}\ \text{J}\cdot\text{s}`, "빛알 하나의 에너지 (h: 플랑크 상수)"], [H`E_{k,\max} = hf - W`, "아인슈타인의 광전 방정식"], [H`W = hf_0 = \frac{hc}{\lambda_0}`, "문턱 진동수 f₀, 문턱 파장 λ₀"], [H`E\,[\text{eV}] = \frac{1240}{\lambda\,[\text{nm}]}`, "계산할 때 쓰기 좋은 꼴"]])}
      <section class="card"><h3>파동설과 광양자설</h3><table class="cmp" id="ptab"><tr><th>실험 결과</th><th>광양자설의 설명</th></tr>
        <tr data-s="3"><td>문턱 진동수가 있다</td><td>빛알 하나가 전자 하나에게 에너지를 준다. $hf < W$ 이면 몇 개가 와도 못 나온다</td></tr>
        <tr data-s="4"><td>빛을 비추자마자 나온다</td><td>에너지를 한꺼번에 받으므로 모을 시간이 필요 없다</td></tr>
        <tr data-s="5"><td>세기 ↑ → 광전자 수 ↑</td><td>밝은 빛 = 빛알이 많은 빛</td></tr>
        <tr data-s="6"><td>진동수 ↑ → 최대 운동 에너지 ↑</td><td>$E_{k,\max} = hf - W$</td></tr></table></section>
      <section class="card"><h3>금속의 일함수</h3>${metalTable()}</section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("플랑크의 양자 (1900)", "플랑크는 뜨거운 물체가 내는 빛의 스펙트럼을 설명하려고 빛의 에너지가 $hf$ 덩어리로만 주고받아진다고 가정했다. 플랑크 자신은 계산을 위한 꾀로 여겼지만, 아인슈타인은 빛 자체가 알갱이라고 보았다.")}
        ${fact("1905년, 기적의 해", "스물여섯 살 특허청 직원 아인슈타인은 이 해에 광양자설, 브라운 운동, 특수 상대성 이론, $E = mc^2$ 논문을 잇달아 냈다.")}
        ${fact("노벨상은 상대성 이론이 아니라", "아인슈타인의 1921년 노벨 물리학상은 ‘이론 물리학에 대한 공헌, 특히 광전 효과 법칙의 발견’에 대한 것이었다.")}
        ${fact("밀리컨의 반전", "밀리컨은 빛이 알갱이라는 생각을 믿지 않았다. 그러나 1916년 자신의 정밀한 측정이 아인슈타인의 식과 맞고 h 값도 플랑크의 값과 같다는 것을 발표했다(1923 노벨상).")}
        ${fact("빛은 파동일까, 입자일까", "간섭·회절은 파동으로, 광전 효과는 입자로 설명된다. 빛은 두 성질을 모두 가진다(이중성). 1924년 드브로이는 거꾸로 전자도 파동이라고 생각했다.")}
        ${fact("‘광자(photon)’라는 이름", "1926년 미국의 화학자 루이스가 붙였다. 아인슈타인은 ‘광양자(빛의 양자)’라고 불렀다.")}
      </section>
      ${selCard}` },
  free: { name: "④ 직접 실험하기", unit: "s", build: buildT4, update: updT4, dur: 100, stages: ST_F, cam: CAM_F[0], onStage: (i) => applyPreset(i), bind: bindT4, meter: curMeter,
    panel: () => `<section class="card"><h2>직접 실험하기</h2>
      <p>금속, 빛의 파장과 세기, 양극 전압을 바꾸며 광전류를 재자. 아래 <b>과제</b>를 누르면 그 과제의 처음 상태가 된다.</p>
      <div class="man">금속 ${Object.entries(METALS).map(([k, m]) => `<button type="button" data-m="${k}">${m.n}</button>`).join("")}</div>
      <div class="man"><span style="min-width:64px">파장</span><input type="range" id="lamSl" min="200" max="700" step="1"><span id="lamOut" style="min-width:110px"></span></div>
      <div class="spec"></div><div class="sl"><span>200 nm 자외선</span><span>가시광선</span><span>700 nm</span></div>
      <div class="man"><span style="min-width:64px">빛의 세기</span><input type="range" id="intSl" min="0" max="100" step="1"><span id="intOut" style="min-width:48px"></span></div>
      <div class="man"><span style="min-width:64px">양극 전압</span><input type="range" id="vSl" min="-3" max="3" step="0.01"><span id="vOut" style="min-width:64px"></span></div>
      <div class="man"><span style="min-width:64px">미세 조정</span>${[-0.1, -0.01, 0.01, 0.1].map((d) => `<button type="button" data-dv="${d}">${d > 0 ? "+" : "−"}${Math.abs(d)} V</button>`).join("")}</div>
      <div id="fOut" class="eq" style="font-size:13.5px;line-height:1.8"></div>
      <div class="man"><button type="button" id="recBtn" style="background:var(--acc);color:#04222a;font-weight:700;border:0">정지 전압 기록</button><button type="button" id="recClr">기록 지우기</button></div>
      <div id="recMsg" style="font-size:13px;color:var(--sub);min-height:20px"></div></section>
      <section class="card"><h3>전류–전압 그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      <section class="card"><h3>진동수–정지 전압 그래프</h3><canvas id="graph2" class="gr" width="500" height="400"></canvas><table class="cmp pt" id="recTab"></table></section>
      ${stagesCard()}
      ${eqCard("이렇게 구한다", [[H`eV_s = hf - W\ \Rightarrow\ V_s = \frac{h}{e}f - \frac{W}{e}`, "진동수–정지 전압 그래프는 직선이다"], [H`h = e \times (\text{기울기})`, "기울기 단위가 V/(10¹⁴ Hz)이면 h = 기울기 × 1.6×10⁻³³ J·s"], [H`\lambda_0 = \frac{hc}{W} = \frac{1240}{W\,[\text{eV}]}\ \text{nm}`, "문턱 파장"]])}
      <section class="card"><h3>금속의 일함수</h3>${metalTable()}</section>
      ${selCard}` },
  use: { name: "⑤ 광전 효과의 이용", unit: "s", build: buildUse, update: updUse, dur: 46, stages: ST_U, cam: CAM_U[0], onStage: (i) => camTo(...CAM_U[i], 1300), graph: graphUse,
    ui: (t, i) => hlRows("utab", i, (s) => s),
    panel: () => `<section class="card"><h2>광전 효과의 이용 — 빛알을 세는 기술</h2>
      <p>광전 효과를 쓰면 빛알 하나하나를 전자로, 전자를 전기 신호로 바꿀 수 있다. 아주 어두운 빛을 잡는 <b>광전자 증배관</b>과 사진을 찍는 <b>이미지 센서</b>를 본다.</p>${lg([[COL.e, "전자"], ["#d9a441", "광전 음극"], ["#ffd24a", "빛을 받은 증배관 / 밝은 화소"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>쓰이는 곳</h3><table class="cmp" id="utab"><tr><th>기술</th><th>하는 일</th></tr>
        <tr data-s="1"><td>광전자 증배관</td><td>빛알 하나까지 잡는다: 천문 관측, 의료 영상(PET), 입자 실험</td></tr>
        <tr data-s="2"><td>중성미자 관측소</td><td>물속의 희미한 체렌코프 빛을 잡아 중성미자를 찾는다</td></tr>
        <tr data-s="3"><td>이미지 센서 (CCD, CMOS)</td><td>디지털카메라, 스마트폰, 우주 망원경</td></tr>
        <tr data-s="4"><td>광센서·조도 센서</td><td>자동문, 가로등 자동 점등, 화면 밝기 조절</td></tr></table></section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("1987년 초신성의 중성미자", "1987년 2월 대마젤란은하의 초신성에서 온 중성미자 11개를 가미오칸데의 광전자 증배관이 잡았다. 고시바 마사토시는 2002년 노벨상을 받았다.")}
        ${fact("CCD의 노벨상", "보일과 스미스는 1969년 빛을 받아 쌓인 전하를 차례로 옮겨 읽는 CCD를 발명해 2009년 노벨 물리학상을 받았다. 허블 우주 망원경도 CCD로 사진을 찍는다.")}
        ${fact("외부 광전 효과와 내부 광전 효과", "금속 밖으로 전자가 튀어나오는 것이 (외부) 광전 효과이다. 반도체 속에서 묶여 있던 전자가 풀려나 움직일 수 있게 되는 것은 내부 광전 효과로, 이미지 센서·태양 전지·광다이오드가 이 원리를 쓴다.")}
        ${fact("태양 전지", "태양 전지에서는 빛알이 반도체 속 전자를 풀어 주고, p–n 접합의 전기장이 전자를 한쪽으로 보내 전류가 흐른다. 규소의 띠 간격은 1.1 eV라 적외선 일부까지 쓴다.")}
        ${fact("야간 투시경", "어두운 곳에서 들어온 빛알을 광전 음극에서 전자로 바꾸고, 전자를 수천 배로 불린 뒤 형광 화면에 부딪혀 다시 빛으로 보여 준다.")}
      </section>
      ${selCard}` },
};
