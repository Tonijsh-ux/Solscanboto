// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  LA ESTRATEGIA «FINO · MEDIO · ANCHO» · 7-dic-2026 (Tony: «lo tienes que programar tú») · EN PAPEL
//  La regla (reglas_guardadas/estrategia_para_el_server_7dic.md): comprar un token que PASA LAS 16 NORMAS y tiene al menos una señal:
//    · creador      la creadora tiene el 2 % o más al migrar (nac creadorPct ≥ 1,991)
//    · historia     en los 10 min anteriores migró otro token de la misma historia (símbolo/nombre con un trozo de 5 letras en común)
//    · cartera      el puesto de «buena cartera» del token es 80 o más (de 100) frente a los 400 anteriores que pasaban las normas
//  Niveles: fino = (creador o historia) y puesto ≥ 40 · medio = creador o historia · ancho = cualquiera de las tres.
//  Vende TODO a los ESTR_DENTRO_S (296) s de comprar. Sin objetivo, sin stop, sin recompras.
//  Todo sale de la curva de bonos leída al migrar (curva_migra.js) y del nacimiento. Aquí NO hay red ni órdenes: solo cuentas.
//  Es el mismo cálculo que las pruebas en Python (normas: nuevos05/paso4_normas.py; carteras: prueba05/m2.py; historia: prueba05/n3.py),
//  comprobado token a token con pruebas/estrategia_prueba.mjs.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
import fs from "fs"; import zlib from "zlib";

const SUPPLY = 1e9;
const r2 = (x) => x == null || !isFinite(x) ? null : Math.round(x * 100) / 100;
const num = (x) => x == null || !Number.isFinite(+x) ? null : +x;
const ge = (a, b) => a != null && a >= b, le = (a, b) => a != null && a <= b;
export const ordena = (rows) => rows.slice().sort((a, b) => (a.slot - b.slot) || ((a.idx || 0) - (b.idx || 0)));

