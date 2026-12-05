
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
