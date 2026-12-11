// ═══════════════════════════════════════════════════════════════════════════════
//  COMPRAR EN LA CURVA, ANTES DE MIGRAR · EN PAPEL · 11-dic-2026 (Tony: «cuanto antes se pueda entrar mejor» · «sí»)
//  Lo que hacía el vigía del PC, dentro del server, y con las normas y las señales DE VERDAD (el estado de estrategia.js):
//   1) Helius avisa de las curvas de pump.fun que están entre el 71 y el 100 % (programSubscribe por el SOL real de la curva) y de las que terminan.
//   2) La primera vez que una curva se ve al ANTES_PCT % (75) o más, se lee su curva (como al migrar), se miran las 16 normas y las señales
//      (creador ≥ 2 %, puesto de buena cartera; la «historia» NO: hace falta el nombre del token y aquí no se pide) y, si entra, se apunta la compra
//      EN PAPEL de ANTES_SOL (1) SOL al precio de la curva en ese momento (con su comisión y su deslizamiento).
//   3) Si migra: se vende donde vende hoy la estrategia (ESTR_CURVA_T + ESTR_DENTRO_S s después de migrar), en la piscina de verdad que graba el server.
//      Si no migra: stop del ANTES_STOP % (30) sobre el precio de compra, o a los ANTES_MAX_MIN (30) minutos, vendiendo en la curva.
//  NO compra nada de verdad, NO toca la estrategia de siempre ni su estado (todo lo que mira de él es de solo lectura), NO toca la cartera real.
//  Créditos: los avisos (≈ 25 por MB) + una lectura de curva por cada curva que cruza. ANTES_TOPE_DIA (200000) corta las lecturas del día al llegar.
//  Registro: [SOLANTES] … abre / no= / cierra · [SOLANTESSALUD] cada 10 min.
// ═══════════════════════════════════════════════════════════════════════════════
import WebSocket from "ws"; import crypto from "crypto";

const PUMP = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P", TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", TOKEN22 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const ALF = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function b58(buf) { let x = BigInt("0x" + (buf.toString("hex") || "0")), s = ""; while (x > 0n) { s = ALF[Number(x % 58n)] + s; x /= 58n; } for (const b of buf) { if (b === 0) s = "1" + s; else break; } return s; }
const MARCA = crypto.createHash("sha256").update("account:BondingCurve").digest().subarray(0, 8);
export function curva(b) { if (!b || b.length < 49) return null; return { vs: Number(b.readBigUInt64LE(16)) / 1e9, rt: Number(b.readBigUInt64LE(24)) / 1e6, rs: Number(b.readBigUInt64LE(32)) / 1e9, completa: b[48], creador: b.length >= 81 ? b58(b.subarray(49, 81)) : null }; }
const BANDAS = [0x0e, 0x0f, 0x10, 0x11, 0x12, 0x13];   // 60,1 a 85,9 SOL reales = del 71 al 100 % de la curva

// ── las cuentas de la curva (reservas virtuales: 30 SOL + los reales; 1.073 M de tokens virtuales al nacer) ──
const KC = 30 * 1073000000, FEE_CURVA = 0.0125;
export const precioCurva = (rs) => ((30 + rs) / 115) ** 2;   // 1 = el precio al migrar
export function compraCurva(rs, L) { const vs = 30 + rs, x = L * (1 - FEE_CURVA); return { u: (KC / vs) * x / (vs + x), x }; }   // tokens que da la curva por L SOL
export function vendeCurva(rs, u, x) { const s2 = 30 + rs + x, vt2 = KC / s2; return (s2 * u / (vt2 + u)) * (1 - FEE_CURVA); }   // nuestro SOL sigue dentro, como en la piscina

// ── a quién pertenecen los tokens en un corte de la curva (igual que en las pruebas: nomig4.mjs) ──
export function tenencias(rows, creador) { const W = new Map(); let pr = 1e9, ps = 0;
  for (const r of rows) { if (r.rt == null || r.rs == null || !r.rt) continue; const tk = pr - r.rt, ds = r.rs - ps; pr = r.rt; ps = r.rs; if ((tk > 0 && ds > 0) || (tk < 0 && ds < 0)) W.set(r.w, (W.get(r.w) || 0) + tk); }
  const v = [...W.values()].map(x => Math.max(0, x)).sort((a, b) => b - a); const pc = (x) => 100 * x / 1e9;
  return { top1: v.length ? +pc(v[0]).toFixed(2) : null, top5: +pc(v.slice(0, 5).reduce((a, b) => a + b, 0)).toFixed(2), nac: creador && W.has(creador) ? +pc(Math.max(0, W.get(creador))).toFixed(2) : 0 }; }