// ── la ficha de la curva: los mismos campos que rasgosCurva del rescate (rescate_trabajo.js), solo los que usan las normas ──
export function ficha(rows, d) {
  const R = rows.filter(r => r.bt != null); if (!R.length) return null;
  const cre = d.creacionBt || R[0].bt, migBt = d.migBt, slot0 = R[0].slot; const o = { seg_curva: Math.max(0, migBt - cre) };
  const compras = R.filter(r => r.lado === 1); const W = new Map(), orden = [];
  for (const r of R) { if (r.lado !== 1 && r.lado !== -1) continue; let w = W.get(r.w); if (!w) { w = { tokC: 0, tokV: 0, solC: 0 }; W.set(r.w, w); orden.push(r.w); } if (r.lado === 1) { w.tokC += r.tok || 0; w.solC += r.sol || 0; } else w.tokV += r.tok || 0; }
  const neto = (w) => Math.max(0, w.tokC - w.tokV);
  o.compradores = [...W.values()].filter(w => w.tokC > 0).length;
  const cr = d.creador && W.get(d.creador); o.creador_pct_supply = cr ? r2(100 * cr.tokC / SUPPLY) : null;
  o.bundle_slot0_pct = r2(100 * compras.filter(r => r.slot === slot0).reduce((a, r) => a + (r.tok || 0), 0) / SUPPLY);
  o.bundle_slot0_carteras = new Set(compras.filter(r => r.slot === slot0).map(r => r.w)).size;
  const comp = orden.filter(w => W.get(w).tokC > 0); const ret = (n) => { const ws = comp.slice(0, n); if (!ws.length) return [null, null]; let cc = 0, nt = 0; for (const w of ws) { const x = W.get(w); cc += x.tokC; nt += neto(x); } return [r2(100 * nt / Math.max(1, cc)), r2(100 * nt / SUPPLY)]; };
  [o.primeros5_conservan_pct, o.primeros5_pct_supply] = ret(5); [o.primeros10_conservan_pct, o.primeros10_pct_supply] = ret(10);
  const dur = Math.max(1, migBt - cre); const q = [0, 0, 0, 0, 0]; for (const r of compras) { const k = Math.min(4, Math.max(0, Math.floor(5 * (r.bt - cre) / dur))); q[k] += r.sol || 0; } const qs = q.reduce((a, b) => a + b, 0) || 1;
  o.llenado_q5_pct = r2(100 * q[4] / qs);
  o.primeros300s_compradores = new Set(compras.filter(r => r.bt - cre <= 300).map(r => r.w)).size;
  let mx = 0; for (const r of compras) { const v = r.sol || 0; if (v > mx) mx = v; } o.mayor_compra_sol = r2(mx);
  return o;
}
// ── huecos_todos.uno: curva completa, bundle, mayor compra, % de la creadora tras el bloque de creación, grupo de los 10 mayores ──
function top10(bal, s1) { return [...bal.entries()].filter(([w, v]) => v > 0 && s1.has(w)).sort((a, b) => b[1] - a[1]).slice(0, 10); }
export function huecos(rows, creador) {
  const tr = rows.filter(r => (r.lado === 1 || r.lado === -1) && r.rt != null); if (!tr.length) return { completa: false };
  const w0 = rows[0].w, s0 = rows[0].slot; const sol1 = tr[0].sol || 0, tk1 = Math.abs(1e9 - tr[0].rt), teo = tr[0].lado === 1 ? 1073e6 * sol1 / (30 + sol1) : 0;
  let haySol = 0; for (const r of tr) if (r.lado === 1) haySol += r.sol || 0;
  const completa = haySol > 1.0 && Math.abs(tk1 - teo) <= 2e7 && tr[0].slot === s0;
  let prev = 1e9, bun = 0, mayor = 0, creT = 0; const bal = new Map(), s1 = new Map(), t1 = new Map(), bt0 = tr[0].bt;
  for (const r of tr) { const tk = Math.abs(prev - r.rt); prev = r.rt;
    if (r.lado === 1 && r.rt === 0 && (r.rs || 0) < 5) continue;   // la migración, no es una compra
    if (r.lado === 1) { bal.set(r.w, (bal.get(r.w) || 0) + tk); if (!s1.has(r.w)) { s1.set(r.w, r.slot); t1.set(r.w, r.bt - bt0); } mayor = Math.max(mayor, r.sol || 0);
      if (r.slot === s0 && r.w !== w0) bun += tk; if (creador && r.w === creador && r.slot !== s0) creT += tk; }
    else bal.set(r.w, (bal.get(r.w) || 0) - tk); }
  const top = top10(bal, s1); const c = new Map(); for (const [w] of top) c.set(s1.get(w), (c.get(s1.get(w)) || 0) + 1);
  let sl = null, k = 0; for (const [s, n] of c) if (n > k) { sl = s; k = n; }   // el bloque más repetido (el primero, si empatan)
  let p10 = 0; if (sl != null) for (const [w, v] of top) if (s1.get(w) === sl) p10 += v;
  return { completa, bun_r: 100 * bun / 1e9, mayor_r: mayor, cre_r: 100 * creT / 1e9, g10_r: k, p10_r: 100 * p10 / 1e9 };
}
// ── grupos_top.uno: de los 10 mayores, cuántos entraron en un bloque compartido con otro de los 10, y cuándo entró el último ──
export function grupos(rows) {
  let pr = 1e9, ps = 0; const bal = new Map(), s1 = new Map(), t1 = new Map(), bt0 = rows[0].bt;
  for (const r of rows) { const rt = r.rt, rs = r.rs; if (rt == null || rs == null) continue; const tk = pr - rt;
    if (rt > 0 && tk > 0 && rs > ps) { bal.set(r.w, (bal.get(r.w) || 0) + tk); if (!s1.has(r.w)) { s1.set(r.w, r.slot); t1.set(r.w, r.bt - bt0); } }
    else if (rt > 0 && tk < 0 && rs < ps) bal.set(r.w, (bal.get(r.w) || 0) + tk);
    pr = rt; ps = rs; }
  const top = top10(bal, s1); const c = new Map(); for (const [w] of top) c.set(s1.get(w), (c.get(s1.get(w)) || 0) + 1);
  const en = top.filter(([w]) => c.get(s1.get(w)) >= 2); let tu = null; for (const [w] of top) { const t = t1.get(w); if (tu == null || t > tu) tu = t; }
  return { n_grupo: en.length, p_grupo: 100 * en.reduce((a, [, v]) => a + v, 0) / 1e9, t_ult: tu };
}
// ── curva/lee.ops: las operaciones hasta migrar, clasificadas por el cambio de reservas ──
export function ops(rows, migSlot) {
  const ms = migSlot || 1e12; const O = []; let pr = 1e9, ps = 0;
  for (const r of rows) { const rt = r.rt, rs = r.rs; if (rt == null || rs == null || !rt || r.slot >= ms) continue; const tk = pr - rt, ds = rs - ps;
    O.push({ bt: r.bt, slot: r.slot, w: r.w, c: tk > 0 && ds > 0 ? 1 : tk < 0 && ds < 0 ? -1 : 0, sol: Math.abs(ds), rs }); pr = rt; ps = rs; }
  if (O.length) { const b0 = O[0].bt; for (const o of O) o.t = o.bt - b0; }
  return O;
}
// el empujón final (desde la última vez que la curva estuvo por debajo del 25 % de su SOL final): los 3 que más compran y cuántos compran
export function empujon(O) {
  if (!O.length) return { fin_top3: null, fin_compradores: null };
  const fin = O[O.length - 1].rs; let ult = -1; for (let i = 0; i < O.length; i++) if (O[i].rs / fin < 0.25) ult = i;
  const ie = ult >= 0 && ult + 1 < O.length ? ult + 1 : 0; const fw = new Map();
  for (let i = ie; i < O.length; i++) if (O[i].c === 1) fw.set(O[i].w, (fw.get(O[i].w) || 0) + O[i].sol);
  const v = [...fw.values()].sort((a, b) => b - a), tot = v.reduce((a, b) => a + b, 0);
  return { fin_top3: v.length ? 100 * (v[0] + (v[1] || 0) + (v[2] || 0)) / tot : null, fin_compradores: v.length };
}
// [15-dic] el empujón final limpio: en los últimos s segundos antes de migrar, SOL comprado, SOL vendido y cuántas carteras distintas operan (solo se apunta y lleva su cuenta en papel)
export function empuje(filas, migBt, s = 30) { let c = 0, v = 0; const w = new Set(); if (migBt == null) return { c: 0, v: 0, vc: null, cart: 0 };
  for (const r of filas) { if ((r.lado !== 1 && r.lado !== -1) || r.sol == null || r.rs == null || r.sol > 60 || r.bt == null || r.bt <= migBt - s || r.bt > migBt + 2) continue; /* sol > 60: la retirada de la migración, por si viniera sin marcar */ if (r.lado === 1) c += r.sol; else v += r.sol; if (r.w) w.add(r.w); }
  return { c, v, vc: c > 0 ? v / c : null, cart: w.size }; }
