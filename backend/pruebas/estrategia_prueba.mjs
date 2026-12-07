// Comprueba estrategia.js contra lo calculado en Python (fix/tokens.jsonl): normas, rasgos, rug y ×4. Uso: node pruebas/estrategia_prueba.mjs <tokens.jsonl>
import fs from "fs"; import readline from "readline"; import * as ES from "../estrategia.js";
const f = process.argv[2]; const rl = readline.createInterface({ input: fs.createReadStream(f), crlfDelay: Infinity });
const C = { n: 0, normasIgual: 0, pasaIgual: 0, porNorma: Array(16).fill(0), rasgos: {}, rt: 0, x4: 0, ficha: {} }; const fallos = [];
const cerca = (a, b, tol) => (a == null && b == null) || (a != null && b != null && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)));
for await (const l of rl) { if (!l) continue; const o = JSON.parse(l); C.n++;
  const filas = o.rows.map(r => ({ slot: r[0], idx: r[1], bt: r[2], w: r[3], lado: r[4], sol: r[5], tok: r[6], rt: r[7], rs: r[8] }));
  const T = o.tabla; const x = ES.rasgos(filas, { creador: o.creador, creacionBt: o.creacionBt, migBt: o.migBt, migSlot: o.migSlot, top1: T.top1_pct, top5: T.top5_pct, nac: T.nac_creador_pct, segNac: T.seg_creacion_a_migracion });
  // 1) la ficha frente a la tabla (lo que sacó el rescate)
  for (const [a, b] of [["cs", "curva_seg"], ["bt", "curva_bundle_slot0_pct"], ["mayorT", "curva_mayor_compra_sol"], ["creT", "curva_creador_pct_supply"], ["q5", "curva_llenado_q5_pct"], ["compradores", "curva_compradores"], ["p300", "curva_primeros300s_compradores"], ["p10sup", "curva_primeros10_pct_supply"], ["p10con", "curva_primeros10_conservan_pct"], ["p5sup", "curva_primeros5_pct_supply"], ["p5con", "curva_primeros5_conservan_pct"]]) {
    const k = C.ficha[b] || (C.ficha[b] = { ok: 0, mal: 0, nulo: 0 }); if (T[b] == null) k.nulo++; else if (cerca(x[a], T[b], 0.011)) k.ok++; else { k.mal++; if (k.mal <= 2) fallos.push(`ficha ${b} ${o.mint.slice(0, 6)}: js ${x[a]} tabla ${T[b]}`); } }
  // 2) los rasgos de Python
  const R = o.esp.R; for (const k of ["completa", "bun_r", "mayor_r", "cre_r", "g10_r", "p10_r", "n_grupo", "p_grupo", "t_ult", "fin_top3", "fin_compradores"]) { const c = C.rasgos[k] || (C.rasgos[k] = { ok: 0, mal: 0 }); const a = x[k], b = R[k];
    if (typeof b === "boolean" ? a === b : cerca(a, b, 1e-6)) c.ok++; else { c.mal++; if (c.mal <= 2) fallos.push(`rasgo ${k} ${o.mint.slice(0, 6)}: js ${a} py ${b}`); } }
  for (const [k, b] of [["g3_pct", o.esp.g3_pct], ["g3_span", o.esp.g3_span]]) { const c = C.rasgos[k] || (C.rasgos[k] = { ok: 0, mal: 0 }); if (cerca(x[k], b, 1e-6)) c.ok++; else { c.mal++; if (c.mal <= 2) fallos.push(`rasgo ${k} ${o.mint.slice(0, 6)}: js ${x[k]} py ${b}`); } }
  // 3) las normas, con los valores de la TABLA donde Python usa la tabla (así se compara la lógica) y la norma 4 dada
  const xt = { ...x, cs: T.curva_seg, bt: T.curva_bundle_slot0_pct, mayorT: T.curva_mayor_compra_sol, creT: T.curva_creador_pct_supply, q5: T.curva_llenado_q5_pct, compradores: T.curva_compradores, p300: T.curva_primeros300s_compradores, p10sup: T.curva_primeros10_pct_supply, p10con: T.curva_primeros10_conservan_pct, p5sup: T.curva_primeros5_pct_supply, p5con: T.curva_primeros5_conservan_pct };
  const q = new Set(ES.normas(xt, o.esp.normas[3])); let igual = true; for (let k = 0; k < 16; k++) { if (q.has(k + 1) === o.esp.normas[k]) C.porNorma[k]++; else { igual = false; if (fallos.length < 40) fallos.push(`norma ${k + 1} ${o.mint.slice(0, 6)}: js ${q.has(k + 1)} py ${o.esp.normas[k]}`); } }
  if (igual) C.normasIgual++;
  // 3b) y con TODO sacado de la curva por el JS (lo que hará el server): ¿cambia el «pasa»?
  const q2 = ES.normas(x, o.esp.normas[3]); const pasaJs = o.impos === 0 && q2.length === 0; if (pasaJs === o.esp.pasa) C.pasaIgual++; else if (fallos.length < 60) fallos.push(`pasa (todo JS) ${o.mint.slice(0, 6)}: js ${pasaJs} [${q2}] py ${o.esp.pasa} [${o.esp.normas.map((v, i) => v ? i + 1 : 0).filter(Boolean)}]`);
  // 4) el rug y el ×4 limpio
  const X = o.X.map(v => v == null ? 1 : v); const z = ES.resuelve(X); if (z.rt === o.esp.rt) C.rt++; else if (fallos.length < 70) fallos.push(`rug ${o.mint.slice(0, 6)}: js ${z.rt} py ${o.esp.rt}`); if (z.x4 === o.esp.x4) C.x4++;
}
console.log(`tokens ${C.n} · las 16 normas iguales (misma tabla): ${C.normasIgual} · «pasa» igual con todo del JS: ${C.pasaIgual} · rug igual ${C.rt} · ×4 limpio igual ${C.x4}`);
console.log("por norma:", C.porNorma.map((v, i) => `${i + 1}:${v}`).join(" ")); console.log("rasgos:", Object.entries(C.rasgos).map(([k, v]) => `${k} ${v.ok}/${v.ok + v.mal}`).join(" · "));
console.log("ficha frente a la tabla:", Object.entries(C.ficha).map(([k, v]) => `${k.replace("curva_", "")} ${v.ok}/${v.ok + v.mal}${v.nulo ? " (" + v.nulo + " sin dato)" : ""}`).join(" · "));
console.log(fallos.slice(0, 45).join("\n"));
