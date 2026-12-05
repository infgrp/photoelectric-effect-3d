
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
