// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  «QUIÉN SIGUE DENTRO» · 26-dic-2026 (Tony: «vale») · SOLO SE APUNTA
//  De cada compra en papel de los niveles A y C: unos minutos después de migrar se leen las operaciones de su piscina (solo las que mueven
//  el token) y, con la curva que el server ya había leído al migrar, se apunta qué han hecho los que venían de la curva (cuánto han vendido,
//  los 10 mayores, el creador), cuántos compradores de la piscina siguen dentro y cuánto conservan. NO decide nada: es para medirlo con
//  tokens nuevos (en 336 compras de A y C, oct-dic, avisaba de cuáles subían después, pero aún no daba dinero).
//  Es el mismo cálculo que salida296/quien_dentro2.mjs (las cifras de la prueba), comprobado con pruebas/dentro_prueba.mjs.
//  Créditos de Helius: 10 por cada 100 operaciones leídas (≈ 265 por token en la prueba); DENTRO_TOPE_TX las limita.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
import { decodifica } from "./curva_migra.js";

const r3 = (x) => Math.round(x * 1000) / 1000;
const orden = (a, b) => (a.slot - b.slot) || ((a.idx || 0) - (b.idx || 0));

// los tenedores al migrar, de las filas de la curva (como tenedores.mjs / quien_dentro.mjs): saldo neto de cada cartera hasta la primera caída grande de la reserva de SOL (la migración)
export function tenedoresCurva(filasCurva) {
  const T = (filasCurva || []).filter(r => r.slot != null && (r.lado === 1 || r.lado === -1) && r.rs != null && r.tok > 0 && r.w && r.bt != null).sort(orden);
  if (T.length < 5) return null;
  let fin = T.length; for (let j = 1; j < T.length; j++) if (T[j - 1].rs - T[j].rs > 40) { fin = j; break; }
  const pos = new Map(); for (const r of T.slice(0, fin)) { let p = pos.get(r.w) || 0; p = r.lado === 1 ? p + r.tok : Math.max(0, p - r.tok); pos.set(r.w, p); }
  return { pos, dev: T[0].w };
}

// lo que se apunta en cada momento (segundos desde la primera operación de la piscina). filasPiscina: como las deja decodifica(…, "pool")
export function rasgos(filasCurva, filasPiscina, momentos = [240, 296], creador = null) {
  const todas = (filasPiscina || []).filter(r => r.bt != null).sort(orden); if (!todas.length) return null; const mig = todas[0].bt;
  const P = todas.filter(r => (r.lado === 1 || r.lado === -1) && r.sol != null && r.w && r.tok > 0); if (P.length < 10) return null;
  const tc = tenedoresCurva(filasCurva), pos = tc ? tc.pos : new Map(), dev = creador || (tc ? tc.dev : null);
  const H0 = [...pos.entries()].filter(e => e[1] > 1e5).sort((a, b) => b[1] - a[1]); const tot0 = H0.reduce((s, e) => s + e[1], 0);
  const top10 = new Set(H0.slice(0, 10).map(e => e[0])), top1 = H0.length ? H0[0][0] : null; const bal = new Map(H0), c0 = new Map(H0), st = new Map();
  let i = 0; const res = {};
  for (const T_ of momentos) {
    for (; i < P.length && P[i].bt - mig <= T_; i++) { const r = P[i]; let s = st.get(r.w); if (!s) { s = { tb: 0, ts: 0, n: 0, si: 0, so: 0, reb: 0, vend: 0 }; st.set(r.w, s); } s.n++; const b = bal.get(r.w) || 0;
      if (r.lado === 1) { if (s.vend) s.reb = 1; s.tb += r.tok; s.si += r.sol; bal.set(r.w, b + r.tok); } else { s.vend = 1; s.ts += r.tok; s.so += r.sol; bal.set(r.w, Math.max(0, b - r.tok)); } }
    const b60 = new Set(); let sb60 = 0, g60 = 0; for (let j = i - 1; j >= 0 && P[j].bt - mig > T_ - 60; j--) { const r = P[j]; if (r.lado === 1) { b60.add(r.w); sb60 += r.sol; if (r.sol >= 1) g60++; } }
    let vend = 0, vend10 = 0, tot10 = 0, nada = 0, todo = 0; for (const [w, t0] of c0) { const v = Math.min(t0, Math.max(0, t0 - (bal.get(w) || 0))); vend += v; if (top10.has(w)) { vend10 += v; tot10 += t0; } if (v < t0 * 0.05) nada++; if (v > t0 * 0.95) todo++; }
    const devV = dev && c0.has(dev) ? 1 - Math.min(1, (bal.get(dev) || 0) / c0.get(dev)) : null, top1V = top1 ? 1 - Math.min(1, (bal.get(top1) || 0) / c0.get(top1)) : null;
    let comp = 0, tbuy = 0, tsell = 0, sig = 0, reb = 0, bots = 0, si = 0, so = 0; for (const s of st.values()) { if (s.tb > 0) { comp++; tbuy += s.tb; tsell += Math.min(s.tb, s.ts); if (s.ts < s.tb * 0.5) sig++; } if (s.reb) reb++; if (s.n >= 10) bots++; si += s.si; so += s.so; }
    const B = [...bal.values()].filter(x => x > 1e5).sort((a, b) => b - a), totB = B.reduce((s, x) => s + x, 0);
    res[T_] = { nh: B.length, t10: totB ? r3(B.slice(0, 10).reduce((s, x) => s + x, 0) / 1e9) : null, t1: B.length ? r3(B[0] / 1e9) : null, cv: tot0 ? r3(vend / tot0) : null, cv10: tot10 ? r3(vend10 / tot10) : null, cnada: c0.size ? r3(nada / c0.size) : null, ctodo: c0.size ? r3(todo / c0.size) : null,
      dev: devV == null ? null : r3(devV), top1: top1V == null ? null : r3(top1V), comp, psig: comp ? r3(sig / comp) : null, pten: tbuy ? r3(1 - tsell / tbuy) : null, reb, bots, si: r3(si), so: r3(so), b60: b60.size, sb60: r3(sb60), g60, ops: i };
  }
  return { mig, curva: tc ? 1 : 0, nh0: H0.length, t10_0: tot0 ? r3(H0.slice(0, 10).reduce((s, e) => s + e[1], 0) / 1e9) : null, fin: P[P.length - 1].bt - mig, r: res };
}

