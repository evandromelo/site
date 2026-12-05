/*
 * grapsi-core.js — Núcleo psicrométrico do GRAPSI, portado do Object Pascal (Lazarus/FPC).
 * Fonte de verdade científica única. Traduzido linha a linha de src/Principal.pas.
 * NÃO "melhore" as equações: qualquer alteração deve manter paridade numérica com o desktop.
 *
 * Uso no navegador (script clássico):  <script src="grapsi-core.js"></script>  -> window.GRAPSI
 * Uso no Node (testes):                const GRAPSI = require('./grapsi-core.js');
 *
 * Unidades: T em °C, W (razão de mistura) em kg/kg internamente; pressões em kPa;
 * entalpia em kJ/kg; volume específico em m³/kg; UR como fração (0..1).
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.GRAPSI = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const log10 = (x) => Math.log(x) / Math.LN10;
  const power = Math.pow;

  // Pressão atmosférica em função da altitude (m). Fiel a Principal.pas (alt=0 -> 101.325).
  function pressaoAtmosferica(altitude) {
    if (altitude === 0) return 101.325;
    return 100.9652 - 0.01064 * altitude;
  }

  // Entalpia — Eq. [10]
  function entalpia(T, W) {
    return 1.006 * T + W * (2501 + 1.775 * T);
  }

  // Pressão de vapor de saturação (kPa) — piecewise gelo (T<0) / água (T>=0)
  function pressaoVaporSaturado(T) {
    let PWS, soma, P, TR;
    if (T >= -100 && T < 0) {
      TR = 273.16 / (T + 273.16); // EqCp3_1
      P = -9.096936 * (TR - 1) - 3.56654 * log10(TR) + 0.876817 * (1 - 1 / TR) - 2.2195983;
      PWS = 101.325 * power(10, P);
    } else {
      // EqCp3_2
      soma = -741.9242 * power(0.65 - 0.01 * T, 0);
      soma = soma - 29.721 * power(0.65 - 0.01 * T, 1);
      soma = soma - 11.55286 * power(0.65 - 0.01 * T, 2);
      soma = soma - 0.8685635 * power(0.65 - 0.01 * T, 3);
      soma = soma + 0.01094098 * power(0.65 - 0.01 * T, 4);
      soma = soma + 0.439993 * power(0.65 - 0.01 * T, 5);
      soma = soma + 0.2520658 * power(0.65 - 0.01 * T, 6);
      soma = soma + 0.05218684 * power(0.65 - 0.01 * T, 7);
      P = (0.01 / (T + 273.16)) * (374.136 - T) * soma;
      TR = 1.412e-3 * Math.exp(3.86e-2 * T) * 1000;
      PWS = (22.087837e6 * Math.exp(P) + TR) / 1000;
    }
    return PWS;
  }

  // Pressão parcial de vapor a partir da razão de mistura — Eq. [3]
  function pressaoVapor(Patm, W) {
    return (Patm * W) / (0.62198 + W);
  }

  // Umidade relativa
  function umidadeRelativa(P, PS) {
    return P / PS;
  }

  // Ponto de orvalho — EqCp3_10
  function temperaturaPontoOrvalho(P) {
    const A = log10(P * 10);
    return (186.4905 - 237.3 * A) / (A - 8.2859);
  }

  // Bulbo seco a partir de entalpia e W — Eq. [15]
  function temperaturaSeca(H, W) {
    return (H - 2501 * W) / (1.006 + 1.775 * W);
  }

  // Temperatura equivalente para volume específico (iterativa) — fiel ao Pascal
  function temperaturaEspecifica(Patm, TS, Vt) {
    let delta = 0.1;
    let TH = TS - delta;
    let UAbs, PS, URel;
    do {
      UAbs = (Vt * Patm - 0.28705 * (TH + 273.16)) / (0.28705 * 1.6078 * (TH + 273.16));
      PS = pressaoVaporSaturado(TH);
      URel = (Patm * UAbs) / (PS * (0.62198 + UAbs));
      if (URel > 1) {
        TH = TH + delta;
        delta = delta / 2;
      }
      if (URel < 0.99) TH = TH - delta;
    } while (!(((URel >= 0.99 && URel <= 1)) || delta < 0.00000000000001));
    return TH;
  }

  // Bulbo úmido (iterativa, bisseção com passo decrescente) — fiel ao Pascal
  function temperaturaUmida(Patm, TS, Et) {
    let delta = 0.1;
    let TH = TS - delta;
    let UAbs, PS, URel;
    do {
      UAbs = (Et - 1.006 * TH) / (2501 + 1.775 * TH); // Eq. 10
      PS = pressaoVaporSaturado(TH);
      URel = (Patm * UAbs) / (PS * (0.62198 + UAbs)); // Eq [3] subst [6]
      if (URel > 1) {
        TH = TH + delta;
        delta = delta / 2;
      }
      if (URel < 0.99) TH = TH - delta;
    } while (!(((URel >= 0.99 && URel <= 1)) || delta < 0.000000000000000001));
    return TH;
  }

  // Umidade absoluta 1 — Eq. [2]
  function umidadeAbsoluta1(Patm, P) {
    return (0.62198 * P) / (Patm - P);
  }

  // Umidade absoluta 2 — Eq. [16]
  function umidadeAbsoluta2(TS, TH, W) {
    const aux1 = (2501 - 2.411 * TH) * W - 1.006 * (TS - TH);
    const aux2 = 2501 + 1.775 * TS - 4.186 * TH;
    return aux1 / aux2;
  }

  // Volume específico — Eq. [4]
  function volumeEspecifico(Patm, T, W) {
    const R = 0.28705;
    const Tk = T + 273.16;
    return ((R * Tk) / Patm) * (1 + 1.6078 * W);
  }

  // ------- Ponto de estado (TBS + segunda propriedade) -------
  // mode: 'UR' (Prop2 em %), 'TBU' (°C), 'TPO' (°C), 'RM' (g/kg)
  function pontoEstado(altitude, TBS, mode, Prop2) {
    const Patm = pressaoAtmosferica(altitude);
    const PVS = pressaoVaporSaturado(TBS);
    let UA, PV, UR, TPO, TBU, E, VE;

    if (mode === "UR") {
      UR = Prop2 / 100;
      PV = UR * PVS;
      UA = umidadeAbsoluta1(Patm, PV);
      E = entalpia(TBS, UA);
      VE = volumeEspecifico(Patm, TBS, UA);
      if (UR === 1) { TPO = TBS; TBU = TBS; }
      else { TPO = temperaturaPontoOrvalho(PV); TBU = temperaturaUmida(Patm, TBS, E); }
    } else if (mode === "TBU") {
      if (TBS === Prop2) {
        UR = 1; PV = PVS; UA = umidadeAbsoluta1(Patm, PVS); TPO = TBS;
      } else {
        const PVSU = pressaoVaporSaturado(Prop2);
        const UASU = umidadeAbsoluta1(Patm, PVSU);
        UA = umidadeAbsoluta2(TBS, Prop2, UASU);
        PV = pressaoVapor(Patm, UA);
        UR = PV / PVS;
        TPO = temperaturaPontoOrvalho(PV);
      }
      E = entalpia(TBS, UA);
      VE = volumeEspecifico(Patm, TBS, UA);
      TBU = Prop2;
    } else if (mode === "TPO") {
      if (TBS === Prop2) {
        PV = PVS; UR = 1; UA = umidadeAbsoluta1(Patm, PVS); E = entalpia(TBS, UA); TBU = TBS;
      } else {
        PV = pressaoVaporSaturado(Prop2);
        UA = umidadeAbsoluta1(Patm, PV);
        UR = PV / PVS;
        E = entalpia(TBS, UA);
        TBU = temperaturaUmida(Patm, TBS, E);
      }
      VE = volumeEspecifico(Patm, TBS, UA);
      TPO = Prop2;
    } else if (mode === "RM") {
      UA = Prop2 / 1000;
      PV = pressaoVapor(Patm, UA);
      UR = PV / PVS;
      E = entalpia(TBS, UA);
      VE = volumeEspecifico(Patm, TBS, UA);
      TPO = temperaturaPontoOrvalho(PV);
      TBU = temperaturaUmida(Patm, TBS, E);
    } else {
      throw new Error("modo inválido: " + mode);
    }

    return {
      Patm, TBS, UR, PVS, PV,
      RM: UA * 1000,      // g/kg
      W: UA,              // kg/kg
      VE, TPO, TBU, E,
    };
  }

  // ------- Processos -------
  // Aquecimento/resfriamento sensível: estado 1 (TBS,UR%) -> TBS2 (W constante, ou condensa)
  function aqueceResfria(altitude, TBS, UR1pct, TBS2) {
    const Patm = pressaoAtmosferica(altitude);
    const p1 = pontoEstado(altitude, TBS, "UR", UR1pct);
    const PVS2 = pressaoVaporSaturado(TBS2);
    let UA2, PV2, UR2, TPO2, E2, TBU2, condensa = false;
    if (TBS2 > p1.TPO) {
      UA2 = p1.W; PV2 = p1.PV; UR2 = PV2 / PVS2; TPO2 = p1.TPO;
      E2 = entalpia(TBS2, UA2); TBU2 = temperaturaUmida(Patm, TBS2, E2);
    } else {
      condensa = true; UR2 = 1; PV2 = UR2 * PVS2; UA2 = umidadeAbsoluta1(Patm, PV2);
      TPO2 = TBS2; E2 = entalpia(TBS2, UA2); TBU2 = TBS2;
    }
    const VE2 = volumeEspecifico(Patm, TBS2, UA2);
    const p2 = { Patm, TBS: TBS2, UR: UR2, PVS: PVS2, PV: PV2, RM: UA2 * 1000, W: UA2, VE: VE2, TPO: TPO2, TBU: TBU2, E: E2 };
    return { p1, p2, condensa };
  }

  // Umidificação adiabática até UR alvo (entalpia constante). Estado1 (TBS,UR1%) -> UR2%
  function umidificaUR(altitude, TBS, UR1pct, UR2pct) {
    const Patm = pressaoAtmosferica(altitude);
    const p1 = pontoEstado(altitude, TBS, "UR", UR1pct);
    const UR1 = UR1pct / 100, UR2 = UR2pct / 100;
    const E2 = p1.E;
    let UA2 = p1.W, PV2, TBS2, PVS2, UR0, C;
    let guard = 0;
    do {
      if (UR1 < UR2) UA2 += 0.0001; else UA2 -= 0.0001;
      PV2 = pressaoVapor(Patm, UA2);
      TBS2 = temperaturaSeca(E2, UA2);
      PVS2 = pressaoVaporSaturado(TBS2);
      UR0 = PV2 / PVS2;
      C = UR1 < UR2 ? UR0 >= UR2 : UR0 <= UR2;
      if (++guard > 5000000) break;
    } while (!C);
    const TPO2 = temperaturaPontoOrvalho(PV2);
    const VE2 = volumeEspecifico(Patm, TBS2, UA2);
    const p2 = { Patm, TBS: TBS2, UR: UR0, PVS: PVS2, PV: PV2, RM: UA2 * 1000, W: UA2, VE: VE2, TPO: TPO2, TBU: p1.TBU, E: E2 };
    return { p1, p2 };
  }

  // Mistura de dois fluxos. Estado1 (TBS,UR1%,vazao1 m³/s), Estado2 (TBS2,UR2%,vazao2)
  function misturaFluxos(altitude, TBS, UR1pct, vazao1, TBS2, UR2pct, vazao2) {
    const Patm = pressaoAtmosferica(altitude);
    const UR1 = UR1pct / 100, UR2 = UR2pct / 100;
    const PVSE1 = pressaoVaporSaturado(TBS), PVE1 = UR1 * PVSE1;
    const UAE1 = umidadeAbsoluta1(Patm, PVE1), EE1 = entalpia(TBS, UAE1);
    const VEE1 = volumeEspecifico(Patm, TBS, UAE1), FLUXO1 = vazao1 / VEE1;
    const TPO1 = temperaturaPontoOrvalho(PVE1), TBU1 = temperaturaUmida(Patm, TBS, EE1);

    const PVSE2 = pressaoVaporSaturado(TBS2), PVE2 = UR2 * PVSE2;
    const UAE2 = umidadeAbsoluta1(Patm, PVE2), EE2 = entalpia(TBS2, UAE2);
    const VEE2 = volumeEspecifico(Patm, TBS2, UAE2), FLUXO2 = vazao2 / VEE2;
    const TPO2 = temperaturaPontoOrvalho(PVE2), TBU2 = temperaturaUmida(Patm, TBS2, EE2);

    let TBSM = (FLUXO1 * TBS + FLUXO2 * TBS2) / (FLUXO1 + FLUXO2);
    let UA = (FLUXO1 * UAE1 + FLUXO2 * UAE2) / (FLUXO1 + FLUXO2);
    let E = (FLUXO1 * EE1 + FLUXO2 * EE2) / (FLUXO1 + FLUXO2);
    const Eref = E;
    let PVS = pressaoVaporSaturado(TBSM), PV = pressaoVapor(Patm, UA), UR = PV / PVS;
    if (UR >= 1.0) {
      let guard = 0;
      do {
        TBSM += 0.01; PVS = pressaoVaporSaturado(TBSM); PV = PVS; UR = 1;
        UA = umidadeAbsoluta1(Patm, PVS); E = entalpia(TBSM, UA);
        if (++guard > 100000) break;
      } while (Math.abs(Eref - E) > 0.0001);
    }
    const VE = volumeEspecifico(Patm, TBSM, UA);
    const TPO = temperaturaPontoOrvalho(PV), TBU = temperaturaUmida(Patm, TBSM, E);
    const FT = (FLUXO1 + FLUXO2) * VE;

    const mk = (TBSx, URx, PVSx, PVx, UAx, VEx, TPOx, TBUx, Ex, fluxo) =>
      ({ Patm, TBS: TBSx, UR: URx, PVS: PVSx, PV: PVx, RM: UAx * 1000, W: UAx, VE: VEx, TPO: TPOx, TBU: TBUx, E: Ex, fluxo });
    return {
      p1: mk(TBS, UR1, PVSE1, PVE1, UAE1, VEE1, TPO1, TBU1, EE1, FLUXO1),
      p2: mk(TBS2, UR2, PVSE2, PVE2, UAE2, VEE2, TPO2, TBU2, EE2, FLUXO2),
      pm: mk(TBSM, UR, PVS, PV, UA, VE, TPO, TBU, E, FT),
    };
  }

  // Umidificação adiabática até RAZÃO DE MISTURA final (RM2 em g/kg) — entalpia constante.
  // Estado 1 = TBS + UR1%.
  function umidificaRMfinal(altitude, TBS, UR1pct, RM2) {
    const Patm = pressaoAtmosferica(altitude);
    const p1 = pontoEstado(altitude, TBS, "UR", UR1pct);
    const E2 = p1.E, UA2 = RM2 / 1000;
    const TBS2 = temperaturaSeca(E2, UA2);
    const PVS2 = pressaoVaporSaturado(TBS2), PV2 = pressaoVapor(Patm, UA2);
    const UR2 = PV2 / PVS2, TPO2 = temperaturaPontoOrvalho(PV2);
    const VE2 = volumeEspecifico(Patm, TBS2, UA2);
    const p2 = { Patm, TBS: TBS2, UR: UR2, PVS: PVS2, PV: PV2, RM: UA2 * 1000, W: UA2, VE: VE2, TPO: TPO2, TBU: p1.TBU, E: E2 };
    return { p1, p2 };
  }

  // Umidificação adiabática até TEMPERATURA final (TBS2 em °C) — entalpia constante.
  // Estado 1 = TBS + UR1%. Forma fechada de TemperaturaSeca invertida.
  function umidificaTfinal(altitude, TBS, UR1pct, TBS2) {
    const Patm = pressaoAtmosferica(altitude);
    const p1 = pontoEstado(altitude, TBS, "UR", UR1pct);
    const E2 = p1.E;
    const UA2 = (E2 - 1.006 * TBS2) / (2501 + 1.775 * TBS2);
    const PVS2 = pressaoVaporSaturado(TBS2), PV2 = pressaoVapor(Patm, UA2);
    const UR2 = PV2 / PVS2, TPO2 = temperaturaPontoOrvalho(PV2);
    const VE2 = volumeEspecifico(Patm, TBS2, UA2);
    const p2 = { Patm, TBS: TBS2, UR: UR2, PVS: PVS2, PV: PV2, RM: UA2 * 1000, W: UA2, VE: VE2, TPO: TPO2, TBU: p1.TBU, E: E2 };
    return { p1, p2 };
  }

  return {
    pressaoAtmosferica, entalpia, pressaoVaporSaturado, pressaoVapor, umidadeRelativa,
    temperaturaPontoOrvalho, temperaturaSeca, temperaturaEspecifica, temperaturaUmida,
    umidadeAbsoluta1, umidadeAbsoluta2, volumeEspecifico,
    pontoEstado, aqueceResfria, umidificaUR, umidificaRMfinal, umidificaTfinal, misturaFluxos,
  };
});