// curva/gordos.uno: los 3 mayores compradores por SOL, qué parte ponen y en cuántos segundos entran
export function gordos(O) {
  if (O.length < 3) return { g3_pct: null, g3_span: null };
  const g = new Map(); let tot = 0; for (const o of O) if (o.c === 1) { tot += o.sol; const x = g.get(o.w); if (x) { x.sol += o.sol; if (o.t < x.t1) x.t1 = o.t; } else g.set(o.w, { sol: o.sol, t1: o.t }); }
  const L = [...g.values()].sort((a, b) => b.sol - a.sol).slice(0, 3); if (!L.length || !(tot > 0)) return { g3_pct: null, g3_span: null };
  return { g3_pct: 100 * L.reduce((a, x) => a + x.sol, 0) / tot, g3_span: Math.max(...L.map(x => x.t1)) - Math.min(...L.map(x => x.t1)) };
}
// [18-dic] las ráfagas: en cuántos bloques (slots) de la curva hay 4 compras o más a la vez (para el «rescate» de las normas 15 y 11, en papel)
export function rafagas(O) { const m = new Map(); for (const o of O) if (o.c === 1) m.set(o.slot, (m.get(o.slot) || 0) + 1); let n = 0; for (const v of m.values()) if (v >= 4) n++; return n; }
// las carteras de relleno (compran ≤ 0,2 SOL en toda la curva) y cuántas carteras compran — para la norma 4
export function rellenos(rows) { const sol = new Map(); for (const r of rows) if (r.lado === 1) sol.set(r.w, (sol.get(r.w) || 0) + (r.sol || 0)); const ws = []; for (const [w, s] of sol) if (s <= 0.2) ws.push(w); return { ws, n: sol.size }; }
// los compradores de la curva (para la tabla de carteras)
export function compradores(rows) { const s = new Set(); for (const r of rows) if (r.lado === 1 && r.w) s.add(r.w); return [...s]; }

