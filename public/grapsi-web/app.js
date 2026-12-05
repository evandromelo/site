/* app.js — Interface, carta psicrométrica SVG, interação, exportação e impressão.
 * Depende de grapsi-core.js (window.GRAPSI) e jsPDF (window.jspdf). */
(function () {
  "use strict";
  const G = window.GRAPSI;
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";

  // ---------------- i18n ----------------
  const I18N = {
    pt: { subtitle:"Web · Carta Psicrométrica", input:"Entrada de dados", mode_state:"Ponto de estado",
      mode_heat:"Aquec./Resfr.", mode_humid:"Umidificação", mode_mix:"Mistura", altitude:"Altitude (m)",
      tbs:"Bulbo seco (°C)", tbs_pe:"Temperatura Bulbo seco (°C)", tbs_ini:"Tbs inicial (°C)", second:"A outra propriedade", ur:"UR inicial (%)", tbs_final:"Tbs final (°C)",
      ur_final:"UR final (%)", humid_hint:"Umidificação adiabática (entalpia constante).", flow:"Vazão (m³/s)",
      calc:"Calcular e plotar", results:"Resultados", no_result:"Calcule um ponto para ver as propriedades.",
      plotted:"Pontos e processos", empty_points:"Nenhum ponto plotado.", clear:"Limpar tudo",
      scale:"Escala do gráfico", apply:"Aplicar escala", reset:"Restaurar", fit:"Ajustar", tutorial:"Tutorial", tut_ok:"Entendi",
      exp_svg:"SVG", exp_png:"PNG", exp_pdf:"PDF", print:"Imprimir",
      p_tbs:"Temperatura de Bulbo seco", p_tbu:"Temperatura de Bulbo molhado", p_tpo:"Temperatura Ponto de orvalho", p_ur:"Umidade relativa",
      p_rm:"Razão de mistura", p_patm:"Pressão atmosférica", p_pvs:"Pressão vapor saturado", p_pv:"Pressão parcial vapor",
      p_h:"Entalpia", p_ve:"Volume específico", p_flow:"Fluxo de massa", prop:"Propriedade", val:"Valor",
      point:"Ponto", process:"Processo", mix:"Mistura", condensed:"(condensação)", saved:"Projeto salvo",
      linkcopied:"Link copiado para a área de transferência",
      cat_state:"Ponto de Estado", cat_proc:"Processos", proc_type:"Tipo de processo",
      proc_heat:"Aquecimento ou Resfriamento", proc_mix:"Mistura de dois fluxos de ar",
      proc_humid_ur:"Umidificação adiabática: umidade relativa final",
      proc_humid_rm:"Umidificação adiabática: razão de mistura final",
      proc_humid_t:"Umidificação adiabática: temperatura final",
      lbl_ur_final:"UR final (%)", lbl_rm_final:"Razão de mistura final (g/kg)", lbl_t_final:"Temperatura final (°C)",
      calc_state:"Calcular ponto", calc_proc:"Plotar processo",
      atmp:"Pressão atm. (kPa)", alt_word:"Altitude",
      help_state:"Defina um estado do ar pelo bulbo seco e uma segunda propriedade.",
      help_heat:"Sensível: aquece/resfria mantendo a razão de mistura constante.",
      help_humid:"Adiabática: umidifica mantendo a entalpia constante.",
      help_mix:"Mistura de duas correntes de ar (informadas por vazão)." },
    en: { subtitle:"Web · Psychrometric Chart", input:"Data input", mode_state:"State point",
      mode_heat:"Heat/Cool", mode_humid:"Humidification", mode_mix:"Mixing", altitude:"Altitude (m)",
      tbs:"Dry bulb (°C)", tbs_pe:"Dry-bulb temperature (°C)", tbs_ini:"Initial Tdb (°C)", second:"Other property", ur:"Initial RH (%)", tbs_final:"Final Tdb (°C)",
      ur_final:"Final RH (%)", humid_hint:"Adiabatic humidification (constant enthalpy).", flow:"Flow (m³/s)",
      calc:"Calculate & plot", results:"Results", no_result:"Compute a point to see properties.",
      plotted:"Points & processes", empty_points:"No points plotted.", clear:"Clear all",
      scale:"Chart scale", apply:"Apply scale", reset:"Reset", fit:"Fit", tutorial:"Tutorial", tut_ok:"Got it",
      exp_svg:"SVG", exp_png:"PNG", exp_pdf:"PDF", print:"Print",
      p_tbs:"Dry-bulb temperature", p_tbu:"Wet-bulb temperature", p_tpo:"Dew-point temperature", p_ur:"Relative humidity",
      p_rm:"Humidity ratio", p_patm:"Atm. pressure", p_pvs:"Sat. vapor pressure", p_pv:"Partial vapor pressure",
      p_h:"Enthalpy", p_ve:"Specific volume", p_flow:"Mass flow", prop:"Property", val:"Value",
      point:"Point", process:"Process", mix:"Mixture", condensed:"(condensation)", saved:"Project saved",
      linkcopied:"Link copied to clipboard",
      cat_state:"State Point", cat_proc:"Processes", proc_type:"Process type",
      proc_heat:"Heating or Cooling", proc_mix:"Mixing of two air streams",
      proc_humid_ur:"Adiabatic humidification: final relative humidity",
      proc_humid_rm:"Adiabatic humidification: final humidity ratio",
      proc_humid_t:"Adiabatic humidification: final temperature",
      lbl_ur_final:"Final RH (%)", lbl_rm_final:"Final humidity ratio (g/kg)", lbl_t_final:"Final temperature (°C)",
      calc_state:"Calculate point", calc_proc:"Plot process",
      atmp:"Atm. pressure (kPa)", alt_word:"Altitude",
      help_state:"Define an air state from dry-bulb plus one more property.",
      help_heat:"Sensible: heat/cool keeping the humidity ratio constant.",
      help_humid:"Adiabatic: humidify keeping enthalpy constant.",
      help_mix:"Mixing of two air streams (given by flow rate)." },
    es: { subtitle:"Web · Carta Psicrométrica", input:"Entrada de datos", mode_state:"Punto de estado",
      mode_heat:"Calent./Enfr.", mode_humid:"Humidificación", mode_mix:"Mezcla", altitude:"Altitud (m)",
      tbs:"Bulbo seco (°C)", tbs_pe:"Temperatura bulbo seco (°C)", tbs_ini:"Tbs inicial (°C)", second:"La otra propiedad", ur:"HR inicial (%)", tbs_final:"Tbs final (°C)",
      ur_final:"HR final (%)", humid_hint:"Humidificación adiabática (entalpía constante).", flow:"Caudal (m³/s)",
      calc:"Calcular y trazar", results:"Resultados", no_result:"Calcule un punto para ver propiedades.",
      plotted:"Puntos y procesos", empty_points:"Ningún punto trazado.", clear:"Limpiar todo",
      scale:"Escala del gráfico", apply:"Aplicar escala", reset:"Restaurar", fit:"Ajustar", tutorial:"Tutorial", tut_ok:"Entendido",
      exp_svg:"SVG", exp_png:"PNG", exp_pdf:"PDF", print:"Imprimir",
      p_tbs:"Temperatura de bulbo seco", p_tbu:"Temperatura de bulbo húmedo", p_tpo:"Temperatura punto de rocío", p_ur:"Humedad relativa",
      p_rm:"Razón de mezcla", p_patm:"Presión atm.", p_pvs:"Presión vapor sat.", p_pv:"Presión parcial vapor",
      p_h:"Entalpía", p_ve:"Volumen específico", p_flow:"Flujo de masa", prop:"Propiedad", val:"Valor",
      point:"Punto", process:"Proceso", mix:"Mezcla", condensed:"(condensación)", saved:"Proyecto guardado",
      linkcopied:"Enlace copiado al portapapeles",
      cat_state:"Punto de Estado", cat_proc:"Procesos", proc_type:"Tipo de proceso",
      proc_heat:"Calentamiento o Enfriamiento", proc_mix:"Mezcla de dos flujos de aire",
      proc_humid_ur:"Humidificación adiabática: humedad relativa final",
      proc_humid_rm:"Humidificación adiabática: razón de mezcla final",
      proc_humid_t:"Humidificación adiabática: temperatura final",
      lbl_ur_final:"HR final (%)", lbl_rm_final:"Razón de mezcla final (g/kg)", lbl_t_final:"Temperatura final (°C)",
      calc_state:"Calcular punto", calc_proc:"Trazar proceso",
      atmp:"Presión atm. (kPa)", alt_word:"Altitud",
      help_state:"Defina un estado del aire con el bulbo seco y una segunda propiedad.",
      help_heat:"Sensible: calienta/enfría manteniendo la razón de mezcla constante.",
      help_humid:"Adiabática: humidifica manteniendo la entalpía constante.",
      help_mix:"Mezcla de dos corrientes de aire (dadas por caudal)." },
  };
  let lang = "pt";
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.pt[k] || k;
  function applyI18n() {
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.getAttribute("data-i18n")); });
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
    updateValLabel(); renderResultsTable(); renderPointList(); drawLegend(); renderTutorial();
    if (document.getElementById("modeHead")) updateModeUI();
  }

  // ---------------- estado ----------------
  const COLORS = ["#c0392b","#2e6da4","#27ae60","#8e44ad","#e67e22","#16a085","#2c3e50","#d35400"];
  let entries = [];            // {type,label,color,points:[stateObj...],dashed}
  let colorIdx = 0;
  let last = null;             // último resultado (para painel)
  let view = { tmin:0, tmax:50, wmax:30 };
  const defaultView = { tmin:0, tmax:50, wmax:30 };
  let chartPatm = 101.325;
  let altitude = 0;

  // ---------------- geometria do gráfico ----------------
  const M = { l:12, r:64, t:22, b:42 };
  let dims = { w:800, h:600 };
  function measure() {
    const a = $("chartArea");
    dims.w = Math.max(360, a.clientWidth);
    dims.h = Math.max(300, a.clientHeight);
  }
  const plotW = () => dims.w - M.l - M.r;
  const plotH = () => dims.h - M.t - M.b;
  const mapX = (T) => M.l + ((T - view.tmin) / (view.tmax - view.tmin)) * plotW();
  const mapY = (W) => M.t + (1 - W / view.wmax) * plotH();
  const invX = (px) => view.tmin + ((px - M.l) / plotW()) * (view.tmax - view.tmin);
  const invY = (py) => view.wmax * (1 - (py - M.t) / plotH());

  // W de saturação (g/kg) a uma temperatura
  function wSat(T) { return G.umidadeAbsoluta1(chartPatm, G.pressaoVaporSaturado(T)) * 1000; }
  // W (g/kg) para uma UR (fração) a T
  function wAtUR(T, ur) { return G.umidadeAbsoluta1(chartPatm, ur * G.pressaoVaporSaturado(T)) * 1000; }

  // ---------------- render SVG ----------------
  function svgEl(name, attrs, text) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function buildInner() {
    const frag = document.createDocumentFragment();
    const W = view.wmax, tmin = view.tmin, tmax = view.tmax;

    // fundo do plot
    frag.appendChild(svgEl("rect", { x:M.l, y:M.t, width:plotW(), height:plotH(), fill:"#ffffff" }));

    // isotermas (verticais)
    const tStep = niceStep(tmax - tmin, 10);
    for (let T = Math.ceil(tmin / tStep) * tStep; T <= tmax + 1e-9; T += tStep) {
      const x = mapX(T);
      frag.appendChild(svgEl("line", { x1:x, y1:M.t, x2:x, y2:M.t + plotH(), stroke:"#e3e8ef", "stroke-width":1 }));
      frag.appendChild(svgEl("text", { x, y:dims.h - M.b + 16, "text-anchor":"middle", class:"svg-iso-label", fill:"#556" }, fmt(T,0)));
    }
    // linhas de W constante (horizontais)
    const wStep = niceStep(W, 8);
    for (let w = 0; w <= W + 1e-9; w += wStep) {
      const y = mapY(w);
      frag.appendChild(svgEl("line", { x1:M.l, y1:y, x2:M.l + plotW(), y2:y, stroke:"#eef2f6", "stroke-width":1 }));
      frag.appendChild(svgEl("text", { x:dims.w - M.r + 8, y:y + 3, class:"svg-iso-label", fill:"#556" }, fmt(w,0)));
    }

    // Traça uma linha interna w(T) [g/kg] começando no eixo TBS (w=0) e terminando
    // exatamente sobre a curva de saturação (UR=100%) — interseções por bisseção.
    const internalLine = (fw) => {
      const N = 300, step = (tmax - tmin) / N;
      const capW = (T) => Math.min(W, wSat(T));            // teto: saturação ou topo do gráfico
      const inside = (T) => { const w = fw(T); return w >= -1e-9 && w <= capW(T) + 1e-9; };
      const ptAt = (T) => { let w = fw(T); w = Math.max(0, Math.min(w, capW(T))); return [mapX(T), mapY(w)]; };
      const bound = (Ta, Tb) => { const ia = inside(Ta); for (let k = 0; k < 42; k++) { const Tm = (Ta + Tb) / 2; if (inside(Tm) === ia) Ta = Tm; else Tb = Tm; } return (Ta + Tb) / 2; };
      const out = [];
      let prevT = tmin, prevIn = inside(tmin);
      if (prevIn) out.push(ptAt(tmin));
      for (let i = 1; i <= N; i++) {
        const T = tmin + i * step, ins = inside(T);
        if (ins !== prevIn) out.push(ptAt(bound(prevIn ? prevT : T, prevIn ? T : prevT)));
        if (ins) out.push(ptAt(T));
        prevT = T; prevIn = ins;
      }
      return out;
    };

    // isolinhas de entalpia (leves, inclinadas)
    for (let E = 10; E <= 160; E += 10) {
      const pts = internalLine((T) => ((E - 1.006 * T) / (2501 + 1.775 * T)) * 1000);
      if (pts.length > 1) frag.appendChild(svgEl("polyline", { points: pts.map(p=>p.join(",")).join(" "),
        fill:"none", stroke:"#f0d9bf", "stroke-width":1 }));
    }

    // isolinhas de volume específico (VE) — tracejadas, cor diferenciada
    const veColor = "#2f9e8f";
    for (let ve = 0.76; ve <= 0.98 + 1e-9; ve += 0.02) {
      const pts = internalLine((T) => (((ve * chartPatm) / (0.28705 * (T + 273.16))) - 1) / 1.6078 * 1000);
      if (pts.length > 1) {
        frag.appendChild(svgEl("polyline", { points: pts.map(p=>p.join(",")).join(" "),
          fill:"none", stroke:veColor, "stroke-width":1, "stroke-dasharray":"4,3" }));
        const pe = pts[pts.length - 1];
        if (pe[0] > M.l + 6 && pe[0] < M.l + plotW() - 6)
          frag.appendChild(svgEl("text", { x:pe[0] + 1, y:Math.min(pe[1] - 3, M.t + plotH() - 4),
            "text-anchor":"middle", class:"svg-iso-label", fill:veColor }, fmt(ve,2)));
      }
    }

    // curvas de UR
    for (let ur = 10; ur <= 90; ur += 10) {
      const pts = clipCurve((T) => wAtUR(T, ur / 100));
      if (pts.length > 1) {
        frag.appendChild(svgEl("polyline", { points: pts.map(p=>p.join(",")).join(" "),
          fill:"none", stroke:"#9fbdda", "stroke-width":1 }));
        const lastp = pts[pts.length - 1];
        if (lastp[1] > M.t + 12) frag.appendChild(svgEl("text",
          { x:lastp[0]-2, y:lastp[1]-2, "text-anchor":"end", class:"svg-iso-label", fill:"#6f93bb" }, ur + "%"));
      }
    }
    // curva de saturação (100% UR)
    const sat = clipCurve((T) => wSat(T));
    if (sat.length > 1) frag.appendChild(svgEl("polyline", { points: sat.map(p=>p.join(",")).join(" "),
      fill:"none", stroke:"#1f4e79", "stroke-width":2.2 }));

    // eixo
    frag.appendChild(svgEl("rect", { x:M.l, y:M.t, width:plotW(), height:plotH(), fill:"none", stroke:"#c3ccd6", "stroke-width":1 }));
    frag.appendChild(svgEl("text", { x:M.l + plotW()/2, y:dims.h - 6, "text-anchor":"middle", class:"svg-axis-label" },
      "Temperatura de bulbo seco (°C)"));
    frag.appendChild(svgEl("text", { x:dims.w - 12, y:M.t - 8, "text-anchor":"end", class:"svg-axis-label", "font-weight":"bold" },
      "Razão de mistura (g/kg)"));

    // processos (linhas) + pontos
    entries.forEach((en) => {
      if (en.points.length > 1) {
        const pl = en.points.filter(inRange).map((p) => [mapX(p.TBS), mapY(p.RM)]);
        if (pl.length > 1) frag.appendChild(svgEl("polyline", { points: pl.map(p=>p.join(",")).join(" "),
          fill:"none", stroke:en.color, "stroke-width":2, "stroke-dasharray": en.dashed ? "5,4" : "" }));
      }
      en.points.forEach((p, i) => {
        if (!inRange(p)) return;
        const x = mapX(p.TBS), y = mapY(p.RM);
        frag.appendChild(svgEl("circle", { cx:x, cy:y, r:4.5, fill:en.color, stroke:"#fff", "stroke-width":1.5 }));
        const lbl = en.points.length > 1 ? (en.tag ? en.tag[i] : String(i + 1)) : en.label;
        frag.appendChild(svgEl("text", { x:x + 7, y:y - 6, class:"svg-point-label", fill:en.color }, lbl));
      });
    });

    // Destaque: altitude e pressão atmosférica (texto maior, logo abaixo da legenda)
    frag.appendChild(svgEl("text", { x: M.l + 8, y: 116,
      "text-anchor":"start", "font-size":17, "font-weight":"bold", fill:"#1f4e79" },
      `${t("alt_word")}: ${fmt(altitude,0)} m    ·    Patm: ${fmt(chartPatm,3)} kPa`));

    return frag;
  }
  const inRange = (p) => p.TBS >= view.tmin - 1e-6 && p.TBS <= view.tmax + 1e-6 && p.RM >= -1e-6 && p.RM <= view.wmax + 1e-6;

  function clipCurve(fn) {
    const pts = [];
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const T = view.tmin + (i / n) * (view.tmax - view.tmin);
      const w = fn(T);
      if (w >= 0 && w <= view.wmax) pts.push([mapX(T), mapY(w)]);
      else if (w > view.wmax) { // interpola saída pelo topo
        break;
      }
    }
    return pts;
  }

  function render() {
    measure();
    const svg = $("chart");
    svg.setAttribute("viewBox", `0 0 ${dims.w} ${dims.h}`);
    svg.setAttribute("width", dims.w);
    svg.setAttribute("height", dims.h);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.appendChild(buildInner());
  }

  // ---------------- utilidades ----------------
  function niceStep(range, target) {
    const raw = range / target;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const c = raw / pow;
    const nice = c < 1.5 ? 1 : c < 3 ? 2 : c < 7 ? 5 : 10;
    return nice * pow;
  }
  function fmt(x, d) {
    return x.toLocaleString(lang === "pt" || lang === "es" ? "pt-BR" : "en-US",
      { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  // ---------------- painel de resultados ----------------
  let resultCols = null;   // colunas atuais da tabela: [{ headKey, headNum, res }]

  const RESULT_ROWS = [
    ["p_tbs", "°C", r => fmt(r.TBS, 2)],
    ["p_tbu", "°C", r => fmt(r.TBU, 2)],
    ["p_tpo", "°C", r => fmt(r.TPO, 2)],
    ["p_ur", "%", r => fmt(r.UR * 100, 2)],
    ["p_rm", "g/kg", r => fmt(r.RM, 3)],
    ["p_h", "kJ/kg", r => fmt(r.E, 3)],
    ["p_ve", "m³/kg", r => fmt(r.VE, 4)],
    ["p_patm", "kPa", r => fmt(r.Patm, 3)],
    ["p_pvs", "kPa", r => fmt(r.PVS, 4)],
    ["p_pv", "kPa", r => fmt(r.PV, 4)],
  ];

  function renderResultsTable() {
    const box = $("resultBox");
    if (!resultCols || !resultCols.length) { box.innerHTML = `<p class="hint">${t("no_result")}</p>`; return; }
    const heads = resultCols.map(c => t(c.headKey) + (c.headNum ? " " + c.headNum : ""));
    let html = `<table class="res"><tr><th>${t("prop")}</th>` + heads.map(h => `<th>${h}</th>`).join("") + `</tr>`;
    RESULT_ROWS.forEach(([key, unit, f]) => {
      html += `<tr><td>${t(key)} (${unit})</td>` + resultCols.map(c => `<td>${f(c.res)}</td>`).join("") + `</tr>`;
    });
    box.innerHTML = html + `</table>`;
  }

  function setResults(cols) { resultCols = cols; renderResultsTable(); }

  // Compatível com as chamadas de coluna única ("Valor")
  function renderResults(res) { setResults(res ? [{ headKey: "val", res }] : null); }

  function renderPointList() {
    const box = $("pointList");
    if (!entries.length) { box.innerHTML = `<p class="hint">${t("empty_points")}</p>`; return; }
    box.innerHTML = entries.map((en, i) =>
      `<div class="point-item"><span class="dot" style="background:${en.color}"></span>
        <span class="txt"><b>${en.label}</b><br><span>${en.desc || ""}</span></span>
        <button data-del="${i}" title="Remover">✕</button></div>`).join("");
    box.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
      entries.splice(+b.getAttribute("data-del"), 1); renderPointList(); render(); syncURL();
    }));
  }

  function nextColor() { const c = COLORS[colorIdx % COLORS.length]; colorIdx++; return c; }

  // ---------------- cálculo ----------------
  let currentCat = "state";     // "state" | "proc"
  let currentProc = "heat";     // "heat" | "humid" | "mix"
  let currentMode = "state";    // modo efetivo usado no cálculo/render

  // Atualiza a UI de entrada conforme categoria/processo escolhidos
  function updateModeUI() {
    const boxOf = { heat:"heat", humid_ur:"humid", humid_rm:"humid", humid_t:"humid", mix:"mix" };
    currentMode = currentCat === "state" ? "state" : boxOf[currentProc];
    // botões de categoria
    $("catSeg").querySelectorAll("button").forEach(b =>
      b.classList.toggle("active", b.getAttribute("data-cat") === currentCat));
    // seletor de processo só em Processos
    $("procPick").hidden = currentCat !== "proc";
    if ($("procType").value !== currentProc) $("procType").value = currentProc;
    // acento do card
    const card = $("entryCard");
    card.classList.toggle("mode-state", currentCat === "state");
    card.classList.toggle("mode-proc", currentCat === "proc");
    // caixas de campos
    document.querySelectorAll(".modebox").forEach(x => x.hidden = x.getAttribute("data-box") !== currentMode);
    // rótulo do campo final na umidificação (UR / RM / Temperatura)
    if (currentMode === "humid") {
      const flbl = { humid_ur:"lbl_ur_final", humid_rm:"lbl_rm_final", humid_t:"lbl_t_final" }[currentProc];
      $("u_final_lbl").textContent = t(flbl);
    }
    // cabeçalho contextual (badge curto + descrição)
    const shortName = { heat:"mode_heat", humid_ur:"mode_humid", humid_rm:"mode_humid", humid_t:"mode_humid", mix:"mode_mix" };
    const tagTxt = currentCat === "state" ? t("cat_state") : t(shortName[currentProc]);
    const helpKey = currentCat === "state" ? "help_state"
      : ({ heat:"help_heat", humid_ur:"help_humid", humid_rm:"help_humid", humid_t:"help_humid", mix:"help_mix" })[currentProc];
    $("modeHead").innerHTML = `<span class="tag">${tagTxt}</span><span class="desc">${t(helpKey)}</span>`;
    // rótulo do botão de ação
    $("calcBtn").textContent = currentCat === "state" ? t("calc_state") : t("calc_proc");
  }

  function updateValLabel() {
    const sel = $("s_prop").value;
    const map = { UR:"p_ur", TBU:"p_tbu", TPO:"p_tpo", RM:"p_rm" };
    const units = { UR:"(%)", TBU:"(°C)", TPO:"(°C)", RM:"(g/kg)" };
    $("s_val_lbl").textContent = t(map[sel]).replace(/ inicial/,'') + " " + units[sel];
  }

  // Lê a altitude do campo, recalcula a Patm e atualiza o campo de pressão
  function updatePatm() {
    altitude = parseFloat($("alt").value) || 0;
    chartPatm = G.pressaoAtmosferica(altitude);
    if ($("patm")) $("patm").value = fmt(chartPatm, 3);
  }

  function doCalc() {
    updatePatm();
    try {
      if (currentCat === "state") {
        const TBS = num("s_tbs"), mode = $("s_prop").value, v = num("s_val");
        const res = G.pontoEstado(altitude, TBS, mode, v);
        last = res; renderResults(res);
        addEntry({ type:"point", label:`${t("point")} ${entries.length+1}`, color:nextColor(),
          points:[res], desc:`TBS ${fmt(res.TBS,1)}°C · TBU ${fmt(res.TBU,1)}°C · UR ${fmt(res.UR*100,0)}%` });
      } else if (currentProc === "heat") {
        const r = G.aqueceResfria(altitude, num("h_tbs"), num("h_ur"), num("h_tbs2"));
        last = r.p2; setResults([{ headKey:"point", headNum:"1", res:r.p1 }, { headKey:"point", headNum:"2", res:r.p2 }]);
        addEntry({ type:"process", label:`${t("mode_heat")}`, color:nextColor(), points:[r.p1,r.p2], tag:["1","2"],
          desc:`${fmt(r.p1.TBS,0)}→${fmt(r.p2.TBS,0)}°C ${r.condensa?t("condensed"):""}` });
      } else if (currentProc === "humid_ur" || currentProc === "humid_rm" || currentProc === "humid_t") {
        const tbs0 = num("u_tbs"), ur0 = num("u_ur"), vf = num("u_final");
        let r, tgt;
        if (currentProc === "humid_ur") { r = G.umidificaUR(altitude, tbs0, ur0, vf); tgt = `UR ${fmt(r.p2.UR*100,0)}%`; }
        else if (currentProc === "humid_rm") { r = G.umidificaRMfinal(altitude, tbs0, ur0, vf); tgt = `RM ${fmt(r.p2.RM,1)} g/kg`; }
        else { r = G.umidificaTfinal(altitude, tbs0, ur0, vf); tgt = `TBS ${fmt(r.p2.TBS,1)}°C`; }
        last = r.p2; setResults([{ headKey:"point", headNum:"1", res:r.p1 }, { headKey:"point", headNum:"2", res:r.p2 }]);
        addEntry({ type:"process", label:`${t("mode_humid")}`, color:nextColor(), points:[r.p1,r.p2], tag:["1","2"],
          desc:`→ ${tgt} · h=${fmt(r.p1.E,1)} kJ/kg` });
      } else if (currentProc === "mix") {
        const r = G.misturaFluxos(altitude, num("m_tbs1"), num("m_ur1"), num("m_q1"),
          num("m_tbs2"), num("m_ur2"), num("m_q2"));
        last = r.pm; setResults([{ headKey:"point", headNum:"1", res:r.p1 }, { headKey:"point", headNum:"2", res:r.p2 }, { headKey:"mix", res:r.pm }]);
        addEntry({ type:"mix", label:`${t("mix")}`, color:nextColor(), points:[r.p1,r.p2,r.pm], tag:["1","2","M"],
          desc:`M: TBS ${fmt(r.pm.TBS,1)}°C · UR ${fmt(r.pm.UR*100,0)}%` });
      }
      render(); renderPointList(); syncURL();
    } catch (e) { alert("Erro no cálculo: " + e.message); }
  }
  const num = (id) => parseFloat($(id).value) || 0;
  function addEntry(en) { entries.push(en); }

  // ---------------- exportação ----------------
  function standaloneSVG() {
    const src = $("chart");
    const clone = src.cloneNode(true);
    clone.setAttribute("xmlns", NS);
    const bg = svgEl("rect", { x:0, y:0, width:dims.w, height:dims.h, fill:"#ffffff" });
    clone.insertBefore(bg, clone.firstChild);
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone);
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function exportSVG() { download(new Blob([standaloneSVG()], { type:"image/svg+xml" }), "grapsi_carta.svg"); }

  function toPNG(scale, cb) {
    const svgStr = standaloneSVG();
    const img = new Image();
    const svgBlob = new Blob([svgStr], { type:"image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = function () {
      const c = document.createElement("canvas");
      c.width = dims.w * scale; c.height = dims.h * scale;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      cb(c);
    };
    img.onerror = function(){ URL.revokeObjectURL(url); alert("Falha ao gerar imagem."); };
    img.src = url;
  }
  function exportPNG() { toPNG(2, (c) => c.toBlob((b) => download(b, "grapsi_carta.png"), "image/png")); }

  function exportPDF() {
    const jsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!jsPDF) { alert("jsPDF não carregado."); return; }
    toPNG(2, (c) => {
      const png = c.toDataURL("image/png");
      const pdf = new jsPDF({ orientation:"landscape", unit:"mm", format:"a4" });
      const pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
      pdf.setFontSize(15); pdf.setTextColor(31,78,121);
      pdf.text("GRAPSI — Carta Psicrométrica", 12, 14);
      pdf.setFontSize(9); pdf.setTextColor(90);
      pdf.text(new Date().toLocaleString(), pw - 12, 14, { align:"right" });
      // gráfico
      const imgW = pw - 24, imgH = imgW * (dims.h / dims.w);
      const maxH = ph - 60;
      let iw = imgW, ih = imgH;
      if (ih > maxH) { ih = maxH; iw = ih * (dims.w / dims.h); }
      pdf.addImage(png, "PNG", (pw - iw) / 2, 20, iw, ih);
      // tabela do último resultado
      if (last) {
        let y = 24 + ih;
        pdf.setFontSize(10); pdf.setTextColor(31,78,121);
        pdf.text(t("results") + ":", 12, y); y += 5;
        pdf.setFontSize(9); pdf.setTextColor(40);
        const rows = [
          `${t("p_tbs")}: ${fmt(last.TBS,2)} °C`, `${t("p_tbu")}: ${fmt(last.TBU,2)} °C`,
          `${t("p_tpo")}: ${fmt(last.TPO,2)} °C`, `${t("p_ur")}: ${fmt(last.UR*100,2)} %`,
          `${t("p_rm")}: ${fmt(last.RM,3)} g/kg`, `${t("p_h")}: ${fmt(last.E,3)} kJ/kg`,
          `${t("p_ve")}: ${fmt(last.VE,4)} m³/kg`, `${t("p_patm")}: ${fmt(last.Patm,3)} kPa`,
        ];
        const colW = (pw - 24) / 4;
        rows.forEach((r, i) => pdf.text(r, 12 + (i % 4) * colW, y + Math.floor(i / 4) * 5));
      }
      pdf.save("grapsi_carta.pdf");
    });
  }

  // ---------------- projeto / URL ----------------
  function projectState() {
    return { v:1, lang, altitude, view,
      entries: entries.map(e => ({ type:e.type, label:e.label, color:e.color, desc:e.desc, tag:e.tag,
        points: e.points.map(p => ({ TBS:p.TBS, RM:p.RM, UR:p.UR, TBU:p.TBU, TPO:p.TPO, E:p.E, VE:p.VE,
          PVS:p.PVS, PV:p.PV, Patm:p.Patm, W:p.W })) })) };
  }
  function loadState(s) {
    if (!s || !s.entries) return;
    lang = s.lang || "pt"; $("lang").value = lang;
    altitude = s.altitude || 0; $("alt").value = altitude;
    chartPatm = G.pressaoAtmosferica(altitude);
    if ($("patm")) $("patm").value = fmt(chartPatm, 3);
    view = Object.assign({}, defaultView, s.view || {});
    $("sc_tmin").value = view.tmin; $("sc_tmax").value = view.tmax; $("sc_wmax").value = view.wmax;
    entries = s.entries; colorIdx = entries.length;
    last = entries.length ? entries[entries.length-1].points.slice(-1)[0] : null;
    applyI18n(); renderResults(last); render(); renderPointList();
  }
  function saveProject() {
    download(new Blob([JSON.stringify(projectState(), null, 2)], { type:"application/json" }), "projeto.grapsi.json");
    toast(t("saved"));
  }
  function openProject() { $("fileInput").click(); }
  function syncURL() {
    try {
      const s = JSON.stringify(projectState());
      location.hash = "p=" + btoa(unescape(encodeURIComponent(s)));
    } catch (e) {}
  }
  function readURL() {
    const m = /p=([^&]+)/.exec(location.hash);
    if (!m) return false;
    try { loadState(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); return true; } catch (e) { return false; }
  }
  function share() {
    syncURL();
    const url = location.href;
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(t("linkcopied")));
    else prompt("URL:", url);
  }

  // ---------------- toast ----------------
  let toastTimer;
  function toast(msg) {
    let el = $("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast";
      el.style.cssText = "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#1f4e79;color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;z-index:99;box-shadow:0 4px 16px rgba(0,0,0,.2)";
      document.body.appendChild(el); }
    el.textContent = msg; el.style.opacity = "1";
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.style.opacity = "0", 1800);
  }

  // ---------------- interação do gráfico ----------------
  function setupChartInteraction() {
    const svg = $("chart"), ro = $("readout");
    let dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0, moved = false;
    function pos(ev) {
      const r = svg.getBoundingClientRect();
      const cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const cy = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      return { cx: cx * (dims.w / r.width), cy: cy * (dims.h / r.height) };
    }
    svg.addEventListener("mousemove", (ev) => {
      const { cx, cy } = pos(ev);
      if (dragging) {
        if (Math.hypot(cx - downX, cy - downY) > 3) moved = true;
        const dT = (invX(lastX) - invX(cx));
        const dW = (invY(lastY) - invY(cy));
        view.tmin += dT; view.tmax += dT; view.wmax = Math.max(2, view.wmax + dW);
        lastX = cx; lastY = cy; render(); return;
      }
      const T = invX(cx), W = invY(cy);
      const PVS = G.pressaoVaporSaturado(T), Pv = G.pressaoVapor(chartPatm, W/1000);
      const ur = (Pv / PVS) * 100;
      // Só mostra dentro da área do gráfico E na região física (UR <= 100%, ou seja, abaixo da saturação)
      if (T < view.tmin || T > view.tmax || W < 0 || W > view.wmax || ur > 100) { ro.style.opacity = 0; return; }
      ro.style.opacity = 1;
      ro.textContent = `TBS ${fmt(T,1)}°C · RM ${fmt(W,1)} g/kg · UR ${fmt(ur,0)}%`;
    });
    svg.addEventListener("mouseleave", () => { ro.style.opacity = 0; dragging = false; });
    svg.addEventListener("mousedown", (ev) => { dragging = true; moved = false; const p = pos(ev); lastX = p.cx; lastY = p.cy; downX = p.cx; downY = p.cy; });
    window.addEventListener("mouseup", () => dragging = false);
    // Clique no gráfico (sem arrastar) marca um ponto naquela posição, se estiver na região física (UR <= 100%)
    svg.addEventListener("click", (ev) => {
      if (moved) { moved = false; return; }
      const { cx, cy } = pos(ev);
      const T = invX(cx), Wg = invY(cy);
      if (T < view.tmin || T > view.tmax || Wg < 0 || Wg > view.wmax) return;
      const PVS = G.pressaoVaporSaturado(T), Pv = G.pressaoVapor(chartPatm, Wg / 1000);
      if (Pv / PVS > 1.00001) return; // acima da saturação (UR > 100%): ignora
      const res = G.pontoEstado(altitude, T, "RM", Wg);
      last = res; renderResults(res);
      addEntry({ type:"point", label:`${t("point")} ${entries.length + 1}`, color:nextColor(),
        points:[res], desc:`TBS ${fmt(res.TBS,1)}°C · TBU ${fmt(res.TBU,1)}°C · UR ${fmt(res.UR*100,0)}%` });
      render(); renderPointList(); syncURL();
    });
    svg.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      const { cx, cy } = pos(ev);
      const Tc = invX(cx), Wc = invY(cy);
      const f = ev.deltaY < 0 ? 0.88 : 1.14;
      view.tmin = Tc - (Tc - view.tmin) * f;
      view.tmax = Tc + (view.tmax - Tc) * f;
      view.wmax = Math.max(2, Wc + (view.wmax - Wc) * f);
      if (view.wmax > 60) view.wmax = 60;
      render();
    }, { passive:false });
    // toque
    let pinch = null;
    svg.addEventListener("touchmove", (ev) => {
      if (ev.touches.length === 2) {
        ev.preventDefault();
        const d = Math.hypot(ev.touches[0].clientX-ev.touches[1].clientX, ev.touches[0].clientY-ev.touches[1].clientY);
        if (pinch) {
          const f = pinch / d;
          const cT = (view.tmin+view.tmax)/2;
          view.tmin = cT-(cT-view.tmin)*f; view.tmax = cT+(view.tmax-cT)*f;
          view.wmax = Math.max(2, Math.min(60, view.wmax*f)); render();
        }
        pinch = d;
      } else if (ev.touches.length === 1 && dragging) {
        const p = pos(ev);
        const dT = invX(lastX)-invX(p.cx), dW = invY(lastY)-invY(p.cy);
        view.tmin+=dT; view.tmax+=dT; view.wmax=Math.max(2,view.wmax+dW);
        lastX=p.cx; lastY=p.cy; render(); ev.preventDefault();
      }
    }, { passive:false });
    svg.addEventListener("touchstart", (ev) => { if (ev.touches.length===1){dragging=true;const p=pos(ev);lastX=p.cx;lastY=p.cy;} });
    svg.addEventListener("touchend", () => { dragging=false; pinch=null; });
  }

  function zoom(f) {
    const cT=(view.tmin+view.tmax)/2;
    view.tmin=cT-(cT-view.tmin)*f; view.tmax=cT+(view.tmax-cT)*f;
    view.wmax=Math.max(2,Math.min(60,view.wmax*f)); render();
  }
  function fitView() { view = Object.assign({}, defaultView,
    { tmin:+$("sc_tmin").value, tmax:+$("sc_tmax").value, wmax:+$("sc_wmax").value }); render(); }

  // ---------------- tutorial (conteúdo por idioma) ----------------
  const TUTORIAL = {
    pt: `
      <h2>Como usar o GRAPSI Web</h2>
      <p>O GRAPSI Web calcula as propriedades do ar úmido e as mostra na carta psicrométrica,
         direto no navegador — sem instalar nada.</p>
      <h3>1. Entrada de dados</h3>
      <p>No painel à esquerda, escolha entre <b>Ponto de Estado</b> e <b>Processos</b>:</p>
      <ul>
        <li><b>Ponto de Estado:</b> informe a <b>temperatura de bulbo seco</b> e mais <b>uma</b>
            propriedade (umidade relativa, bulbo molhado, ponto de orvalho ou razão de mistura) e
            clique em <b>Calcular ponto</b>.</li>
        <li><b>Processos:</b> escolha o tipo — <i>aquecimento/resfriamento</i>, <i>umidificação
            adiabática</i> (por UR, razão de mistura ou temperatura final) ou <i>mistura de dois
            fluxos</i> — preencha os campos e clique em <b>Plotar processo</b>.</li>
      </ul>
      <p>A <b>altitude</b> e a <b>pressão atmosférica</b> correspondente ficam no topo do painel e
         valem para os dois modos.</p>
      <h3>2. O gráfico</h3>
      <ul>
        <li><b>Zoom:</b> roda do mouse (ou pinça, no celular).</li>
        <li><b>Mover (pan):</b> arraste o gráfico.</li>
        <li><b>Marcar um ponto:</b> clique em qualquer lugar dentro da carta (na região abaixo da
            curva de saturação).</li>
        <li><b>Leitura rápida:</b> passe o mouse sobre o gráfico para ver bulbo seco, razão de
            mistura e UR no canto inferior direito.</li>
        <li><b>Escala:</b> ajuste os limites dos eixos em "Escala do gráfico".</li>
      </ul>
      <h3>3. Resultados</h3>
      <p>A tabela mostra todas as propriedades do ponto. Nos processos aparecem as colunas
         <b>Ponto 1</b> e <b>Ponto 2</b> (e <b>Mistura</b>, quando for o caso).</p>
      <h3>4. Exportar e imprimir</h3>
      <p>Na barra acima do gráfico: <b>SVG</b> (vetorial), <b>PNG</b> (imagem), <b>PDF</b>
         (gráfico + tabela de propriedades) e <b>Imprimir</b>.</p>
      <h3>5. Projetos e compartilhamento</h3>
      <ul>
        <li><b>Salvar / Abrir</b> (💾 / 📂): guarde e recupere seu trabalho em um arquivo
            <code>.grapsi.json</code>.</li>
        <li><b>Compartilhar</b> (🔗): gera um link que reabre exatamente o seu estado.</li>
      </ul>
      <h3>6. Idiomas e uso offline</h3>
      <p>Troque o idioma (Português, Inglês, Espanhol) no canto superior direito. No Chrome/Edge,
         você pode <b>instalar</b> o app (ícone na barra de endereço) e usá-lo <b>sem internet</b>.</p>`,
    en: `
      <h2>How to use GRAPSI Web</h2>
      <p>GRAPSI Web computes moist-air properties and plots them on the psychrometric chart, right
         in your browser — nothing to install.</p>
      <h3>1. Data input</h3>
      <p>In the left panel, choose between <b>State Point</b> and <b>Processes</b>:</p>
      <ul>
        <li><b>State Point:</b> enter the <b>dry-bulb temperature</b> and <b>one</b> more property
            (relative humidity, wet-bulb, dew point or humidity ratio) and click <b>Calculate point</b>.</li>
        <li><b>Processes:</b> pick the type — <i>heating/cooling</i>, <i>adiabatic humidification</i>
            (to a final RH, humidity ratio or temperature) or <i>mixing of two streams</i> — fill in
            the fields and click <b>Plot process</b>.</li>
      </ul>
      <p><b>Altitude</b> and the corresponding <b>atmospheric pressure</b> are at the top of the
         panel and apply to both modes.</p>
      <h3>2. The chart</h3>
      <ul>
        <li><b>Zoom:</b> mouse wheel (or pinch on mobile).</li>
        <li><b>Pan:</b> drag the chart.</li>
        <li><b>Mark a point:</b> click anywhere inside the chart (below the saturation curve).</li>
        <li><b>Quick readout:</b> hover over the chart to see dry-bulb, humidity ratio and RH in the
            bottom-right corner.</li>
        <li><b>Scale:</b> adjust the axis limits under "Chart scale".</li>
      </ul>
      <h3>3. Results</h3>
      <p>The table shows all properties of the point. For processes, columns <b>Point 1</b> and
         <b>Point 2</b> appear (and <b>Mixture</b>, when applicable).</p>
      <h3>4. Export and print</h3>
      <p>On the toolbar above the chart: <b>SVG</b> (vector), <b>PNG</b> (image), <b>PDF</b>
         (chart + properties table) and <b>Print</b>.</p>
      <h3>5. Projects and sharing</h3>
      <ul>
        <li><b>Save / Open</b> (💾 / 📂): store and reload your work in a <code>.grapsi.json</code> file.</li>
        <li><b>Share</b> (🔗): creates a link that reopens your exact state.</li>
      </ul>
      <h3>6. Languages and offline use</h3>
      <p>Switch language (Portuguese, English, Spanish) at the top right. In Chrome/Edge you can
         <b>install</b> the app (icon in the address bar) and use it <b>offline</b>.</p>`,
    es: `
      <h2>Cómo usar GRAPSI Web</h2>
      <p>GRAPSI Web calcula las propiedades del aire húmedo y las muestra en la carta psicrométrica,
         directamente en el navegador — sin instalar nada.</p>
      <h3>1. Entrada de datos</h3>
      <p>En el panel de la izquierda, elija entre <b>Punto de Estado</b> y <b>Procesos</b>:</p>
      <ul>
        <li><b>Punto de Estado:</b> indique la <b>temperatura de bulbo seco</b> y <b>una</b>
            propiedad más (humedad relativa, bulbo húmedo, punto de rocío o razón de mezcla) y pulse
            <b>Calcular punto</b>.</li>
        <li><b>Procesos:</b> elija el tipo — <i>calentamiento/enfriamiento</i>, <i>humidificación
            adiabática</i> (a HR, razón de mezcla o temperatura final) o <i>mezcla de dos flujos</i>
            — complete los campos y pulse <b>Trazar proceso</b>.</li>
      </ul>
      <p>La <b>altitud</b> y la <b>presión atmosférica</b> correspondiente están arriba en el panel
         y valen para ambos modos.</p>
      <h3>2. El gráfico</h3>
      <ul>
        <li><b>Zoom:</b> rueda del ratón (o pellizco en el móvil).</li>
        <li><b>Mover (pan):</b> arrastre el gráfico.</li>
        <li><b>Marcar un punto:</b> haga clic en cualquier lugar dentro de la carta (bajo la curva
            de saturación).</li>
        <li><b>Lectura rápida:</b> pase el ratón sobre el gráfico para ver bulbo seco, razón de
            mezcla y HR en la esquina inferior derecha.</li>
        <li><b>Escala:</b> ajuste los límites de los ejes en "Escala del gráfico".</li>
      </ul>
      <h3>3. Resultados</h3>
      <p>La tabla muestra todas las propiedades del punto. En los procesos aparecen las columnas
         <b>Punto 1</b> y <b>Punto 2</b> (y <b>Mezcla</b>, cuando corresponde).</p>
      <h3>4. Exportar e imprimir</h3>
      <p>En la barra sobre el gráfico: <b>SVG</b> (vectorial), <b>PNG</b> (imagen), <b>PDF</b>
         (gráfico + tabla de propiedades) e <b>Imprimir</b>.</p>
      <h3>5. Proyectos y compartir</h3>
      <ul>
        <li><b>Guardar / Abrir</b> (💾 / 📂): guarde y recupere su trabajo en un archivo
            <code>.grapsi.json</code>.</li>
        <li><b>Compartir</b> (🔗): genera un enlace que reabre su estado exacto.</li>
      </ul>
      <h3>6. Idiomas y uso sin conexión</h3>
      <p>Cambie el idioma (Portugués, Inglés, Español) en la esquina superior derecha. En Chrome/Edge
         puede <b>instalar</b> la app (ícono en la barra de direcciones) y usarla <b>sin internet</b>.</p>`,
  };
  function renderTutorial() {
    const el = document.getElementById("tutorialContent");
    if (el) el.innerHTML = TUTORIAL[lang] || TUTORIAL.pt;
  }

  // ---------------- wiring ----------------
  function init() {
    // Nível 1: categoria (Ponto de Estado x Processos)
    $("catSeg").addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-cat]"); if (!b) return;
      currentCat = b.getAttribute("data-cat");
      updateModeUI();
    });
    // Nível 2: tipo de processo
    $("procType").addEventListener("change", () => {
      currentProc = $("procType").value;
      const def = { humid_ur:60, humid_rm:15, humid_t:30 }[currentProc];
      if (def !== undefined) $("u_final").value = def;
      updateModeUI();
    });
    // Altitude → recalcula Patm e redesenha (saturação e rótulo dependem de Patm)
    $("alt").addEventListener("input", () => { updatePatm(); render(); });
    $("s_prop").addEventListener("change", () => {
      updateValLabel();
      const def = { UR:50, TBU:20, TPO:15, RM:10 }; $("s_val").value = def[$("s_prop").value];
    });
    $("calcBtn").addEventListener("click", doCalc);
    $("clearBtn").addEventListener("click", () => { entries=[]; colorIdx=0; last=null; renderResults(null); renderPointList(); render(); syncURL(); });
    $("applyScale").addEventListener("click", () => { fitView(); });
    $("resetView").addEventListener("click", () => { $("sc_tmin").value=0;$("sc_tmax").value=50;$("sc_wmax").value=30; fitView(); });
    $("fit").addEventListener("click", fitView);
    $("zoomIn").addEventListener("click", () => zoom(0.83));
    $("zoomOut").addEventListener("click", () => zoom(1.2));
    $("expSvg").addEventListener("click", exportSVG);
    $("expPng").addEventListener("click", exportPNG);
    $("expPdf").addEventListener("click", exportPDF);
    $("printBtn").addEventListener("click", () => window.print());
    // Tutorial (modal)
    const openTut = () => { renderTutorial(); $("tutorialModal").hidden = false; };
    const closeTut = () => { $("tutorialModal").hidden = true; };
    $("tutorialBtn").addEventListener("click", openTut);
    $("tutorialClose").addEventListener("click", closeTut);
    $("tutorialOk").addEventListener("click", closeTut);
    $("tutorialModal").addEventListener("click", (e) => { if (e.target === $("tutorialModal")) closeTut(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTut(); });
    $("saveProj").addEventListener("click", saveProject);
    $("openProj").addEventListener("click", openProject);
    $("shareBtn").addEventListener("click", share);
    $("fileInput").addEventListener("change", (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => { try { loadState(JSON.parse(rd.result)); } catch(e){ alert("Arquivo inválido"); } };
      rd.readAsText(f); ev.target.value = "";
    });
    $("lang").addEventListener("change", () => { lang = $("lang").value; applyI18n(); });

    window.addEventListener("resize", render);
    setupChartInteraction();
    drawLegend();
    updateValLabel();
    applyI18n();
    updatePatm();

    if (!readURL()) { doCalc(); }  // ponto exemplo inicial
    else render();
  }

  function drawLegend() {
    $("legend").innerHTML =
      `<div><i style="border-color:#1f4e79"></i>${t("p_ur")} 100% (sat.)</div>` +
      `<div><i style="border-color:#9fbdda"></i>${t("p_ur")}</div>` +
      `<div><i style="border-color:#f0d9bf"></i>${t("p_h")}</div>` +
      `<div><i style="border-color:#2f9e8f;border-top-style:dashed"></i>${t("p_ve")}</div>`;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // PWA
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(()=>{}));
  }
})();
