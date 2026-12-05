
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