// ── todo lo que las normas miran de un token: filas de la curva (como las deja decodifica) + lo del nacimiento ──
//    d = { creador, creacionBt, migBt, migSlot, top1, top5, nac (creadorPct), segNac }
export function rasgos(filas, d) {
  const rows = ordena(filas); const F = ficha(rows, d) || {}; const H = huecos(rows, d.creador || null); const G = rows.length ? grupos(rows) : {}; const O = ops(rows, d.migSlot); const E = empujon(O), Z = gordos(O);
  return { top1: num(d.top1), top5: num(d.top5), nac: num(d.nac), segNac: num(d.segNac), cs: num(F.seg_curva), bt: num(F.bundle_slot0_pct), mayorT: num(F.mayor_compra_sol), creT: num(F.creador_pct_supply),
    q5: num(F.llenado_q5_pct), compradores: num(F.compradores), p300: num(F.primeros300s_compradores), p10sup: num(F.primeros10_pct_supply), p10con: num(F.primeros10_conservan_pct), p5sup: num(F.primeros5_pct_supply), p5con: num(F.primeros5_conservan_pct),
    bundle0Carteras: num(F.bundle_slot0_carteras), completa: !!H.completa, bun_r: num(H.bun_r), mayor_r: num(H.mayor_r), cre_r: num(H.cre_r), g10_r: num(H.g10_r), p10_r: num(H.p10_r),
    n_grupo: num(G.n_grupo), p_grupo: num(G.p_grupo), t_ult: num(G.t_ult), fin_top3: num(E.fin_top3), fin_compradores: num(E.fin_compradores), g3_pct: num(Z.g3_pct), g3_span: num(Z.g3_span) };
}
// ── las 16 normas (paso4_normas.py). n4 = lo que diga la memoria de rellenos. Devuelve la lista de las que lo quitan ──
export function normas(x, n4) {
  const c = x.completa; const seg = x.cs != null ? x.cs : x.segNac;
  const bun = x.bt != null ? x.bt : (c && x.bun_r != null ? x.bun_r : null);
  const mayor = x.mayorT != null ? x.mayorT : ((c || ge(x.mayor_r, 50)) && x.mayor_r != null ? x.mayor_r : null);
  const cre = x.creT != null ? x.creT : (c && x.cre_r != null ? x.cre_r : null);
  const g10 = c ? x.g10_r : null, p10 = c ? x.p10_r : null; const en = (v, a, b) => v != null && v >= a && v <= b;
  const N = [ge(bun, 70) || (x.bt == null && ge(x.top1, 70)), le(x.top1, 2.5), seg != null && seg > 3600 && ge(mayor, 50), !!n4,
    en(bun, 24.5, 35) && (en(cre, 10, 12) || en(x.nac, 10, 12)), ge(g10, 3) && ge(p10, 15), c && ge(x.n_grupo, 7) && ge(x.p_grupo, 20),
    ge(x.top1, 70), c && le(x.t_ult, 60) && !ge(x.nac, 1), ge(x.top1, 50) && ge(mayor, 50), le(x.fin_top3, 6), le(x.cs, 600) && ge(x.fin_compradores, 600),
    ge(x.q5, 70) && le(x.compradores, 150), le(x.p300, 1) && ge(x.top5, 19), (ge(x.p10sup, 40) && ge(x.p10con, 90)) || (ge(x.p5sup, 30) && ge(x.p5con, 70)),
    ge(x.g3_pct, 40) && le(x.g3_span, 10)];
  const quita = []; N.forEach((v, i) => { if (v) quita.push(i + 1); }); return quita;
}

