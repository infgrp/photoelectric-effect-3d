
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
