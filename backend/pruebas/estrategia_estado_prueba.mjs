// Comprueba el ESTADO de estrategia.js (tabla de carteras, puesto, norma 4, historia) recorriendo los tokens en orden, desde el estado de Python en el corte.
// Uso: node pruebas/estrategia_estado_prueba.mjs <estado_corte.json.gz> <tokens.jsonl> [js]   («js» = el ×4 y el rug los decide el JS con la serie de precios, como hará el server)
import fs from "fs"; import readline from "readline"; import * as ES from "../estrategia.js";
const EST = ES.crea({ semilla: process.argv[2], resuelveSemilla: false }); const conJs = process.argv[4] === "js"; console.log("estado:", JSON.stringify(EST.resumen()));
const T = []; for await (const l of readline.createInterface({ input: fs.createReadStream(process.argv[3]), crlfDelay: Infinity })) { if (!l) continue; const o = JSON.parse(l);
  const filas = o.rows.map(r => ({ slot: r[0], idx: r[1], bt: r[2], w: r[3], lado: r[4], sol: r[5], tok: r[6], rt: r[7], rs: r[8] })); const z = ES.resuelve(o.X.map(v => v == null ? 1 : v));
  T.push({ mint: o.mint, ts: o.ts, sym: o.sym, nom: o.nom, esp: o.esp, impos: o.impos, W: ES.compradores(filas), rel: ES.rellenos(filas), z }); }
T.sort((a, b) => a.ts - b.ts); const porMint = new Map(T.map(t => [t.mint, t]));
const C = { n: 0, nota: 0, notaN: 0, raras: 0, puesto: 0, puestoN: 0, puestoMax: 0, n4: 0, n4si: 0, n4siOk: 0, cal: 0, calSi: 0, calSiOk: 0, niv: 0, nivN: 0 }; const fallos = [];
for (const t of T) { C.n++;
  for (const [m, p] of [...EST.E.pend]) { if (p.ts > t.ts - 3600) continue; const f = porMint.get(m); const ok = f ? f.esp.ok : p._ok, x4 = f ? (conJs ? f.z.x4 : f.esp.x4) : p._x4, rug = f ? (conJs ? f.z.rug : f.esp.rug) : p._rug; if (ok) EST.resuelto(m, x4, rug); else EST.E.pend.delete(m); }
  const n = EST.nota(t.W); const e = t.esp;
  if (e.nota_buena != null) { C.notaN++; if (n && Math.abs(n.nota - e.nota_buena) < 1e-6) C.nota++; else if (fallos.length < 12) fallos.push(`nota ${t.mint.slice(0, 6)}: js ${n && n.nota} py ${e.nota_buena} (raras ${n && n.raras} / ${e.n_raro})`); if (n && n.raras === e.n_raro) C.raras++; }
  const pu = e.pasa && e.ok && n ? EST.puesto(n.nota) : null; if (e.p_buena != null) { C.puestoN++; if (pu != null) { const d = Math.abs(pu - e.p_buena); C.puestoMax = Math.max(C.puestoMax, d); if (d < 0.004) C.puesto++; else if (fallos.length < 20) fallos.push(`puesto ${t.mint.slice(0, 6)}: js ${pu} py ${e.p_buena}`); } }
  if (e.pasa && e.ok && n) EST.apuntaNota(n.nota);
  const r4 = EST.norma4(t.mint, t.ts, t.rel); const rt = conJs ? t.z.rt : e.rt; if (rt >= 0) EST.apuntaRug(t.mint, t.ts + rt);
  if (r4.n4 === e.normas[3]) C.n4++; else if (fallos.length < 30) fallos.push(`norma 4 ${t.mint.slice(0, 6)}: js ${r4.n4} (${r4.k}, ${r4.fr.toFixed(3)}) py ${e.normas[3]}`); if (e.normas[3]) { C.n4si++; if (r4.n4) C.n4siOk++; }
  const h = EST.historia(t.mint, t.ts, t.sym, t.nom); if (h.caliente === e.cal) C.cal++; else if (fallos.length < 40) fallos.push(`historia ${t.mint.slice(0, 6)} ${t.sym}: js ${h.caliente} (${h.hace} s, con ${h.con}) py ${e.cal}`); if (e.cal) { C.calSi++; if (h.caliente) C.calSiOk++; }
  if (e.pasa && e.ok) { C.nivN++; const a = EST.niveles({ creador: e.cre >= 1.991, historia: h.caliente, puesto: pu }); const med = e.cre >= 1.991 || e.cal; const b = { fino: med && e.p_buena != null && e.p_buena >= 0.4, medio: med, ancho: med || (e.p_buena != null && e.p_buena >= 0.8) }; if (a.fino === b.fino && a.medio === b.medio && a.ancho === b.ancho) C.niv++; else if (fallos.length < 50) fallos.push(`nivel ${t.mint.slice(0, 6)}: js ${JSON.stringify(a)} py ${JSON.stringify(b)} puesto ${pu} / ${e.p_buena}`); }
  EST.pendiente(t.mint, t.ts, t.W); }
console.log(`tokens ${C.n} · nota igual ${C.nota}/${C.notaN} (carteras con historial iguales ${C.raras}) · puesto igual ${C.puesto}/${C.puestoN} (dif. máx ${C.puestoMax.toFixed(4)}) · norma 4 igual ${C.n4}/${C.n} (de las ${C.n4si} que quita, ${C.n4siOk}) · historia igual ${C.cal}/${C.n} (de las ${C.calSi} calientes, ${C.calSiOk}) · nivel (fino/medio/ancho) igual ${C.niv}/${C.nivN}`);
console.log(fallos.join("\n")); console.log("estado al final:", JSON.stringify(EST.resumen()));
