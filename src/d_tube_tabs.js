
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