// las operaciones de la piscina entre desde y hasta (s), solo las que mueven el token. Devuelve { estado, filas, n, creditos, cortada, ms }
export async function leePiscina(rpcUrl, pool, mint, desde, hasta, op = {}) {
  const t0 = Date.now(), TOPE = +(op.topeTx || 6000), POR = Math.min(1000, Math.max(100, +(op.porPagina || 500))), limite = t0 + (+(op.maxMs || 30000)); const coste = (n) => Math.max(10, Math.ceil(n / 100) * 10);
  let token = null, n = 0, creditos = 0, cortada = false; const filas = [];
  for (let pag = 0; pag < 60; pag++) {
    const opts = { transactionDetails: "full", encoding: "jsonParsed", maxSupportedTransactionVersion: 1, limit: POR, sortOrder: "asc", commitment: "confirmed", filters: { status: "succeeded", blockTime: { gte: Math.floor(desde), lte: Math.ceil(hasta) }, tokenTransfer: { mint } } };
    if (token) opts.paginationToken = token;
    const r = await fetch(rpcUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTransactionsForAddress", params: [pool, opts] }), signal: AbortSignal.timeout(20000) });
    const j = await r.json(); if (j.error) return { estado: "error", err: String(j.error.message || JSON.stringify(j.error)).slice(0, 140), filas, n, creditos, ms: Date.now() - t0 };
    const data = (j.result && j.result.data) || []; creditos += coste(data.length); for (const tx of data) filas.push(decodifica(tx, mint, pool, "pool")); n += data.length; token = j.result && j.result.paginationToken;
    if (!token || !data.length) break; if (n >= TOPE || Date.now() > limite) { cortada = true; break; }
  }
  return { estado: n ? "ok" : "vacía", filas, n, creditos, cortada, ms: Date.now() - t0 };
}
// una línea corta para el registro
export function texto(x, momentos = [240, 296]) { if (!x) return "sin_datos"; const f = (v) => v == null ? "-" : v;
  return `curva=${x.curva} tenedores0=${x.nh0} t10_0=${f(x.t10_0)} ` + momentos.map(T => { const q = x.r[T]; return `| a${T}: nh=${q.nh} t10=${f(q.t10)} cv=${f(q.cv)} cv10=${f(q.cv10)} cnada=${f(q.cnada)} ctodo=${f(q.ctodo)} dev=${f(q.dev)} top1=${f(q.top1)} comp=${q.comp} psig=${f(q.psig)} pten=${f(q.pten)} reb=${q.reb} bots=${q.bots} si=${q.si} so=${q.so} b60=${q.b60} sb60=${q.sb60} g60=${q.g60} ops=${q.ops}`; }).join(" "); }
