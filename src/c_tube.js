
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