// la norma 4 SIN apuntar nada (la de estrategia.js apunta; aquí solo se mira)
export function norma4Mira(E, mint, ts, rel) { const W_REL = 3 * 3600, F_REL = 50; const mias = new Set(); for (const w of rel.ws) if ((E.rel.get(w) || 0) + 1 <= F_REL) mias.add(w);
  let k = 0; for (const u of E.recientes) { if (u.mint === mint || ts - u.ts > W_REL || !(u.finRug != null && u.finRug < ts)) continue; let n = 0; for (const w of u.ws) if (mias.has(w)) n++; if (n > k) k = n; }
  const fr = k / Math.max(rel.n, 1); return { n4: fr >= 0.10, k, fr }; }

// op = { wsUrl, rpcUrl, lector (curva_migra.crea(...)), ESTR (el estado, solo lectura), ESTRM (estrategia.js), camara(mint) → la cámara del server o null,
//        valoraPiscina(c, t, u, x) → SOL netos de vender u tokens en la piscina en el segundo t (o null), estado (objeto que el server guarda), log, env }
export function crea(op) {
  const log = op.log || console.log, env = op.env || process.env; const num = (k, d) => { const v = +(env[k] ?? ""); return env[k] != null && env[k] !== "" && isFinite(v) ? v : d; };
  const PCT = num("ANTES_PCT", 75), SOL = num("ANTES_SOL", 1), STOP = num("ANTES_STOP", 30), MAX_MIN = num("ANTES_MAX_MIN", 30), TOPE_DIA = num("ANTES_TOPE_DIA", 200000), PCT_MAX = num("ANTES_PCT_MAX", 97);
  const T_VENTA = num("ESTR_CURVA_T", 20) + 1 + num("ESTR_DENTRO_S", 296), TX_SOL = num("TX_SOL", 0.000515), RS_MIN = 85 * PCT / 100, RS_MAX = 85 * PCT_MAX / 100;
  const nuevo = () => ({ desde: Date.now(), avisos: 0, bytes: 0, cruzan: 0, leidas: 0, sinCurva: 0, cortadas: 0, tarde: 0, pasan: 0, sinSenal: 0, porNorma: {}, topeDia: 0, creditos: 0, llamadas: 0, dia: "", creditosHoy: 0,
    abiertas: 0, sinValorar: 0, niveles: { fino: { n: 0, gan: 0, pnl: 0, mig: 0 }, medio: { n: 0, gan: 0, pnl: 0, mig: 0 }, ancho: { n: 0, gan: 0, pnl: 0, mig: 0 } }, ultimas: [] });
  const A = op.estado && op.estado.niveles ? op.estado : Object.assign(op.estado || {}, nuevo()); A.abiertas = 0;
  const C = new Map();   // curva (pda) → { visto, max, rs, completa, creador, mint, decidida, pos }
  let ws = null, parado = false, espera = 2000, subs = {}, ultimoDato = Date.now(), idSub = 1000; const porId = new Map();
  const hoy = () => new Date().toISOString().slice(0, 10);
  const gasta = (n) => { if (A.dia !== hoy()) { A.dia = hoy(); A.creditosHoy = 0; } A.creditos += n; A.creditosHoy += n; };
  async function rpc(method, params) { A.llamadas++; gasta(10); const r = await fetch(op.rpcUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: AbortSignal.timeout(8000) }); return r.json(); }
  async function mintDe(pda) { for (const prog of [TOKEN22, TOKEN]) { const j = await rpc("getTokenAccountsByOwner", [pda, { programId: prog }, { encoding: "jsonParsed", commitment: "confirmed" }]); const v = j.result && j.result.value; if (v && v.length) return v[0].account.data.parsed.info.mint; } return null; }
  const apunta = (o) => { A.ultimas.unshift(o); if (A.ultimas.length > 300) A.ultimas.length = 300; };
  const manda = (o) => { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch {} };
  const sigue = (pda) => { const id = ++idSub; porId.set(id, pda); manda({ jsonrpc: "2.0", id, method: "accountSubscribe", params: [pda, { encoding: "base64", commitment: "confirmed" }] }); };
  const suelta = (t) => { if (t.sub != null) { manda({ jsonrpc: "2.0", id: ++idSub, method: "accountUnsubscribe", params: [t.sub] }); delete subs[t.sub]; t.sub = null; } };

  // ── la decisión: leer la curva, normas y señales (todo de solo lectura), y la compra en papel ──
  async function decide(pda, t) { const ESTR = op.ESTR, M = op.ESTRM; if (!ESTR || t.decidida) return; t.decidida = true; A.cruzan++;
    if (A.dia !== hoy()) { A.dia = hoy(); A.creditosHoy = 0; }
    if (A.creditosHoy >= TOPE_DIA) { A.topeDia++; return; }
    const t0 = Date.now(), pct0 = 100 * t.rs / 85; let mint = null;
    try { mint = await mintDe(pda); } catch (e) { mint = null; }
    if (!mint) { A.sinCurva++; log(`[SOLANTES] curva=${pda} no=sin_token pct=${pct0.toFixed(1)}`); return; }
    t.mint = mint; const ahora = Date.now() / 1000;
    const r = await op.lector.lee(mint, { tMig: ahora + 2, seg: null, tope: false, firma: null, creador: t.creador || null, conFilas: true }); gasta(r.creditos || 0);
    const base = `[SOLANTES] mint=${mint} curva=${pda} pct=${pct0.toFixed(1)}`, cola = ` tx=${r.n ?? 0}${r.cortada ? " cortada=1" : ""} ms=${Date.now() - t0} creditos=${r.creditos ?? 0}`;
    if (r.estado !== "ok" || !r.filas || !r.filas.length) { A.sinCurva++; log(`${base} no=sin_curva estado=${r.estado}${cola}`); return; }
    A.leidas++; const filas = M.ordena(r.filas.filter(x => x.slot != null)); const prim = filas.find(x => x.rs != null);
    if (r.cortada || !prim || prim.tok != null) { A.cortadas++; log(`${base} no=${r.cortada ? "curva_cortada" : "curva_sin_principio"}${cola}`); return; }   // sin el principio de la curva (la operación que la crea no trae tokens «de antes») las normas no valen
    const ult = filas[filas.length - 1], ten = tenencias(filas, t.creador || filas[0].w), cre = r.creacionBt || filas[0].bt;
    const x = M.rasgos(filas, { creador: t.creador || filas[0].w, creacionBt: cre, migBt: ult.bt, migSlot: ult.slot + 1, top1: ten.top1, top5: ten.top5, nac: ten.nac, segNac: ult.bt - cre });
    const r4 = norma4Mira(ESTR.E, mint, ahora, M.rellenos(filas)); const quita = M.normas(x, r4.n4); const pasa = quita.length === 0;
    const W = M.compradores(filas), nt = ESTR.nota(W), puesto = pasa && nt ? ESTR.puesto(nt.nota) : null, creador = (+ten.nac || 0) >= 1.991;
    const niv = pasa ? ESTR.niveles({ creador, historia: false, puesto }) : { fino: false, medio: false, ancho: false }; const mejor = niv.fino ? "fino" : niv.medio ? "medio" : niv.ancho ? "ancho" : null;
    const sen = `creador=${ten.nac}${creador ? "*" : ""} puesto=${puesto != null ? Math.round(puesto * 100) : "-"} nota=${nt ? nt.nota.toFixed(3) : "-"} top1=${ten.top1 ?? "-"} top5=${ten.top5} seg=${ult.bt - cre} n4=${r4.k}/${r4.fr.toFixed(2)}`;
    if (pasa) { A.pasan++; if (!mejor) A.sinSenal++; } else for (const k of quita) A.porNorma[k] = (A.porNorma[k] || 0) + 1;
    let no = null; if (!pasa) no = "normas_" + quita.join("+"); else if (!mejor) no = "sin_senal"; else if (t.completa || t.rs < 1) { no = "tarde"; A.tarde++; } else if (t.rs < RS_MIN * 0.9) no = "cayo";
    if (no) { log(`${base} no=${no} pasa=${pasa ? 1 : 0} ${sen} nivel=${mejor || "-"}${cola}`); apunta({ t: Date.now(), mint, pct: +pct0.toFixed(1), pasa, nivel: mejor, no }); return; }
    const rsE = t.rs, c = compraCurva(rsE, SOL); t.pos = { tE: Date.now(), rsE, pE: precioCurva(rsE), u: c.u, x: c.x, nivel: mejor, niveles: niv, pct: 100 * rsE / 85 }; A.abiertas++;
    t.pos.reloj = setTimeout(() => { if (t.pos && !t.pos.hecho && !t.completa) cierraCurva(pda, t, "tiempo"); }, MAX_MIN * 60e3);
    sigue(pda);   // su curva, operación a operación (aunque baje del 71 %), para el stop
    log(`${base} abre nivel=${mejor} fino=${niv.fino ? 1 : 0} medio=${niv.medio ? 1 : 0} ancho=${niv.ancho ? 1 : 0} lote=${SOL} entra_pct=${t.pos.pct.toFixed(1)} p=${t.pos.pE.toFixed(4)} ${sen}${cola}`); }
  function acaba(pda, t, o) { const l = t.pos; if (!l || l.hecho) return; l.hecho = true; clearTimeout(l.reloj); clearTimeout(l.relojMig); suelta(t); A.abiertas = Math.max(0, A.abiertas - 1);
    if (o.pnl == null) { A.sinValorar++; log(`[SOLANTES] mint=${t.mint} cierra motivo=${o.por} nivel=${l.nivel} SIN_VALORAR (${o.nota || "sin precio"})`); apunta({ t: Date.now(), mint: t.mint, nivel: l.nivel, por: o.por, pnl: null }); return; }
    for (const k of ["fino", "medio", "ancho"]) if (l.niveles[k]) { const N = A.niveles[k]; N.n++; N.pnl += o.pnl; if (o.pnl > 0) N.gan++; if (o.mig) N.mig++; }
    apunta({ t: Date.now(), mint: t.mint, nivel: l.nivel, por: o.por, pct: +l.pct.toFixed(1), pe: +l.pE.toFixed(4), px: o.px != null ? +o.px.toFixed(4) : null, pnl: +o.pnl.toFixed(4), mig: !!o.mig });
    log(`[SOLANTES] mint=${t.mint} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=${l.nivel} fino=${l.niveles.fino ? 1 : 0} medio=${l.niveles.medio ? 1 : 0} ancho=${l.niveles.ancho ? 1 : 0} entra_pct=${l.pct.toFixed(1)} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL acum_fino=${A.niveles.fino.pnl.toFixed(3)} acum_medio=${A.niveles.medio.pnl.toFixed(3)} acum_ancho=${A.niveles.ancho.pnl.toFixed(3)}`); }
  function cierraCurva(pda, t, por) { const l = t.pos; if (!l || l.hecho) return; const neto = vendeCurva(Math.max(0, t.rs), l.u, l.x); acaba(pda, t, { por, mig: false, px: precioCurva(t.rs), pnl: neto - SOL - 2 * TX_SOL }); }
  function migro(pda, t) { const l = t.pos; if (!l || l.hecho || l.tMig) return; l.tMig = Date.now(); clearTimeout(l.reloj);
    const valora = (intento) => { if (l.hecho) return; let v = null, c = null; try { c = op.camara(t.mint); v = c ? op.valoraPiscina(c, T_VENTA, l.u, l.x) : null; } catch (e) { v = null; }
      if (v && v.listo) return acaba(pda, t, { por: "migra", mig: true, px: v.px, pnl: v.neto - SOL - 2 * TX_SOL });
      if (intento < 6) { l.relojMig = setTimeout(() => valora(intento + 1), 10000); return; }
      acaba(pda, t, { por: "migra", mig: true, pnl: null, nota: c ? "la cámara no llegó a la hora de vender" : "el server no grabó su piscina" }); };
    l.relojMig = setTimeout(() => valora(0), (T_VENTA + 3) * 1000); }

  function aviso(pda, d) { const c = curva(Buffer.from(Array.isArray(d) ? d[0] : (d || ""), "base64")); if (!c) return; A.avisos++;
    if (Math.abs((c.vs - c.rs) - 30) > 0.5 && !c.completa) return;   // no es una curva normal
    let t = C.get(pda); const ahora = Date.now();
    if (!t) { if (c.completa && c.rs < 1) return; t = { visto: ahora, max: 0, rs: c.rs, completa: 0, creador: c.creador, primera: c.rs }; C.set(pda, t); }
    t.rs = c.rs; if (c.rs > t.max) t.max = c.rs; t.ult = ahora;
    if (c.completa && !t.completa) { t.completa = 1; if (t.pos) migro(pda, t); return; }
    if (t.completa) return;
    if (t.pos && !t.pos.hecho && precioCurva(c.rs) <= (1 - STOP / 100) * t.pos.pE) { cierraCurva(pda, t, "stop"); return; }
    if (!t.decidida && c.rs >= RS_MIN && c.rs <= RS_MAX) decide(pda, t).catch(e => log(`⚠️ antes (decisión) ${pda}: ${e && e.message}`)); }

  function arranca() { if (parado) return; subs = {};
    try { ws = new WebSocket(op.wsUrl); } catch (e) { setTimeout(arranca, espera); return; }
    ws.on("open", () => { espera = 2000;
      BANDAS.forEach((byte, k) => manda({ jsonrpc: "2.0", id: 100 + k, method: "programSubscribe", params: [PUMP, { encoding: "base64", commitment: "confirmed", filters: [{ memcmp: { offset: 0, bytes: b58(MARCA) } }, { memcmp: { offset: 36, bytes: b58(Buffer.from([byte])) } }] }] }));
      manda({ jsonrpc: "2.0", id: 110, method: "programSubscribe", params: [PUMP, { encoding: "base64", commitment: "confirmed", filters: [{ memcmp: { offset: 0, bytes: b58(MARCA) } }, { memcmp: { offset: 48, bytes: b58(Buffer.from([1])) } }] }] });
      for (const [pda, t] of C) if (t.pos && !t.pos.hecho && !t.completa) { t.sub = null; sigue(pda); } });
    ws.on("message", (m) => { A.bytes += m.length; ultimoDato = Date.now(); let j; try { j = JSON.parse(m); } catch { return; }
      if (j.id >= 100 && j.id <= 110) { if (j.error) log(`⚠️ antes: Helius rechaza una suscripción (${JSON.stringify(j.error).slice(0, 160)})`); else subs[j.result] = "prog"; return; }
      if (j.id && porId.has(j.id)) { const pda = porId.get(j.id); porId.delete(j.id); const t = C.get(pda); if (!j.error && t) { t.sub = j.result; subs[j.result] = pda; } return; }
      try { if (j.method === "programNotification") aviso(j.params.result.value.pubkey, j.params.result.value.account && j.params.result.value.account.data);
        else if (j.method === "accountNotification") { const pda = subs[j.params.subscription]; if (pda && pda !== "prog") aviso(pda, j.params.result.value && j.params.result.value.data); } } catch (e) { log(`⚠️ antes (aviso): ${e && e.message}`); } });
    const fuera = () => { if (parado) return; try { ws.removeAllListeners(); ws.terminate(); } catch {} ws = null; setTimeout(arranca, espera); espera = Math.min(60000, espera * 2); };
    ws.on("close", fuera); ws.on("error", () => {}); }
  const rel = setInterval(() => { if (parado) return; try { if (ws && ws.readyState === 1) ws.ping(); } catch {}
    if (Date.now() - ultimoDato > 100e3 && ws) { ultimoDato = Date.now(); try { ws.terminate(); } catch {} }
    const viejo = Date.now() - 6 * 3600e3; for (const [pda, t] of C) if ((t.ult || t.visto) < viejo && !(t.pos && !t.pos.hecho)) C.delete(pda); }, 30000);
  if (rel.unref) rel.unref();
  function resumen() { const h = Math.max(0.05, (Date.now() - (A.desde || Date.now())) / 3600e3), ws25 = Math.round(A.bytes / 1e6 * 25);
    return { pct: PCT, sol: SOL, stop: STOP, maxMin: MAX_MIN, horas: +h.toFixed(2), cruzan: A.cruzan, leidas: A.leidas, sinCurva: A.sinCurva, cortadas: A.cortadas, pasan: A.pasan, sinSenal: A.sinSenal, tarde: A.tarde, abiertas: A.abiertas, sinValorar: A.sinValorar,
      niveles: A.niveles, creditos: A.creditos + ws25, creditosDia: Math.round((A.creditos + ws25) / h * 24), creditosHoy: A.creditosHoy, topeDia: TOPE_DIA, cortesPorTope: A.topeDia, curvas: C.size, ultimas: A.ultimas.slice(0, 100) }; }
  function txt() { const r = resumen(); const N = (a) => `${a.n} (${a.gan} gan., ${a.mig} migran) ${a.pnl >= 0 ? "+" : ""}${a.pnl.toFixed(3)} SOL`;
    return `en papel, ${SOL} SOL al ${PCT} % de la curva · lleva ${r.horas} h: cruzan ${r.cruzan} · leídas ${r.leidas} (sin curva ${r.sinCurva}, cortadas ${r.cortadas}) · pasan las normas ${r.pasan} (sin señal ${r.sinSenal}) · tarde ${r.tarde} · abiertas ${r.abiertas} · sin valorar ${r.sinValorar} · FINO ${N(r.niveles.fino)} · MEDIO ${N(r.niveles.medio)} · ANCHO ${N(r.niveles.ancho)} · ≈ ${r.creditosDia} créditos/día (hoy en lecturas ${r.creditosHoy} de ${TOPE_DIA}${r.cortesPorTope ? `, ${r.cortesPorTope} sin leer por el tope` : ""})`; }
  function cierra() { parado = true; clearInterval(rel); try { ws && ws.terminate(); } catch {} for (const t of C.values()) if (t.pos) { clearTimeout(t.pos.reloj); clearTimeout(t.pos.relojMig); } }
  arranca();
  return { resumen, txt, cierra, _aviso: aviso, _C: C, _A: A };
}