// ── el precio: de los puntos de la cámara (t en s, p en % sobre el precio de migrar, GRABADO) al precio DE VERDAD segundo a segundo ──
const VOC = 17.584505289, RS0 = 85.0 - VOC;
export const deVerdad = (x) => ((VOC + Math.sqrt(VOC * VOC + 4 * 85.0 * RS0 * Math.max(x, 0))) / 170.0) ** 2;
export function serie(puntos, hasta = 3600) { const P = new Array(hasta + 1).fill(null); for (const q of puntos) { const t = Math.round(q.t); if (t >= 0 && t <= hasta) P[t] = deVerdad(1 + q.p / 100); }
  let pri = P.findIndex(v => v != null); if (pri < 0) { P[0] = 1; pri = 0; } for (let i = 0; i < pri; i++) P[i] = P[pri]; for (let i = 1; i <= hasta; i++) if (P[i] == null) P[i] = P[i - 1]; return P; }
// el rug (paso3_norma4.rug_t): el primer segundo ≥ 5 en que el precio (mediana de 5) está al 30 % o menos del máximo de los 300 s anteriores; −1 si no hay
export function rugT(X) { const n = X.length, p = X.slice(); for (let i = 0; i < 4 && i < n; i++) p[i] = p[Math.min(4, n - 1)];
  const m = new Array(n); for (let i = 0; i < n; i++) { const v = []; for (let j = i - 2; j <= i + 2; j++) v.push(p[Math.min(n - 1, Math.max(0, j))]); v.sort((a, b) => a - b); m[i] = v[2]; }
  const dq = []; for (let i = 0; i < n; i++) { const mm = i < 4 ? -Infinity : m[i]; while (dq.length && dq[dq.length - 1][1] <= mm) dq.pop(); dq.push([i, mm]); while (dq[0][0] < i - 300) dq.shift(); if (i >= 5 && m[i] <= 0.3 * dq[0][1]) return i; }
  return -1; }
export function resuelve(X) { const rt = rugT(X); let mx = 0; for (let i = 4; i < X.length; i++) if (X[i] > mx) mx = X[i]; return { rt, rug: rt >= 0, x4: mx / X[4] >= 4 && rt < 0 }; }

// ── la historia: trozos de 5 letras del símbolo y del nombre (prueba05/n3.py) ──
const limpia = (s) => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
export function gramas(sym, nombre, GEN) { const g = new Set(); const partes = [limpia(sym), ...String(nombre ?? "").split(/\s+/).map(limpia), limpia(nombre)];
  for (const s0 of partes) { const s = [...s0]; if (s.length >= 5) { for (let k = 0; k + 5 <= s.length; k++) g.add(s.slice(k, k + 5).join("")); } else if (s.length >= 3) g.add("=" + s0); }
  if (GEN) for (const x of GEN) g.delete(x); return g; }

// ═══ EL ESTADO: la tabla de carteras, los puestos, la memoria de rellenos (norma 4) y las historias recientes ═══
//  op = { fichero (dónde se guarda), semilla (objeto ya leído o ruta .json/.json.gz), log }
// [12-dic] la clave de un símbolo para saber si ya migró (minúsculas, solo letras y números ASCII; vacío si no hay símbolo de verdad)
export const claveSim = (s) => { const t = String(s ?? ""); if (!t || t.includes("…")) return ""; return t.toLowerCase().replace(/[^a-z0-9]/g, ""); };
// [12-dic] LAS TRES NORMAS CANDIDATAS (solo se apuntan, en papel): A = una compra de 30 SOL o más en la curva · B = 400 o más compradores en el empujón final ·
//   C = 2 o más de la misma historia migrados en la última hora. Devuelve la lista de las que lo quitarían.
export function nuevas(x, n1h) { const c = x.completa; const mayor = x.mayorT != null ? x.mayorT : ((c || ge(x.mayor_r, 50)) && x.mayor_r != null ? x.mayor_r : null);
  const q = []; if (ge(mayor, 30)) q.push("A"); if (ge(x.fin_compradores, 400)) q.push("B"); if (ge(n1h, 2)) q.push("C"); return q; }
export function crea(op = {}) {
  const log = op.log || (() => {}); const A = 3.0, MIN_RESUELTOS = 300, PUESTO_N = 400, PUESTO_MIN = 150, F_REL = 50, W_REL = 3 * 3600;
  const E = { nw: new Map(), tn: 0, tg: 0, tr: 0, notas: [], rel: new Map(), recientes: [], historias: [], pend: new Map(), GEN: new Set(), sim: new Set() };   // sim: símbolos que ya migraron alguna vez [12-dic]
  //  nw: cartera → [apariciones, ×4 limpios] · notas: las de los últimos 400 que pasaban · rel: cartera → veces que ha salido de relleno
  //  recientes: tokens de las últimas 3 h con sus rellenos y cuándo hicieron rug · historias: migraciones de los últimos 10 min · pend: tokens sin resolver
  function carga(s) { if (!s) return; if (s.gen) E.GEN = new Set(s.gen); if (s.nw) { E.nw = new Map(); for (const k in s.nw) E.nw.set(k, s.nw[k]); } E.tn = s.tn || 0; E.tg = s.tg || 0; E.tr = s.tr || 0; E.notas = (s.notas || []).slice(-PUESTO_N);
    if (s.rel) { E.rel = new Map(); for (const k in s.rel) E.rel.set(k, s.rel[k]); } E.recientes = s.recientes || []; E.historias = s.historias || []; if (s.sim) E.sim = new Set(s.sim); if (s.pend) for (const p of s.pend) E.pend.set(p.mint, p);
    if (s.historias_crudas) for (const h of s.historias_crudas) E.historias.push({ mint: h.mint, ts: h.ts, sym: String(h.sym || "").slice(0, 20), g: [...gramas(h.sym, h.nom, E.GEN)] }); }
  // el fichero del estado: 1.ª línea = lo pequeño en JSON; después una línea por cartera («W cartera apariciones ×4») y por relleno («R cartera veces»), todo en gzip.
  //   (también se lee el formato de un solo JSON, el de las pruebas)
  function lee(f) { const b = fs.readFileSync(f); const txt = (f.endsWith(".gz") ? zlib.gunzipSync(b) : b).toString("utf-8"); const nl = txt.indexOf("\n");
    if (nl < 0 || txt.length - nl < 3) { carga(JSON.parse(txt)); return; }
    const cab = JSON.parse(txt.slice(0, nl)); carga(cab); let p = nl + 1;
    while (p < txt.length) { let q = txt.indexOf("\n", p); if (q < 0) q = txt.length; if (q > p + 4) { const c = txt.charCodeAt(p), a = txt.indexOf(" ", p + 2);
        if (c === 87) { const b2 = txt.indexOf(" ", a + 1); E.nw.set(txt.slice(p + 2, a), [+txt.slice(a + 1, b2), +txt.slice(b2 + 1, q)]); } else if (c === 82) E.rel.set(txt.slice(p + 2, a), +txt.slice(a + 1, q)); } p = q + 1; } }
  let origen = "vacío";
  const intenta = (f, nombre) => { if (!f || (typeof f === "string" && !fs.existsSync(f))) return false; try { if (typeof f === "string") lee(f); else carga(f); origen = nombre; return true; } catch (e) { log(`⚠️ estrategia: no pude leer ${nombre} (${e.message})`); E.nw = new Map(); E.rel = new Map(); return false; } };
  if (!intenta(op.fichero, "el disco")) intenta(op.semilla, "la semilla");
  if (op.gen && !E.GEN.size) E.GEN = new Set(op.gen);
  // [12-dic] los símbolos que ya migraron: si el disco no los trae (primer arranque con esto), se siembran con los de los datos grabados
  if (!E.sim.size && op.simbolos) { try { const a = typeof op.simbolos === "string" ? (fs.existsSync(op.simbolos) ? JSON.parse(fs.readFileSync(op.simbolos, "utf-8")) : []) : op.simbolos; E.sim = new Set(a); } catch (e) { log(`⚠️ estrategia: no pude leer la semilla de símbolos (${e.message})`); } }
  // los pendientes que vienen ya resueltos en la semilla (su hora pasó antes de arrancar): a la tabla
  if (op.resuelveSemilla !== false) for (const [m, p] of [...E.pend]) if (p._ok !== undefined) { if (p._ok) resuelto(m, !!p._x4, !!p._rug); else E.pend.delete(m); }
  // la poda: la tabla no puede crecer sin fin (una cartera nueva de cada 2 no vuelve a salir)
  function poda() { let q = 0; if (E.nw.size > (op.maxCarteras || 1600000)) { for (const [w, x] of E.nw) if (x[0] <= 1) { E.nw.delete(w); q++; } if (E.nw.size > (op.maxCarteras || 1600000)) for (const [w, x] of E.nw) if (x[0] <= 2) { E.nw.delete(w); q++; } }
    if (E.rel.size > (op.maxRellenos || 1000000)) for (const [w, n] of E.rel) if (n <= 2) { E.rel.delete(w); q++; } return q; }
  // se guarda sin parar el server: a trozos, dejando pasar lo demás entre trozo y trozo
  let guardando = false;
  async function guarda() { if (!op.fichero || guardando) return false; guardando = true; const tmp = op.fichero + ".tmp";
    try { poda(); const z = zlib.createGzip({ level: 4 }); const out = fs.createWriteStream(tmp); const fin = new Promise((ok, mal) => { out.on("finish", ok); out.on("error", mal); z.on("error", mal); }); z.pipe(out);
      const pon = async (t) => { if (!z.write(t)) await new Promise(r => z.once("drain", r)); await new Promise(r => setImmediate(r)); };
      await pon(JSON.stringify({ v: 2, guardado: Date.now(), gen: [...E.GEN], tn: E.tn, tg: E.tg, tr: E.tr, notas: E.notas, recientes: E.recientes, historias: E.historias, pend: [...E.pend.values()], sim: [...E.sim] }) + "\n");
      let buf = [], n = 0; for (const [w, x] of E.nw) { buf.push("W " + w + " " + x[0] + " " + x[1]); if (++n % 4000 === 0) { await pon(buf.join("\n") + "\n"); buf = []; } }
      for (const [w, v] of E.rel) { buf.push("R " + w + " " + v); if (++n % 4000 === 0) { await pon(buf.join("\n") + "\n"); buf = []; } }
      if (buf.length) await pon(buf.join("\n") + "\n"); z.end(); await fin; fs.renameSync(tmp, op.fichero); return true; }
    catch (e) { log(`⚠️ estrategia: no pude guardar el estado (${e.message})`); try { fs.unlinkSync(tmp); } catch {} return false; } finally { guardando = false; } }

  // la historia caliente: ¿migró otro de la misma historia en los 10 min anteriores? (y se apunta este)
  function historia(mint, ts, sym, nombre) { const g = gramas(sym, nombre, E.GEN); E.historias = E.historias.filter(h => h.ts >= ts - 86400 && h.mint !== mint); let ult = null, quien = null;
    let n1h = 0;   // [12-dic] cuántos de la misma historia migraron en la última hora (para la norma candidata de la ola saturada)
    for (const h of E.historias) { if (h.ts >= ts) continue; let comun = false; for (const x of h.g) if (g.has(x)) { comun = true; break; } if (comun && ts - h.ts <= 3600) n1h++; if (comun && (ult == null || ts - h.ts < ult)) { ult = ts - h.ts; quien = h.sym; } }
    E.historias.push({ mint, ts, sym: String(sym || "").slice(0, 20), g: [...g] }); return { caliente: ult != null && ult < 600, hace: ult, con: quien, n1h }; }
  // [12-dic] ¿ya migró antes otro token con este mismo símbolo? (y se apunta este). Los que no tienen símbolo de verdad («xxxx…pump») no cuentan
  function simbolo(sym) { const k = claveSim(sym); if (!k) return { repetido: false, k }; const repetido = E.sim.has(k); E.sim.add(k); return { repetido, k }; }

  // la norma 4 (norma4_pasado.variante): ≥ 10 % de sus compradores son rellenos que repiten con un token de las 3 h anteriores que ya hizo rug
  function norma4(mint, ts, rel) { for (const w of rel.ws) E.rel.set(w, (E.rel.get(w) || 0) + 1);
    E.recientes = E.recientes.filter(u => ts - u.ts <= W_REL + 3600); const mias = new Set(); for (const w of rel.ws) if ((E.rel.get(w) || 0) <= F_REL) mias.add(w);
    let k = 0; for (const u of E.recientes) { if (u.mint === mint || ts - u.ts > W_REL || !(u.finRug != null && u.finRug < ts)) continue; let n = 0; for (const w of u.ws) if (mias.has(w)) n++; if (n > k) k = n; }
    const fr = k / Math.max(rel.n, 1); E.recientes.push({ mint, ts, ws: rel.ws, finRug: null }); return { n4: fr >= 0.10, k, fr }; }
  function apuntaRug(mint, tsRug) { const u = E.recientes.find(x => x.mint === mint); if (u && u.finRug == null) u.finRug = tsRug; }

  // la nota de «buena cartera» del token (prueba05/m2.py) y su puesto frente a los 400 anteriores que pasaban
  function nota(W) { if (!W || !W.length || E.tn < MIN_RESUELTOS) return null; const pg = E.tg / E.tn; if (!(pg > 0)) return null; let s = 0, n = 0;
    for (const w of W) { const x = E.nw.get(w); if (!x || x[0] < 3 || x[0] > 60) continue; s += ((x[1] + A * pg) / (x[0] + A)) / pg; n++; } return n ? { nota: s / n, raras: n, compradores: W.length } : null; }
  function puesto(v) { if (v == null || E.notas.length < PUESTO_MIN) return null; let m = 0; for (const x of E.notas) if (x < v) m++; return m / E.notas.length; }
  function apuntaNota(v) { if (v == null) return; E.notas.push(v); if (E.notas.length > PUESTO_N) E.notas.shift(); }

  // un token que migra: se queda pendiente hasta que cumple 1 h y se sabe si fue ×4 limpio (entonces sus compradores suman en la tabla)
  function pendiente(mint, ts, W) { E.pend.set(mint, { mint, ts, W }); }
  function resuelto(mint, x4, rug) { const p = E.pend.get(mint); if (!p) return false; E.pend.delete(mint); if (!p.W || !p.W.length) return false; E.tn++; if (x4) E.tg++; if (rug) E.tr++;
    for (const w of p.W) { const x = E.nw.get(w); if (x) { x[0]++; if (x4) x[1]++; } else E.nw.set(w, [1, x4 ? 1 : 0]); } return true; }
  function caducan(ahora, horas = 6) { let n = 0; for (const [m, p] of E.pend) if (ahora - p.ts > horas * 3600) { E.pend.delete(m); n++; } return n; }   // los que nunca se resolvieron (cámara rota): fuera, sin contar

  // el nivel: lo que entra con cada señal
  function niveles(s) { const med = !!(s.creador || s.historia); return { fino: med && s.puesto != null && s.puesto >= 0.4, medio: med, ancho: med || (s.puesto != null && s.puesto >= 0.8) }; }
  const resumen = () => ({ origen, carteras: E.nw.size, resueltos: E.tn, x4: E.tg, notas: E.notas.length, pendientes: E.pend.size, rellenos: E.rel.size, recientes: E.recientes.length, historias: E.historias.length, genericos: E.GEN.size, simbolos: E.sim.size });
  return { E, historia, simbolo, norma4, apuntaRug, nota, puesto, apuntaNota, pendiente, resuelto, caducan, niveles, guarda, poda, resumen };
}
