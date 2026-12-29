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
//  [11-dic noche] (Tony: «lo vamos a poner 12 horas») VARIOS PUNTOS DE ENTRADA a la vez (ANTES_PCTS, de serie «75,60»): cada uno con su lectura, su compra en papel y su cuenta;
//    el primero es el principal (el de siempre). Un punto más bajo solo se mira si la curva se ve por primera vez ENTRE ese punto y el siguiente.
//    Además, por cada compra que migra se apunta lo que habría dado VENDER LA MITAD NADA MÁS MIGRAR (mitad=), y en cada decisión cuántos KOL con nombre hay en la curva (kol=).
// ═══════════════════════════════════════════════════════════════════════════════
import WebSocket from "ws"; import crypto from "crypto";

const PUMP = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P", TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", TOKEN22 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const ALF = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function b58(buf) { let x = BigInt("0x" + (buf.toString("hex") || "0")), s = ""; while (x > 0n) { s = ALF[Number(x % 58n)] + s; x /= 58n; } for (const b of buf) { if (b === 0) s = "1" + s; else break; } return s; }
const MARCA = crypto.createHash("sha256").update("account:BondingCurve").digest().subarray(0, 8);
export function curva(b) { if (!b || b.length < 49) return null; return { vs: Number(b.readBigUInt64LE(16)) / 1e9, rt: Number(b.readBigUInt64LE(24)) / 1e6, rs: Number(b.readBigUInt64LE(32)) / 1e9, completa: b[48], creador: b.length >= 81 ? b58(b.subarray(49, 81)) : null }; }
// [11-dic noche] los KOL con nombre (carteras públicas): solo para apuntar si alguno compró en la curva
export const KOL = new Map([["CyaE1VxvBrahnPWkqm5VsdCvyS2QmNht2UFrKJHga54o", "Cented"], ["4vw54BmAogeRV3vPKWyFet5yf8DTLcREzdSzx4rw9Ud9", "Decu"], ["Bi4rd5FH5bYEN8scZ7wevxNZyNmKHdaBcvewdPFxYdLt", "theo"], ["BCagckXeMChUKrHEd6fKFA1uiWDtcmCXMsqaheLiUPJd", "dv"], ["2fg5QD1eD7rzNNCsvnhmXFm5hqNgwTTG8p7kQ6f3rx6f", "Cupsey"], ["suqh5sHtr8HyJ7q8scBimULPkPpA557prMG47xCHQfK", "Cupsey2"], ["FixmSpsBa7ew26gWdiqpoMAgKRFgbSXFbGAgfMZw67X", "Marcell"], ["4BdKaxN8G6ka4GYtQQWk4G4dZRUTX2vQH9GcXdBREFUk", "Jijo"], ["CEUA7zVoDRqRYoeHTP58UHU6TR8yvtVbeLrX1dppqoXJ", "Tom"], ["4sAUSQFdvWRBxR8UoLBYbw8CcXuwXWxnN8pXa4mtm5nU", "Scharo"], ["G3gZWqrYkNmYFKYCyfRCNtGuxdyuE2wiYKkZpiZn4WSS", "Goyim"]]);
export const cuentaKol = (W) => { let n = 0; for (const w of W) if (KOL.has(w)) n++; return n; };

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
//        valoraPiscina(c, t, u) → SOL netos de vender u tokens en la piscina en el segundo t (o null), estado (objeto que el server guarda), log, env }
export function crea(op) {
  const log = op.log || console.log, env = op.env || process.env; const num = (k, d) => { const v = +(env[k] ?? ""); return env[k] != null && env[k] !== "" && isFinite(v) ? v : d; };
  const PCTS = String(env.ANTES_PCTS || (env.ANTES_PCT ? env.ANTES_PCT : "75,60")).split(",").map(x => +x).filter(x => x >= 40 && x <= 95); if (!PCTS.length) PCTS.push(75);
  const PCT = PCTS[0], ORD = [...new Set(PCTS)].sort((a, b) => a - b);   // PCT: el principal; ORD: de menor a mayor
  const SOL = num("ANTES_SOL", 1), STOP = num("ANTES_STOP", 30), MAX_MIN = num("ANTES_MAX_MIN", 30), TOPE_DIA = num("ANTES_TOPE_DIA", 200000), PCT_MAX = num("ANTES_PCT_MAX", 97);
  const T_VENTA = num("ESTR_CURVA_T", 20) + 1 + num("ESTR_DENTRO_S", 296), TX_SOL = num("TX_SOL", 0.000515), RS = (p) => 85 * p / 100, RS_MAX = RS(PCT_MAX);
  const techo = (lv) => { const k = ORD.indexOf(lv); return lv === ORD[ORD.length - 1] ? RS_MAX : Math.min(RS(ORD[k + 1]), RS(lv + num("ANTES_MARGEN", 5))); };   // hasta dónde vale «verla por primera vez» para ese punto: el más alto, casi hasta el final (como siempre); los de abajo, solo 5 puntos (si no, no es una entrada «al 60 %»)
  // [13-dic] EL NIVEL DE LA CURVA QUE COMPRA DE VERDAD (Tony: «pon en comprar en la curva al medio»): con op.real, cada compra del nivel ANTES_REAL (de serie «medio»;
  //   «no» = ninguno) en el punto principal se manda también a la cartera de verdad (el lote y las rutas los pone el server). Vende cuando vende el papel:
  //   si no migra, en la curva (stop o tiempo); si migra, a su hora (T_VENTA s) en la piscina.
  const REALN = op.real ? String(env.ANTES_REAL ?? "medio").trim().toLowerCase() : "no", REAL_ON = ["fino", "medio", "ancho"].includes(REALN);
  const RP = new Map(), RPOS = new Map();   // el papel de cada compra de verdad (para el cuadre): las ya cerradas y las abiertas
  function realVende(t, l, mig) { if (!l || !l.real || l.realVendida) return; l.realVendida = true; clearTimeout(l.relojReal); try { op.real.vende(t.mint, { migrado: !!mig }); } catch (e) { log(`⚠️ curva de verdad (venta) ${String(t.mint).slice(0, 6)}: ${e && e.message}`); } }
  function papelReal(m) { const r = RP.get(m); if (r) return { pnl: r.pnl, por: r.por, nivel: r.nivel, lote: SOL };
    const l = RPOS.get(m); if (!l) return null;
    try { if (l.tMig) { const c = op.camara(m); for (const dt of [0, 2, 4, 7, 10]) { const v = c ? op.valoraPiscina(c, T_VENTA - dt, l.u) : null; if (v && v.listo) return { pnl: v.neto - SOL - 2 * TX_SOL, por: "migra", nivel: l.nivel, lote: SOL }; } } } catch (e) {}   // [19-dic] si la cámara va unos segundos por detrás de la venta de verdad, vale el último precio que tenga (antes el cuadre salía con «papel +0,0000»)
    return { pnl: null, por: null, nivel: l.nivel, lote: SOL }; }
  const cta = () => ({ n: 0, gan: 0, pnl: 0, mig: 0, mit: 0 });
  const nuevo = () => ({ desde: Date.now(), avisos: 0, bytes: 0, cruzan: 0, leidas: 0, sinCurva: 0, cortadas: 0, tarde: 0, pasan: 0, sinSenal: 0, porNorma: {}, topeDia: 0, creditos: 0, llamadas: 0, dia: "", creditosHoy: 0,
    abiertas: 0, sinValorar: 0, niveles: { fino: cta(), medio: cta(), ancho: cta() }, ultimas: [] });
  const A = op.estado && op.estado.niveles ? op.estado : Object.assign(op.estado || {}, nuevo()); A.abiertas = 0; A.L = A.L || {};
  if (A._dia != null) { A.dia = A._dia; A.creditosHoy = A._cred || 0; A.creditos = A._creditos || 0; delete A._dia; delete A._cred; delete A._creditos; if (op.desde) A.desde = op.desde; }   // [24-dic] tras poner las cuentas a cero: los créditos gastados hoy no se olvidan
  const de = (lv) => { if (lv === PCT) return A; if (!A.L[lv] || !A.L[lv].niveles) A.L[lv] = nuevo(); return A.L[lv]; };   // los contadores y la cuenta de cada punto de entrada
  for (const lv of ORD) { const Z = de(lv); Z.abiertas = 0; for (const k of ["fino", "medio", "ancho"]) if (Z.niveles[k].mit == null) Z.niveles[k].mit = Z.niveles[k].pnl; }   // lo de antes de este cambio: «mitad» = lo mismo
  // [12-dic] LA CUENTA «FÁBRICA», en papel (Tony: «súbelo»): curvas con relleno ≥ 10 % (el n4 de la norma 4) o creador con 25–50 %, pasen o no las normas.
  //   Compra al punto principal y vende T_FAB (20) s después de migrar; si no migra, el mismo stop y el mismo tiempo que las demás. Con ANTES_FAB=0 se apaga.
  const FAB = env.ANTES_FAB !== "0", T_FAB = num("ANTES_FAB_T", 20);
  if (!A.fab || A.fab.n == null) A.fab = { desde: Date.now(), n: 0, gan: 0, pnl: 0, mig: 0, sinValorar: 0, vistas: 0, ultimas: [] }; A.fab.abiertas = 0; const F = A.fab;
  // [19-dic] CURVAS CORTADAS (Tony: «sí»): la lectura al cruzar llega al tope por el ruido de los bots → se relee «limpia» (por la cuenta de la curva, solo lo que mueve el token) y, si con ella compraría de verdad
  //   (normas, nivel y ventas), se apunta una compra SOLO EN PAPEL en su cuenta. La cartera de verdad no las compra todavía. ANTES_LIMPIA=0 lo apaga.
  const LIMPIA = env.ANTES_LIMPIA === "1" /* [26-dic] apagado de serie (Tony): cortadas −10,7 en 51 · orgánica con stop −9,0 en 44. ANTES_LIMPIA=1 lo vuelve a encender */; if (!A.cort || A.cort.n == null) A.cort = { desde: Date.now(), n: 0, gan: 0, pnl: 0, mig: 0, sinValorar: 0, rel: 0, relOk: 0, relCr: 0, pasan: 0, ultimas: [] }; A.cort.abiertas = 0; const KC = A.cort;
  // [20-dic] LA CUENTA «F», en papel (Tony: «sube la F y vemos qué hace unos días»): nota de las carteras fuera de ANTES_F_NOTA (0,8–1,3), ANTES_F_K (3) o más
  //   carteras de relleno conocidas que sean menos del ANTES_F_FR (2,5 %) de los compradores, sin norma 3 ni 7, creador < 50 % y que no sea «sin señal».
  //   Compra al cruzar y vende como la cuenta de hoy. «también» = además la compra la cuenta de hoy. ANTES_EFE=0 lo apaga. No toca ninguna compra de verdad.
  const EFE = env.ANTES_EFE !== "0", F_NOTA = String(env.ANTES_F_NOTA || "0.8,1.3").split(",").map(Number), F_K = num("ANTES_F_K", 3), F_FR = num("ANTES_F_FR", 0.025);
  if (!A.efe || A.efe.n == null) A.efe = { desde: Date.now(), n: 0, gan: 0, pnl: 0, mig: 0, sinValorar: 0, vistas: 0, nTam: 0, pnlTam: 0, nNue: 0, pnlNue: 0, ganNue: 0, senF: { n: 0, gan: 0, pnl: 0 }, senNo: { n: 0, gan: 0, pnl: 0 }, ultimas: [] }; A.efe.abiertas = 0; const KF = A.efe;
  // [15-dic] LA CUENTA «CINCO NORMAS», en papel (Tony: «sí, prepáralo»): en la curva solo quitan las normas ANTES_N5_NORMAS (3, 7, 9, 14 y 15); las demás no cuentan.
  //   Si la curva pasa las 16, hace falta además nivel (fino, medio o ancho), como hoy; si falla alguna de las otras 11, se compra igual. Compra al punto principal y
  //   vende como las compras de la curva (T_VENTA s después de migrar; si no migra, el mismo stop y el mismo tiempo). «tambien=1»: la cuenta de hoy también la compra.
  //   Con ANTES_N5=0 se apaga. Solo apunta: no toca ni las cuentas de hoy ni la compra de verdad.
  // [15-dic noche] EL CORTE de la compra en la curva (Tony: «las dos súbelas»): la compra DE VERDAD de la curva solo entra si la curva lleva ≥ ANTES_CORTE_SEG s (60), la cartera mayor tiene < ANTES_CORTE_TOP1 % (30)
  //   y no hay ningún KOL con nombre dentro (ANTES_CORTE_KOL=0 quita esto último). El papel de siempre NO cambia; aparte se lleva la cuenta «con corte» del nivel real para compararlas. ANTES_CORTE=0 lo apaga.
  const CORTE = env.ANTES_CORTE !== "0", CORTE_SEG = num("ANTES_CORTE_SEG", 60), CORTE_TOP1 = num("ANTES_CORTE_TOP1", 30), CORTE_KOL = env.ANTES_CORTE_KOL !== "0";
  // [16-dic] EL VETO POR NOMBRE (Tony: «súbelo»): antes de decidir al 75 % se pide el nombre, el símbolo y la imagen del token (getAsset, 10 créditos). Si una compra de la curva (en papel, del nivel que sea)
  //   acaba HUNDIDA (≤ −ANTES_VETO_PCT %, 60), ese nombre y esa imagen quedan vetados ANTES_VETO_H horas (6): la compra DE VERDAD de la curva no entra en otro token que se llame igual o lleve la misma imagen.
  //   El papel de siempre NO cambia; se apunta nombre= y veto= en cada línea y se lleva la cuenta de lo vetado. ANTES_VETO=0 lo apaga (y ya no pide el nombre).
  // [16-dic 08:40] Tony: «súbelo» → (1) el veto por nombre se APAGA (medido en 5 días quita tantas buenas como malas; ANTES_VETO=1 lo vuelve a encender) pero el nombre se sigue pidiendo y apuntando (ANTES_NOMBRES=0 lo quita);
  //   (2) LA REGLA DE LAS VENTAS: la compra DE VERDAD de la curva no entra si en los ANTES_VC_S s (30) anteriores a la lectura se vendió ≥ ANTES_VC (0,85) de lo que se compró, en SOL. En 300 compras (11→16 dic) las de ≥ 0,8
  //   fueron 42 con 2 ganadoras y −24 SOL, y quitaba pérdidas los 6 días. El papel de siempre NO cambia; se lleva la cuenta de lo que compra de verdad (corte + ventas) y de lo que deja fuera. ANTES_VC=0 la apaga.
  const TOP1_MIN = num("ANTES_TOP1_MIN", 0), TOP1_REF = 10;   // [16-dic noche] mayor tenedor: la cuenta en papel parte en 10 %; con ANTES_TOP1_MIN>0 la compra DE VERDAD exige mayor >= ese %
  // [18-dic] DOS NORMAS NUEVAS de la curva, en papel (Tony: «súbelo todo»): al leerla ya está por debajo del ANTES_DN_PCT % (72), o en los últimos 10 s se vendió ≥ ANTES_DN_VC (0,72) de lo comprado. Solo se apunta: lo que quedaría y lo que quitarían.
  const DN_RS = 85 * num("ANTES_DN_PCT", 72) / 100, DN_VC = num("ANTES_DN_VC", 0.72); if (!A.dn || !A.dn.queda) A.dn = { desde: Date.now(), queda: { n: 0, gan: 0, pnl: 0 }, quita: { n: 0, gan: 0, pnl: 0 } }; const GD = A.dn;
  const NOMBRES = env.ANTES_NOMBRES !== "0", VC_MAX = num("ANTES_VC", 0.85), VC_S = num("ANTES_VC_S", 30);
  const VETO = env.ANTES_VETO === "1", VETO_H = num("ANTES_VETO_H", 6), VETO_PCT = num("ANTES_VETO_PCT", 60);
  const N5_ON = env.ANTES_N5 !== "0", N5 = new Set(String(env.ANTES_N5_NORMAS || "3,7,9,14,15").split(",").map(x => x.trim()).filter(Boolean));
  if (!A.n5 || A.n5.n == null) A.n5 = { desde: Date.now(), n: 0, gan: 0, pnl: 0, mig: 0, sinValorar: 0, vistas: 0, nTam: 0, pnlTam: 0, nNue: 0, pnlNue: 0, ultimas: [] }; A.n5.abiertas = 0; const G5 = A.n5; if (!A.vc || A.vc.n == null) A.vc = { desde: Date.now(), n: 0, gan: 0, pnl: 0, mig: 0, fuera: 0, ganFuera: 0, pnlFuera: 0 }; const GQ = A.vc; if (!A.veto || A.veto.n == null) A.veto = { desde: Date.now(), n: 0, gan: 0, pnl: 0, hundidas: 0, lista: (A.veto && A.veto.lista) || [] }; const GV = A.veto; if (!A.corte || A.corte.n == null) A.corte = { desde: Date.now(), n: 0, gan: 0, pnl: 0, mig: 0, fuera: 0, pnlFuera: 0 }; const GC = A.corte; if (!A.m10 || !A.m10.si) A.m10 = { desde: Date.now(), si: { n: 0, gan: 0, pnl: 0 }, no: { n: 0, gan: 0, pnl: 0 } }; const GM = A.m10;
  // [16-dic] CUENTA NUEVA (Tony: «que empiece a contar desde las 10:00»): lo que ENTRA desde esa hora, aparte; lo de antes no se borra. CUENTA_DESDE (fecha ISO) la mueve.
  const REF = Math.max(Date.parse(env.CUENTA_DESDE || "2026-12-16T09:00:00Z") || 0, op.desde || 0), ctaR = () => ({ n: 0, gan: 0, pnl: 0, mig: 0 }); if (!A.ref || A.ref.desde !== REF) A.ref = { desde: REF, niveles: { fino: ctaR(), medio: ctaR(), ancho: ctaR() }, real: ctaR(), fuera: ctaR() }; const GR = A.ref;
  // [18-dic] Tony: «premigración: medio + ventas, sin corte». Al apagar el corte, la cuenta «lo que compra de verdad» EMPIEZA DE NUEVO (lo de con corte se guarda aparte, no se borra)
  if (!CORTE && !GR.sinCorteDesde) { GR.sinCorteDesde = Date.now(); GR.conCorte = { real: { ...GR.real }, fuera: { ...GR.fuera } }; GR.real = ctaR(); GR.fuera = ctaR(); GR.sr = []; }
  // [12-dic noche] EL DIBUJO DE CADA COMPRA EN PAPEL (Tony: «quiero que lo guarde»): la curva antes de entrar (de la lectura), la curva mientras se está dentro (aviso a aviso)
  //   y, si migra, la piscina los 5 min siguientes. Sale en el registro: [SOLANTESCURVA] al cerrar y [SOLANTESPOST] 5 min después de migrar. Solo apunta.
  const menos = (a, n) => { if (a.length <= n) return a; const o = [], paso = (a.length - 1) / (n - 1); for (let i = 0; i < n; i++) o.push(a[Math.round(i * paso)]); return o; };
  const traza = (filas, btFin) => menos(filas.filter(f => f.rs != null && f.bt != null).map(f => [f.bt - btFin, +(100 * f.rs / 85).toFixed(1)]), 40);
  const pinta = (a) => a.map(q => q[0] + ":" + q[1]).join(";");
  function dibuja(t, l, o) { try { log(`[SOLANTESCURVA] mint=${t.mint} nivel=${l.nivel} por=${o.por} migra=${o.mig ? 1 : 0} entra_pct=${l.pct.toFixed(1)} papel=${o.pnl != null ? o.pnl.toFixed(4) : "-"} antes=${pinta(l.pre || [])} dentro=${pinta(menos(l.pts || [], 120))}`);
      if (o.mig && l.tMig) { const tm = setTimeout(() => { try { const c = op.camara(t.mint); const P0 = c && c.puntos ? c.puntos.filter(q => q.t <= 300) : []; log(`[SOLANTESPOST] mint=${t.mint} nivel=${l.nivel} piscina=${pinta(menos(P0.map(q => [Math.round(q.t), +(1 + q.p / 100).toFixed(3)]), 60)) || "-"}`); } catch (e) {} }, Math.max(1000, 305e3 - (Date.now() - l.tMig))); if (tm.unref) tm.unref(); } } catch (e) {} }
  // [24-dic] TRES CUENTAS NUEVAS, SOLO PAPEL (Tony: «sí»). No tocan las cuentas de antes ni ninguna compra de verdad. ANTES_NV=0 las apaga.
  //   Salen del repaso de 2.589 compras en papel (12→24 dic): el tope de 30 min vendía tokens que luego migraban (142 de 174), tras migrar el precio aguanta 4 min y cae al quinto,
  //   y los tokens «con gente» (curva lenta, carteras con puesto, caídas que vuelven) están en las CURVAS CORTADAS por el ruido de los bots.
  //   · org  = «premig orgánica»: curva cortada releída limpia que pasa normas, nivel y ventas (lo mismo que la cuenta «cortada»), con el stop del ANTES_STOP %.
  //   · orgS = la misma SIN stop (23 de 52 stops de las cortadas migraron después): se ve cuál gana.
  //   · rep  = «normales repartidos»: curva leída entera que pasa normas y nivel, con los 5 mayores por debajo del ANTES_NV_TOP5 % (40), con stop.
  //   Las tres: sin tope de 30 min (como mucho ANTES_NV_MAX_H = 24 h), venden ANTES_NV_TV (240) s después de migrar y dejan fuera los NOMBRES REPETIDOS
  //   (un símbolo que ya llevaba otro token leído antes: moldes). Apuntan también dónde estaba la curva 2 s después de decidir (entra2_pct), por el retraso de una compra de verdad.
  const NV_ON = env.ANTES_NV !== "0", NV_TV = num("ANTES_NV_TV", 240), NV_MAX_H = num("ANTES_NV_MAX_H", 24), NV_TOP5 = num("ANTES_NV_TOP5", 40), NV_K = ["org", "orgS", "rep"];
  const ctaNv = () => ({ n: 0, gan: 0, pnl: 0, mig: 0, stop: 0, tiempo: 0, sinValorar: 0, abiertas: 0, ultimas: [] });
  if (!A.nv || !A.nv.org) A.nv = { desde: op.desde || Date.now(), org: ctaNv(), orgS: ctaNv(), rep: ctaNv(), repes: 0, repesPnl: 0, nombres: (A.nv && A.nv.nombres) || {} }; for (const k of NV_K) A.nv[k].abiertas = 0; const NV = A.nv;
  // ¿este símbolo ya lo llevaba OTRO token leído antes? (lo apunta la primera vez)
  function nomRepe(t, mint) { const s = t.nom && t.nom.sym ? limpia(t.nom.sym) : ""; if (!s) return false; const N = NV.nombres, v = N[s];
    if (v) { if (v.m === mint) return false; v.n++; v.ts = Date.now(); return true; }
    N[s] = { m: mint, n: 1, ts: Date.now() }; const ks = Object.keys(N); if (ks.length > 6000) ks.sort((a, b) => N[a].ts - N[b].ts).slice(0, 1000).forEach(k => delete N[k]); return false; }
  function abreNv(pda, t, lv, k, filas, ult, base, txt) { if (!NV_ON || t.pos[k] || t.completa || t.rs < 1) return; const rsE = t.rs, c = compraCurva(rsE, SOL);
    const l = t.pos[k] = { lv, nv: k, sinStop: k === "orgS", tv: NV_TV, tE: Date.now(), rsE, pE: precioCurva(rsE), u: c.u, x: c.x, nivel: k, niveles: {}, pct: 100 * rsE / 85, pre: traza(filas, ult.bt), pts: [] }; NV[k].abiertas++;
    l.reloj = setTimeout(() => { if (!l.hecho && !t.completa) cierraCurva(pda, t, l, "tiempo"); }, NV_MAX_H * 3600e3); if (l.reloj.unref) l.reloj.unref();
    const r2 = setTimeout(() => { if (l.rs2 == null) l.rs2 = t.rs; }, 2000); if (r2.unref) r2.unref(); sigue(pda, t); if (t.completa) migro(pda, t, l);
    log(`${base} abre nivel=${k} (solo papel) lote=${SOL} stop=${l.sinStop ? "no" : STOP} vende_tras_migrar=${NV_TV}s entra_pct=${l.pct.toFixed(1)} p=${l.pE.toFixed(4)} ${txt}`); }
  function acabaNv(t, l, o) { const K = NV[l.nv]; K.abiertas = Math.max(0, K.abiertas - 1);
    if (o.pnl == null) { K.sinValorar++; log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} nivel=${l.nv} SIN_VALORAR (${o.nota || "sin precio"})`); return; }
    K.n++; K.pnl += o.pnl; if (o.pnl > 0) K.gan++; if (o.mig) K.mig++; else if (o.por === "stop") K.stop++; else K.tiempo++;
    K.ultimas.unshift({ t: Date.now(), mint: t.mint, sym: t.nom && t.nom.sym ? t.nom.sym : null, por: o.por, pct: +l.pct.toFixed(1), pnl: +o.pnl.toFixed(4), mig: !!o.mig }); if (K.ultimas.length > 300) K.ultimas.length = 300;
    log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=${l.nv}${t.nom && t.nom.sym ? ` nombre=${t.nom.sym.replace(/\s+/g, "_")}` : ""} entra_pct=${l.pct.toFixed(1)} entra2_pct=${l.rs2 != null ? (100 * l.rs2 / 85).toFixed(1) : "-"} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL acum_${l.nv}=${K.pnl.toFixed(3)} n=${K.n} migran=${K.mig}`); }
  function txtNv() { if (!NV_ON) return ""; const f = (K) => `${K.n} (${K.gan} gan., ${K.mig} migran, ${K.stop} stop, ${K.tiempo} sin migrar en ${NV_MAX_H} h) ${K.pnl >= 0 ? "+" : ""}${K.pnl.toFixed(3)} SOL, abiertas ${K.abiertas}`;
    return ` ‖ CUENTA PRINCIPAL EN PAPEL · NORMALES REPARTIDOS (curva entera que pasa normas y nivel, 5 mayores < ${NV_TOP5} %, stop −${STOP} %, sin tope de 30 min, vende ${NV_TV} s tras migrar, sin nombres repetidos; desde ${new Date(NV.desde).toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}): ${f(NV.rep)} · dejadas fuera por nombre repetido ${NV.repes}${LIMPIA || NV.org.n || NV.orgS.n ? ` ‖ ${LIMPIA ? "" : "APAGADAS el 26-dic (lo que llevaban): "}premig orgánica con stop ${f(NV.org)} · sin stop ${f(NV.orgS)}` : ""}`; }
  const C = new Map();   // curva (pda) → { visto, max, rs, completa, creador, mint, dec: {punto: true}, pos: {punto: compra} }
  let ws = null, parado = false, espera = 2000, subs = {}, ultimoDato = Date.now(), idSub = 1000; const porId = new Map();
  const hoy = () => new Date().toISOString().slice(0, 10);
  const gasta = (n) => { if (A.dia !== hoy()) { A.dia = hoy(); A.creditosHoy = 0; } A.creditos += n; A.creditosHoy += n; };
  async function rpc(method, params) { A.llamadas++; gasta(10); const r = await fetch(op.rpcUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: AbortSignal.timeout(8000) }); return r.json(); }
  const limpia = (x) => String(x || "").trim().toLowerCase().replace(/\s+/g, " ").slice(0, 40);
  async function nombreDe(mint) { const j = await rpc("getAsset", { id: mint }); const c = j && j.result && j.result.content; if (!c) return null; const md = c.metadata || {};
    return { sym: String(md.symbol || "").trim().slice(0, 14), nom: limpia(md.name), img: String((c.links && c.links.image) || c.json_uri || "").trim().slice(0, 200) }; }
  function vetado(n) { if (!n) return null; const desde = Date.now() - VETO_H * 3600e3; GV.lista = GV.lista.filter(v => v.ts >= desde); const s = limpia(n.sym);
    return GV.lista.find(v => (n.nom && v.nom === n.nom) || (s && v.sym === s) || (n.img && v.img === n.img)) || null; }
  async function mintDe(pda) { for (const prog of [TOKEN22, TOKEN]) { const j = await rpc("getTokenAccountsByOwner", [pda, { programId: prog }, { encoding: "jsonParsed", commitment: "confirmed" }]); const v = j.result && j.result.value; if (v && v.length) return v[0].account.data.parsed.info.mint; } return null; }
  const apunta = (Z, o) => { Z.ultimas.unshift(o); if (Z.ultimas.length > 300) Z.ultimas.length = 300; };
  const manda = (o) => { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch {} };
  const sigue = (pda, t) => { if (t.siguiendo) return; t.siguiendo = true; const id = ++idSub; porId.set(id, pda); manda({ jsonrpc: "2.0", id, method: "accountSubscribe", params: [pda, { encoding: "base64", commitment: "confirmed" }] }); };
  const vivas = (t) => Object.values(t.pos || {}).some(l => l && !l.hecho);
  const suelta = (t) => { if (vivas(t)) return; t.siguiendo = false; if (t.sub != null) { manda({ jsonrpc: "2.0", id: ++idSub, method: "accountUnsubscribe", params: [t.sub] }); delete subs[t.sub]; t.sub = null; } };

  // ── la decisión en un punto de entrada: leer la curva, normas y señales (todo de solo lectura), y la compra en papel ──
  async function decide(pda, t, lv) { const ESTR = op.ESTR, M = op.ESTRM; if (!ESTR || t.dec[lv]) return; t.dec[lv] = true; const Z = de(lv); Z.cruzan++;
    if (A.dia !== hoy()) { A.dia = hoy(); A.creditosHoy = 0; }
    if (A.creditosHoy >= TOPE_DIA) { Z.topeDia++; return; }
    const t0 = Date.now(), pct0 = 100 * t.rs / 85; let mint = t.mint || null;
    const dv = (o) => { if (lv === PCT) t.dv = { t: Date.now(), pct: +pct0.toFixed(1), ...o }; };   /* [29-dic] lo decidido en el punto de compra, para enseñarlo en vivo en la mesa (solo se apunta) */
    if (!mint) { try { mint = await mintDe(pda); } catch (e) { mint = null; } }
    if (!mint) { Z.sinCurva++; dv({ no: "sin_token" }); log(`[SOLANTES] curva=${pda} en=${lv} no=sin_token pct=${pct0.toFixed(1)}`); return; }
    t.mint = mint; const ahora = Date.now() / 1000;
    const pNom = (VETO || NOMBRES) && lv === PCT && !t.nom ? nombreDe(mint).catch(() => null) : null;   // el nombre, a la vez que la curva
    const r = await op.lector.lee(mint, { tMig: ahora + 2, seg: null, tope: false, firma: null, creador: t.creador || null, conFilas: true }); gasta(r.creditos || 0); try { op.guarda && op.guarda(mint, String(lv), r, { pda, pct: +pct0.toFixed(1) }); } catch (e) {}   // [20-dic] la curva leída se guarda (no se paga dos veces)
    if (pNom) { try { t.nom = await Promise.race([pNom, new Promise(res => setTimeout(() => res(null), 1500))]); } catch (e) { t.nom = null; } }
    if (NV_ON && lv === PCT && t.repe == null) { try { t.repe = nomRepe(t, mint); } catch (e) { t.repe = false; } }   // [24-dic] ¿nombre que ya llevaba otro token?
    const base = `[SOLANTES] mint=${mint} curva=${pda} en=${lv} pct=${pct0.toFixed(1)}`, cola = ` tx=${r.n ?? 0}${r.cortada ? " cortada=1" : ""} ms=${Date.now() - t0} creditos=${r.creditos ?? 0}`;
    if (r.estado !== "ok" || !r.filas || !r.filas.length) { Z.sinCurva++; dv({ no: "sin_curva" }); log(`${base} no=sin_curva estado=${r.estado}${cola}`); return; }
    Z.leidas++; const filas = M.ordena(r.filas.filter(x => x.slot != null)); const prim = filas.find(x => x.rs != null);
    if (r.cortada || !prim || prim.tok != null) { Z.cortadas++; dv({ no: r.cortada ? "curva_cortada" : "curva_sin_principio" }); log(`${base} no=${r.cortada ? "curva_cortada" : "curva_sin_principio"}${cola}`); if (lv === PCT) t.d75 = { t: Date.now(), cortada: true };
      if (LIMPIA && r.cortada && lv === PCT && prim && prim.tok == null) { try { await cortada(pda, t, lv, mint, r, base); } catch (e) { log(`⚠️ relectura limpia (curva) ${String(mint).slice(0, 6)}: ${e && e.message}`); } }
      return; }   // sin el principio de la curva (la operación que la crea no trae tokens «de antes») las normas no valen
    const ult = filas[filas.length - 1], ten = tenencias(filas, t.creador || filas[0].w), cre = r.creacionBt || filas[0].bt;
    const x = M.rasgos(filas, { creador: t.creador || filas[0].w, creacionBt: cre, migBt: ult.bt, migSlot: ult.slot + 1, top1: ten.top1, top5: ten.top5, nac: ten.nac, segNac: ult.bt - cre });
    const r4 = norma4Mira(ESTR.E, mint, ahora, M.rellenos(filas)); const quita = M.normas(x, r4.n4); const pasa = quita.length === 0;
    const W = M.compradores(filas), nt = ESTR.nota(W), puesto = pasa && nt ? ESTR.puesto(nt.nota) : null, creador = (+ten.nac || 0) >= 1.991, kol = cuentaKol(W);
    const niv = pasa ? ESTR.niveles({ creador, historia: false, puesto }) : { fino: false, medio: false, ancho: false }; const mejor = niv.fino ? "fino" : niv.medio ? "medio" : niv.ancho ? "ancho" : null;
    let em = { vc: null, cart: 0, c: 0, v: 0 }; try { em = M.empuje(filas, ult.bt, VC_S); } catch (e) {}
    const vcx = em.c > 0 ? em.v / em.c : (em.v > 0 ? 99 : 0), vcOk = !(VC_MAX > 0) || vcx < VC_MAX;   // [16-dic] la regla de las ventas
    let e10 = { c: 0, v: 0 }; try { e10 = M.empuje(filas, ult.bt, 10); } catch (e) {} const vc10 = e10.c > 0 ? e10.v / e10.c : (e10.v > 0 ? 99 : 0), rsL = ult.rs != null ? ult.rs : t.rs, dn = rsL < DN_RS || vc10 >= DN_VC;   // [18-dic] las dos normas nuevas (papel)
    const sen = `creador=${ten.nac}${creador ? "*" : ""} puesto=${puesto != null ? Math.round(puesto * 100) : "-"} nota=${nt ? nt.nota.toFixed(3) : "-"} top1=${ten.top1 ?? "-"} top5=${ten.top5} seg=${ult.bt - cre} n4=${r4.k}/${r4.fr.toFixed(2)} kol=${kol} emp=${em.vc != null ? em.vc.toFixed(2) : "-"}/${em.cart}`;   // [15-dic] emp: en los 30 s anteriores a la lectura, ventas/compras en SOL y carteras distintas (solo se apunta)
    if (lv === PCT) t.d75 = { t: Date.now(), top1: ten.top1 ?? null, top5: ten.top5 ?? null, nota: nt ? nt.nota : null, puesto, pasa, nivel: mejor, creador: ten.nac ?? null };   // [26-dic] lo leído al 75 %, para apuntarlo junto a la compra al migrar (solo se apunta)
    const esFab = FAB && lv === PCT && (r4.fr >= 0.10 || (ten.nac >= 25 && ten.nac <= 50)); if (esFab) F.vistas++;
    if (esFab && !t.completa && t.rs >= 1 && t.rs >= RS(lv) * 0.9 && !t.pos.fab) { const rsF = t.rs, cF = compraCurva(rsF, SOL); const lf = t.pos.fab = { lv, fab: true, tE: Date.now(), rsE: rsF, pE: precioCurva(rsF), u: cF.u, x: cF.x, nivel: "fabrica", niveles: {}, pct: 100 * rsF / 85, kol, pre: traza(filas, ult.bt), pts: [] }; F.abiertas++;
      lf.reloj = setTimeout(() => { if (!lf.hecho && !t.completa) cierraCurva(pda, t, lf, "tiempo"); }, MAX_MIN * 60e3); sigue(pda, t); if (t.completa) migro(pda, t, lf);
      log(`${base} abre nivel=fabrica lote=${SOL} entra_pct=${lf.pct.toFixed(1)} p=${lf.pE.toFixed(4)} normas=${quita.join("+") || "-"} ${sen}${cola}`); }
    const es5 = N5_ON && lv === PCT && !quita.some(k => N5.has(String(k))) && (!pasa || !!mejor); if (es5) G5.vistas++;
    if (es5 && !t.completa && t.rs >= 1 && t.rs >= RS(lv) * 0.9 && !t.pos.n5) { const rs5 = t.rs, c5 = compraCurva(rs5, SOL); const l5 = t.pos.n5 = { lv, n5: true, tam: pasa && !!mejor, tE: Date.now(), rsE: rs5, pE: precioCurva(rs5), u: c5.u, x: c5.x, nivel: "cinco", niveles: {}, pct: 100 * rs5 / 85, kol, pre: traza(filas, ult.bt), pts: [] }; G5.abiertas++;
      l5.reloj = setTimeout(() => { if (!l5.hecho && !t.completa) cierraCurva(pda, t, l5, "tiempo"); }, MAX_MIN * 60e3); sigue(pda, t); if (t.completa) migro(pda, t, l5);
      log(`${base} abre nivel=cinco lote=${SOL} entra_pct=${l5.pct.toFixed(1)} p=${l5.pE.toFixed(4)} normas=${quita.join("+") || "-"} tambien=${l5.tam ? 1 : 0} ${sen}${cola}`); }
    const notaF = nt ? nt.nota : null, esF = EFE && lv === PCT && notaF != null && !(notaF >= F_NOTA[0] && notaF < F_NOTA[1]) && r4.k >= F_K && r4.fr < F_FR && !quita.some(k => String(k) === "3" || String(k) === "7") && !(+ten.nac >= 50) && (!pasa || !!mejor); if (esF) KF.vistas++;
    if (esF && !t.completa && t.rs >= 1 && t.rs >= RS(lv) * 0.9 && !t.pos.ef) { const rsQ = t.rs, cQ = compraCurva(rsQ, SOL); const lq = t.pos.ef = { lv, ef: true, tam: pasa && !!mejor, tE: Date.now(), rsE: rsQ, pE: precioCurva(rsQ), u: cQ.u, x: cQ.x, nivel: "efe", niveles: {}, pct: 100 * rsQ / 85, kol, pre: traza(filas, ult.bt), pts: [] }; KF.abiertas++;
      lq.reloj = setTimeout(() => { if (!lq.hecho && !t.completa) cierraCurva(pda, t, lq, "tiempo"); }, MAX_MIN * 60e3); sigue(pda, t); if (t.completa) migro(pda, t, lq);
      log(`${base} abre nivel=efe lote=${SOL} entra_pct=${lq.pct.toFixed(1)} p=${lq.pE.toFixed(4)} normas=${quita.join("+") || "-"} tambien=${lq.tam ? 1 : 0} ${sen}${cola}`); }
    if (pasa) { Z.pasan++; if (!mejor) Z.sinSenal++; } else for (const k of quita) Z.porNorma[k] = (Z.porNorma[k] || 0) + 1;
    let no = null; if (!pasa) no = "normas_" + quita.join("+"); else if (!mejor) no = "sin_senal"; else if (t.completa || t.rs < 1) { no = "tarde"; Z.tarde++; } else if (t.rs < RS(lv) * 0.9) no = "cayo";
    if (lv === PCT) { try { t.pre = traza(filas, ult.bt); t.preT = Date.now(); } catch (e) {} }
    dv({ no: no || null, pasa, nivel: mejor, puesto: puesto != null ? Math.round(puesto * 100) : null, top1: ten.top1 ?? null, top5: ten.top5 ?? null, creador: ten.nac ?? null, kol, seg: ult.bt - cre });
    if (no) { log(`${base} no=${no} pasa=${pasa ? 1 : 0} ${sen} nivel=${mejor || "-"}${cola}`); apunta(Z, { t: Date.now(), mint, pct: +pct0.toFixed(1), pasa, nivel: mejor, no }); return; }
    const vt = VETO && lv === PCT ? vetado(t.nom) : null, veto = !!vt, nomTxt = ` nombre=${t.nom && t.nom.sym ? t.nom.sym.replace(/\s+/g, "_") : "-"} veto=${veto ? 1 : 0}`;
    const corte = (ult.bt - cre) >= CORTE_SEG && ten.top1 != null && +ten.top1 < CORTE_TOP1 && (!CORTE_KOL || !(kol >= 1));
    const m10 = ten.top1 != null && +ten.top1 >= TOP1_REF, mOk = !(TOP1_MIN > 0) || (ten.top1 != null && +ten.top1 >= TOP1_MIN);
    const rsE = t.rs, c = compraCurva(rsE, SOL); const l = t.pos[lv] = { lv, esF, corte, veto, vcOk, m10, mOk, dn, top1: ten.top1, tE: Date.now(), rsE, pE: precioCurva(rsE), u: c.u, x: c.x, nivel: mejor, niveles: niv, pct: 100 * rsE / 85, kol, pre: traza(filas, ult.bt), pts: [] }; Z.abiertas++;
    if (REAL_ON && lv === PCT && niv[REALN] && (!CORTE || corte) && !veto && vcOk && mOk) { try { l.real = !!op.real.compra(t.mint, { nivel: mejor, pct: l.pct }); if (l.real) RPOS.set(t.mint, l); } catch (e) { l.real = false; log(`⚠️ curva de verdad (compra) ${mint.slice(0, 6)}: ${e && e.message}`); } }
    l.reloj = setTimeout(() => { if (!l.hecho && !t.completa) cierraCurva(pda, t, l, "tiempo"); }, MAX_MIN * 60e3);
    sigue(pda, t);   // su curva, operación a operación (aunque baje del 71 %), para el stop
    if (t.completa) migro(pda, t, l);   // migró mientras se leía
    if (NV_ON && lv === PCT && ten.top5 != null && +ten.top5 < NV_TOP5) { if (t.repe) NV.repes++; else abreNv(pda, t, lv, "rep", filas, ult, base, `habria=${mejor} top5=${ten.top5} nombre=${t.nom && t.nom.sym ? t.nom.sym.replace(/\s+/g, "_") : "-"} ${sen}${cola}`); }   // [24-dic] cuenta nueva en papel
    log(`${base} abre nivel=${mejor} fino=${niv.fino ? 1 : 0} medio=${niv.medio ? 1 : 0} ancho=${niv.ancho ? 1 : 0} lote=${SOL}${REAL_ON ? ` real=${l.real ? 1 : 0}` : ""} corte=${corte ? 1 : 0} ventas=${vcOk ? 1 : 0} mayor=${ten.top1 ?? "-"} m10=${m10 ? 1 : 0} dn=${dn ? 1 : 0}(${(100 * rsL / 85).toFixed(1)}/${vc10.toFixed(2)})${lv === PCT ? nomTxt : ""} entra_pct=${l.pct.toFixed(1)} p=${l.pE.toFixed(4)} ${sen}${cola}`); }
  async function cortada(pda, t, lv, mint, r, base) { const ESTR = op.ESTR, M = op.ESTRM; KC.rel++; const t1 = Date.now();
    const r2 = await op.lector.lee(mint, { tMig: Date.now() / 1000 + 2, seg: null, tope: false, firma: null, creador: t.creador || null, conFilas: true, limpia: true, pda, creacionBt: r.creacionBt }); gasta((r2 && r2.creditos) || 0); KC.relCr += (r2 && r2.creditos) || 0; try { op.guarda && op.guarda(mint, lv + "L", r2, { pda }); } catch (e) {}
    const cola = ` tx1=${r.n} tx=${r2 ? r2.n ?? 0 : 0}${r2 && r2.cortada ? " cortada=1" : ""} ms=${Date.now() - t1} creditos=${r2 ? r2.creditos ?? 0 : 0}`;
    if (!r2 || r2.estado !== "ok" || r2.cortada || !r2.filas || !r2.filas.length) { log(`${base} relee=limpia no=sigue_cortada estado=${r2 ? r2.estado : "-"}${cola}`); return; }
    KC.relOk++; const filas = M.ordena(r2.filas.filter(x => x.slot != null && x.rs != null)); if (filas.length < 5) { log(`${base} relee=limpia no=pocas_filas${cola}`); return; }
    const ahora = Date.now() / 1000, ult = filas[filas.length - 1], quien = t.creador || filas[0].w, ten = tenencias(filas, quien), cre = r.creacionBt || filas[0].bt;
    const x = M.rasgos(filas, { creador: quien, creacionBt: cre, migBt: ult.bt, migSlot: ult.slot + 1, top1: ten.top1, top5: ten.top5, nac: ten.nac, segNac: ult.bt - cre });
    const r4 = norma4Mira(ESTR.E, mint, ahora, M.rellenos(filas)), quita = M.normas(x, r4.n4), pasa = quita.length === 0;
    const W = M.compradores(filas), nt = ESTR.nota(W), puesto = pasa && nt ? ESTR.puesto(nt.nota) : null, creador = (+ten.nac || 0) >= 1.991;
    const niv = pasa ? ESTR.niveles({ creador, historia: false, puesto }) : { fino: false, medio: false, ancho: false }, mejor = niv.fino ? "fino" : niv.medio ? "medio" : niv.ancho ? "ancho" : null;
    let em = { c: 0, v: 0 }; try { em = M.empuje(filas, ult.bt, VC_S); } catch (e) {} const vcx = em.c > 0 ? em.v / em.c : (em.v > 0 ? 99 : 0), vcOk = !(VC_MAX > 0) || vcx < VC_MAX;
    let b60 = null; try { b60 = +M.empuje(filas, ult.bt, 60).c.toFixed(2); } catch (e) {}
    const sen = `creador=${ten.nac}${creador ? "*" : ""} puesto=${puesto != null ? Math.round(puesto * 100) : "-"} top1=${ten.top1 ?? "-"} seg=${ult.bt - cre} n4=${r4.k}/${r4.fr.toFixed(2)} ventas=${vcx.toFixed(2)} b60=${b60 ?? "-"}`;
    let no = null; if (!pasa) no = "normas_" + quita.join("+"); else if (!niv[REAL_ON ? REALN : "medio"]) no = mejor ? "nivel_" + mejor : "sin_senal"; else if (!vcOk) no = "ventas"; else if (t.completa || t.rs < 1) no = "tarde"; else if (t.rs < RS(lv) * 0.9) no = "cayo"; else if (t.pos.cort) no = "ya";
    if (no) { log(`${base} relee=limpia no=${no} pasa=${pasa ? 1 : 0} ${sen} nivel=${mejor || "-"}${cola}`); return; }
    KC.pasan++; const rsE = t.rs, c = compraCurva(rsE, SOL); const l = t.pos.cort = { lv, cort: true, tE: Date.now(), rsE, pE: precioCurva(rsE), u: c.u, x: c.x, nivel: "cortada", niveles: {}, pct: 100 * rsE / 85, pre: traza(filas, ult.bt), pts: [] }; KC.abiertas++;
    l.reloj = setTimeout(() => { if (!l.hecho && !t.completa) cierraCurva(pda, t, l, "tiempo"); }, MAX_MIN * 60e3); sigue(pda, t); if (t.completa) migro(pda, t, l);
    log(`${base} abre nivel=cortada (solo papel) habria=${mejor} lote=${SOL} entra_pct=${l.pct.toFixed(1)} p=${l.pE.toFixed(4)} ${sen}${cola}`);
    if (NV_ON) { if (t.repe) NV.repes++; else for (const k of ["org", "orgS"]) abreNv(pda, t, lv, k, filas, ult, base, `relee=limpia habria=${mejor} top5=${ten.top5} nombre=${t.nom && t.nom.sym ? t.nom.sym.replace(/\s+/g, "_") : "-"} ${sen}${cola}`); } }   // [24-dic] cuentas nuevas en papel
  function acabaCort(t, l, o) { KC.abiertas = Math.max(0, KC.abiertas - 1);
    if (o.pnl == null) { KC.sinValorar++; log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} nivel=cortada SIN_VALORAR (${o.nota || "sin precio"})`); return; }
    KC.n++; KC.pnl += o.pnl; if (o.pnl > 0) KC.gan++; if (o.mig) KC.mig++; KC.ultimas.unshift({ t: Date.now(), mint: t.mint, por: o.por, pct: +l.pct.toFixed(1), pnl: +o.pnl.toFixed(4), mig: !!o.mig }); if (KC.ultimas.length > 300) KC.ultimas.length = 300;
    log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=cortada entra_pct=${l.pct.toFixed(1)} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL acum_cortada=${KC.pnl.toFixed(3)} n=${KC.n} migran=${KC.mig}`); }
  function acabaEfe(t, l, o) { KF.abiertas = Math.max(0, KF.abiertas - 1);
    if (o.pnl == null) { KF.sinValorar++; log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} nivel=efe SIN_VALORAR (${o.nota || "sin precio"})`); return; }
    KF.n++; KF.pnl += o.pnl; if (o.pnl > 0) KF.gan++; if (o.mig) KF.mig++; if (l.tam) { KF.nTam++; KF.pnlTam += o.pnl; } else { KF.nNue++; KF.pnlNue += o.pnl; if (o.pnl > 0) KF.ganNue = (KF.ganNue || 0) + 1; }
    KF.ultimas.unshift({ t: Date.now(), mint: t.mint, por: o.por, pct: +l.pct.toFixed(1), pnl: +o.pnl.toFixed(4), mig: !!o.mig, tam: !!l.tam }); if (KF.ultimas.length > 300) KF.ultimas.length = 300;
    log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=efe tambien=${l.tam ? 1 : 0} entra_pct=${l.pct.toFixed(1)} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL acum_efe=${KF.pnl.toFixed(3)} n=${KF.n} migran=${KF.mig} acum_nuevas=${KF.pnlNue.toFixed(3)} n_nuevas=${KF.nNue}`); }
  function acabaFab(t, l, o) { F.abiertas = Math.max(0, F.abiertas - 1);
    if (o.pnl == null) { F.sinValorar++; log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} nivel=fabrica SIN_VALORAR (${o.nota || "sin precio"})`); return; }
    F.n++; F.pnl += o.pnl; if (o.pnl > 0) F.gan++; if (o.mig) F.mig++; F.ultimas.unshift({ t: Date.now(), mint: t.mint, por: o.por, pct: +l.pct.toFixed(1), pnl: +o.pnl.toFixed(4), mig: !!o.mig }); if (F.ultimas.length > 300) F.ultimas.length = 300;
    log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=fabrica entra_pct=${l.pct.toFixed(1)} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL acum_fabrica=${F.pnl.toFixed(3)} n=${F.n} migran=${F.mig}`); }
  function acabaN5(t, l, o) { G5.abiertas = Math.max(0, G5.abiertas - 1);
    if (o.pnl == null) { G5.sinValorar++; log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} nivel=cinco SIN_VALORAR (${o.nota || "sin precio"})`); return; }
    G5.n++; G5.pnl += o.pnl; if (o.pnl > 0) G5.gan++; if (o.mig) G5.mig++; if (l.tam) { G5.nTam++; G5.pnlTam += o.pnl; } else { G5.nNue++; G5.pnlNue += o.pnl; }
    G5.ultimas.unshift({ t: Date.now(), mint: t.mint, por: o.por, pct: +l.pct.toFixed(1), pnl: +o.pnl.toFixed(4), mig: !!o.mig, tam: !!l.tam }); if (G5.ultimas.length > 300) G5.ultimas.length = 300;
    log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=cinco tambien=${l.tam ? 1 : 0} entra_pct=${l.pct.toFixed(1)} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL acum_cinco=${G5.pnl.toFixed(3)} n=${G5.n} migran=${G5.mig} acum_nuevas=${G5.pnlNue.toFixed(3)} n_nuevas=${G5.nNue}`); }
  function acaba(pda, t, l, o) { if (!l || l.hecho) return; l.hecho = true; l.res = { por: o.por, pnl: o.pnl ?? null, mig: !!o.mig, t: Date.now() }; clearTimeout(l.reloj); clearTimeout(l.relojMig); suelta(t); if (!(l.n5 && l.tam) && !l.cort && !(l.ef && l.tam) && l.nv !== "org") dibuja(t, l, o);   // el dibujo de una «cinco» que también compra la cuenta de hoy ya lo deja esa
    if (l.real) { realVende(t, l, !!o.mig); RPOS.delete(t.mint); RP.set(t.mint, { pnl: o.pnl, por: o.por, nivel: l.nivel }); if (RP.size > 500) RP.delete(RP.keys().next().value); } if (l.nv) return acabaNv(t, l, o); if (l.fab) return acabaFab(t, l, o); if (l.cort) return acabaCort(t, l, o); if (l.ef) return acabaEfe(t, l, o); if (l.n5) return acabaN5(t, l, o); const Z = de(l.lv); Z.abiertas = Math.max(0, Z.abiertas - 1);
    if (o.pnl == null) { Z.sinValorar++; log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} nivel=${l.nivel} SIN_VALORAR (${o.nota || "sin precio"})`); apunta(Z, { t: Date.now(), mint: t.mint, nivel: l.nivel, por: o.por, pnl: null }); return; }
    const mit = o.mit != null ? o.mit : o.pnl;
    if (EFE && l.lv === PCT && l.esF != null) { const q = l.esF ? KF.senF : KF.senNo; q.n++; q.pnl += o.pnl; if (o.pnl > 0) q.gan++; }   // [20-dic] lo que ya compra la cuenta de hoy, partido por F / no F
    for (const k of ["fino", "medio", "ancho"]) if (l.niveles[k]) { const N = Z.niveles[k]; N.n++; N.pnl += o.pnl; N.mit = (N.mit || 0) + mit; if (o.pnl > 0) N.gan++; if (o.mig) N.mig++; }
    if (l.lv === PCT && l.niveles[REAL_ON ? REALN : "medio"]) { if (l.corte) { GC.n++; GC.pnl += o.pnl; if (o.pnl > 0) GC.gan++; if (o.mig) GC.mig++; } else { GC.fuera++; GC.pnlFuera += o.pnl; } }   // [15-dic noche] la cuenta «con corte» del nivel que compra de verdad
    if (l.lv === PCT && l.niveles[REAL_ON ? REALN : "medio"] && l.vcOk != null) { if ((!CORTE || l.corte) && l.vcOk) { GQ.n++; GQ.pnl += o.pnl; if (o.pnl > 0) GQ.gan++; if (o.mig) GQ.mig++; } else if (!l.vcOk) { GQ.fuera++; GQ.pnlFuera += o.pnl; if (o.pnl > 0) GQ.ganFuera++; } }   // [16-dic] lo que compra de verdad (corte + ventas) y lo que deja fuera la regla de las ventas
    if (l.lv === PCT && l.niveles[REAL_ON ? REALN : "medio"] && (!CORTE || l.corte) && l.vcOk && !l.veto && l.m10 != null) { const N = l.m10 ? GM.si : GM.no; N.n++; N.pnl += o.pnl; if (o.pnl > 0) N.gan++; }   // [16-dic noche] lo que compra de verdad, partido por mayor tenedor >= 10 %
    if (l.lv === PCT && l.niveles[REAL_ON ? REALN : "medio"] && (!CORTE || l.corte) && l.vcOk !== false && !l.veto && l.mOk !== false && l.dn != null) { const N = l.dn ? GD.quita : GD.queda; N.n++; N.pnl += o.pnl; if (o.pnl > 0) N.gan++; }   // [18-dic] las dos normas nuevas, sobre lo que compra de verdad
    if (l.lv === PCT && l.tE >= REF) { const su = (N) => { N.n++; N.pnl += o.pnl; if (o.pnl > 0) N.gan++; if (o.mig) N.mig++; }; for (const k of ["fino", "medio", "ancho"]) if (l.niveles[k]) su(GR.niveles[k]); if (l.niveles[REAL_ON ? REALN : "medio"]) { const esReal = (!CORTE || l.corte) && l.vcOk !== false && !l.veto && l.mOk !== false; su(esReal ? GR.real : GR.fuera); if (esReal) { GR.sr = GR.sr || []; GR.sr.push(+o.pnl.toFixed(3)); if (GR.sr.length > 4000) GR.sr.shift(); } } }   // [16-dic] la cuenta nueva: «real» = lo que la cartera compra (nivel + corte + ventas), en papel
    if (VETO && l.lv === PCT) { const n = t.nom;   // [16-dic] una hundida veta su nombre y su imagen; y lo que el veto dejó fuera lleva su cuenta
      if (o.pnl <= -VETO_PCT / 100 && n && (n.nom || n.sym || n.img)) { GV.hundidas++; GV.lista.push({ ts: Date.now(), nom: n.nom, sym: limpia(n.sym), img: n.img, mint: t.mint }); if (GV.lista.length > 400) GV.lista.shift(); log(`[SOLVETO] mint=${t.mint} nombre=${n.sym || "-"} hundida papel=${o.pnl.toFixed(4)} vetado=${VETO_H}h en_lista=${GV.lista.length}`); }
      if (l.veto && l.niveles[REAL_ON ? REALN : "medio"]) { GV.n++; GV.pnl += o.pnl; if (o.pnl > 0) GV.gan++; } }
    apunta(Z, { t: Date.now(), mint: t.mint, nivel: l.nivel, por: o.por, pct: +l.pct.toFixed(1), pe: +l.pE.toFixed(4), px: o.px != null ? +o.px.toFixed(4) : null, pnl: +o.pnl.toFixed(4), mit: +mit.toFixed(4), mig: !!o.mig, kol: l.kol,
      sym: t.nom && t.nom.sym ? t.nom.sym : null, real: !!l.real, corte: l.corte == null ? null : !!l.corte, vc: l.vcOk == null ? null : !!l.vcOk, tE: l.tE, sp: [...menos(l.pre || [], 24), ...menos(l.pts || [], 36)] });   // [16-dic] para la página: nombre, si fue de verdad y el trazo de la curva (antes y dentro), ya resumido
    log(`[SOLANTES] mint=${t.mint} en=${l.lv} cierra motivo=${o.por} migra=${o.mig ? 1 : 0} nivel=${l.nivel}${t.nom && t.nom.sym ? ` nombre=${t.nom.sym.replace(/\s+/g, "_")}` : ""}${l.veto ? " veto=1" : ""} fino=${l.niveles.fino ? 1 : 0} medio=${l.niveles.medio ? 1 : 0} ancho=${l.niveles.ancho ? 1 : 0} entra_pct=${l.pct.toFixed(1)} dentro=${Math.round((Date.now() - l.tE) / 1000)}s pe=${l.pE.toFixed(4)} px=${o.px != null ? o.px.toFixed(4) : "-"} lote=${SOL} papel=${o.pnl.toFixed(4)}SOL mitad=${mit.toFixed(4)}SOL kol=${l.kol} acum_fino=${Z.niveles.fino.pnl.toFixed(3)} acum_medio=${Z.niveles.medio.pnl.toFixed(3)} acum_ancho=${Z.niveles.ancho.pnl.toFixed(3)}`); }
  function cierraCurva(pda, t, l, por) { if (!l || l.hecho) return; realVende(t, l, false); const neto = vendeCurva(Math.max(0, t.rs), l.u, l.x); acaba(pda, t, l, { por, mig: false, px: precioCurva(t.rs), pnl: neto - SOL - 2 * TX_SOL }); }
  function migro(pda, t, l) { if (!l || l.hecho || l.tMig) return; l.tMig = Date.now(); clearTimeout(l.reloj);
    const TV = l.fab ? T_FAB : (l.tv || T_VENTA); if (l.real && !l.fab) l.relojReal = setTimeout(() => realVende(t, l, true), TV * 1000);   // la de verdad, a su hora en la piscina
    const valora = (intento) => { if (l.hecho) return; let v = null, c = null, v1 = null, v2 = null; try { c = op.camara(t.mint); v = c ? op.valoraPiscina(c, TV, l.u) : null; if (v && v.listo && !l.fab) { v1 = op.valoraPiscina(c, 2, l.u / 2); v2 = op.valoraPiscina(c, T_VENTA, l.u / 2); } } catch (e) { v = null; }
      if (v && v.listo) return acaba(pda, t, l, { por: "migra", mig: true, px: v.px, pnl: v.neto - SOL - 2 * TX_SOL, mit: v1 && v1.listo && v2 && v2.listo ? v1.neto + v2.neto - SOL - 3 * TX_SOL : null });   // mitad: media venta 2 s después de migrar y la otra media a su hora
      if (intento < 6) { l.relojMig = setTimeout(() => valora(intento + 1), 10000); return; }
      acaba(pda, t, l, { por: "migra", mig: true, pnl: null, nota: c ? "la cámara no llegó a la hora de vender" : "el server no grabó su piscina" }); };
    l.relojMig = setTimeout(() => valora(0), (TV + 3) * 1000); }

  function aviso(pda, d) { const c = curva(Buffer.from(Array.isArray(d) ? d[0] : (d || ""), "base64")); if (!c) return; A.avisos++;
    if (Math.abs((c.vs - c.rs) - 30) > 0.5 && !c.completa) return;   // no es una curva normal
    let t = C.get(pda); const ahora = Date.now();
    if (!t) { if (c.completa && c.rs < 1) return; t = { visto: ahora, max: 0, rs: c.rs, completa: 0, creador: c.creador, primera: c.rs, dec: {}, pos: {} }; C.set(pda, t); }
    t.rs = c.rs; if (c.rs > t.max) t.max = c.rs; t.ult = ahora;
    if (t.dv) { const q = +(100 * c.rs / 85).toFixed(1), h = t.h || (t.h = []), u = h[h.length - 1]; if (!u || u[1] !== q) { h.push([ahora, q]); if (h.length > 1200) h.shift(); } }   /* [29-dic] el recorrido desde que cruzó, para la mesa */
    for (const l of Object.values(t.pos)) if (l && !l.hecho && l.pts && l.pts.length < 2000) { const q = +(100 * c.rs / 85).toFixed(1), u = l.pts[l.pts.length - 1]; if (!u || u[1] !== q) l.pts.push([+((ahora - l.tE) / 1000).toFixed(1), q]); }
    if (c.completa && !t.completa) { t.completa = 1; for (const l of Object.values(t.pos)) migro(pda, t, l); return; }
    if (t.completa) return;
    for (const l of Object.values(t.pos)) if (l && !l.hecho && !l.sinStop && precioCurva(c.rs) <= (1 - STOP / 100) * l.pE) cierraCurva(pda, t, l, "stop");
    for (const lv of ORD) if (!t.dec[lv] && c.rs >= RS(lv) && c.rs <= techo(lv) && (lv === ORD[ORD.length - 1] || t.max <= techo(lv))) { decide(pda, t, lv).catch(e => log(`⚠️ antes (decisión) ${pda}: ${e && e.message}`)); break; } }   // (un punto de abajo solo vale subiendo: si la curva ya estuvo más arriba, no)

  const B0 = Math.max(1, Math.floor(RS(ORD[0]) * 1e9 / 4294967296)), BANDAS = []; for (let b = B0; b <= 0x13; b++) BANDAS.push(b);   // el 5.º byte del SOL real de la curva: de su punto más bajo al 100 %
  function arranca() { if (parado) return; subs = {};
    try { ws = new WebSocket(op.wsUrl); } catch (e) { setTimeout(arranca, espera); return; }
    ws.on("open", () => { espera = 2000;
      BANDAS.forEach((byte, k) => manda({ jsonrpc: "2.0", id: 100 + k, method: "programSubscribe", params: [PUMP, { encoding: "base64", commitment: "confirmed", filters: [{ memcmp: { offset: 0, bytes: b58(MARCA) } }, { memcmp: { offset: 36, bytes: b58(Buffer.from([byte])) } }] }] }));
      manda({ jsonrpc: "2.0", id: 199, method: "programSubscribe", params: [PUMP, { encoding: "base64", commitment: "confirmed", filters: [{ memcmp: { offset: 0, bytes: b58(MARCA) } }, { memcmp: { offset: 48, bytes: b58(Buffer.from([1])) } }] }] });
      for (const [pda, t] of C) if (vivas(t) && !t.completa) { t.sub = null; t.siguiendo = false; sigue(pda, t); } });
    ws.on("message", (m) => { A.bytes += m.length; ultimoDato = Date.now(); let j; try { j = JSON.parse(m); } catch { return; }
      if (j.id >= 100 && j.id <= 199) { if (j.error) log(`⚠️ antes: Helius rechaza una suscripción (${JSON.stringify(j.error).slice(0, 160)})`); else subs[j.result] = "prog"; return; }
      if (j.id && porId.has(j.id)) { const pda = porId.get(j.id); porId.delete(j.id); const t = C.get(pda); if (!j.error && t) { t.sub = j.result; subs[j.result] = pda; if (!vivas(t)) suelta(t); } return; }
      try { if (j.method === "programNotification") aviso(j.params.result.value.pubkey, j.params.result.value.account && j.params.result.value.account.data);
        else if (j.method === "accountNotification") { const pda = subs[j.params.subscription]; if (pda && pda !== "prog") aviso(pda, j.params.result.value && j.params.result.value.data); } } catch (e) { log(`⚠️ antes (aviso): ${e && e.message}`); } });
    const fuera = () => { if (parado) return; try { ws.removeAllListeners(); ws.terminate(); } catch {} ws = null; setTimeout(arranca, espera); espera = Math.min(60000, espera * 2); };
    ws.on("close", fuera); ws.on("error", () => {}); }
  const rel = setInterval(() => { if (parado) return; try { if (ws && ws.readyState === 1) ws.ping(); } catch {}
    if (Date.now() - ultimoDato > 100e3 && ws) { ultimoDato = Date.now(); try { ws.terminate(); } catch {} }
    const viejo = Date.now() - 6 * 3600e3; for (const [pda, t] of C) if ((t.ult || t.visto) < viejo && !vivas(t)) C.delete(pda); }, 30000);
  if (rel.unref) rel.unref();
  function resumenDe(lv) { const Z = de(lv), h = Math.max(0.05, (Date.now() - (Z.desde || Date.now())) / 3600e3);
    return { pct: lv, sol: SOL, stop: STOP, maxMin: MAX_MIN, horas: +h.toFixed(2), cruzan: Z.cruzan, leidas: Z.leidas, sinCurva: Z.sinCurva, cortadas: Z.cortadas, pasan: Z.pasan, sinSenal: Z.sinSenal, tarde: Z.tarde, abiertas: Z.abiertas, sinValorar: Z.sinValorar, niveles: Z.niveles, cortesPorTope: Z.topeDia, ultimas: Z.ultimas.slice(0, 100) }; }
  function resumen() { const r = resumenDe(PCT), ws25 = Math.round(A.bytes / 1e6 * 25);
    return { ...r, creditos: A.creditos + ws25, creditosDia: Math.round((A.creditos + ws25) / r.horas * 24), creditosHoy: A.creditosHoy, topeDia: TOPE_DIA, curvas: C.size, fab: FAB ? { desde: F.desde, n: F.n, gan: F.gan, pnl: F.pnl, mig: F.mig, abiertas: F.abiertas, sinValorar: F.sinValorar, vistas: F.vistas, tVenta: T_FAB } : null,
      efe: { on: EFE, desde: KF.desde, nota: F_NOTA, k: F_K, fr: F_FR, n: KF.n, gan: KF.gan, pnl: KF.pnl, mig: KF.mig, abiertas: KF.abiertas, sinValorar: KF.sinValorar, vistas: KF.vistas, nTam: KF.nTam, pnlTam: KF.pnlTam, nNue: KF.nNue, pnlNue: KF.pnlNue, ganNue: KF.ganNue || 0, senF: KF.senF, senNo: KF.senNo },
      cort: { on: LIMPIA, desde: KC.desde, n: KC.n, gan: KC.gan, pnl: KC.pnl, mig: KC.mig, abiertas: KC.abiertas, sinValorar: KC.sinValorar, rel: KC.rel, relOk: KC.relOk, relCr: KC.relCr, pasan: KC.pasan },
      ref: GR, dn: { ...GD, pct: num("ANTES_DN_PCT", 72), vc: DN_VC }, m10: GM,
      ventas: { on: VC_MAX > 0, max: VC_MAX, seg: VC_S, corte: CORTE, nivel: REAL_ON ? REALN : "medio", ...GQ },
      veto: { on: VETO, horas: VETO_H, pct: VETO_PCT, desde: GV.desde, n: GV.n, gan: GV.gan, pnl: GV.pnl, hundidas: GV.hundidas, enLista: GV.lista.length },
      corte: { on: CORTE, seg: CORTE_SEG, top1: CORTE_TOP1, sinKol: CORTE_KOL, nivel: REAL_ON ? REALN : "medio", ...GC },
      nv: NV_ON ? { desde: NV.desde, top5: NV_TOP5, tv: NV_TV, repes: NV.repes, rep: { ...NV.rep, ultimas: (NV.rep.ultimas || []).slice(0, 60) }, org: { ...NV.org, ultimas: undefined }, orgS: { ...NV.orgS, ultimas: undefined }, limpia: LIMPIA } : null,
      cinco: N5_ON ? { desde: G5.desde, normas: [...N5], n: G5.n, gan: G5.gan, pnl: G5.pnl, mig: G5.mig, abiertas: G5.abiertas, sinValorar: G5.sinValorar, vistas: G5.vistas, nTam: G5.nTam, pnlTam: G5.pnlTam, nNue: G5.nNue, pnlNue: G5.pnlNue, tVenta: T_VENTA } : null, otras: ORD.filter(lv => lv !== PCT).map(resumenDe) }; }
  const N = (a) => `${a.n} (${a.gan} gan., ${a.mig} migran) ${a.pnl >= 0 ? "+" : ""}${a.pnl.toFixed(3)} SOL [mitad al migrar ${(a.mit || 0) >= 0 ? "+" : ""}${(a.mit || 0).toFixed(3)}]`;
  const txtDe = (r) => `AL ${r.pct} %: lleva ${r.horas} h · cruzan ${r.cruzan} · leídas ${r.leidas} (sin curva ${r.sinCurva}, cortadas ${r.cortadas}) · pasan las normas ${r.pasan} (sin señal ${r.sinSenal}) · tarde ${r.tarde} · abiertas ${r.abiertas} · sin valorar ${r.sinValorar} · FINO ${N(r.niveles.fino)} · MEDIO ${N(r.niveles.medio)} · ANCHO ${N(r.niveles.ancho)}`;
  function txt() { const r = resumen(), q = GR.real, f = GR.fuera, m = GR.niveles.medio; return `en papel, ${SOL} SOL en la curva · ${!CORTE && GR.sinCorteDesde ? "SIN CORTE, " : ""}DESDE ${new Date(!CORTE && GR.sinCorteDesde ? GR.sinCorteDesde : REF).toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}: lo que compra de verdad ${q.n} (${q.gan} gan., ${q.mig} migran) ${q.pnl >= 0 ? "+" : ""}${q.pnl.toFixed(3)} SOL · fuera ${f.n} ${f.pnl >= 0 ? "+" : ""}${f.pnl.toFixed(3)} · medio entero ${m.n} ${m.pnl >= 0 ? "+" : ""}${m.pnl.toFixed(3)} ‖ ${txtDe(r)}${r.otras.map(o => " ‖ " + txtDe(o)).join("")} ${r.fab ? ` ‖ FÁBRICA: ${r.fab.n} (${r.fab.gan} gan., ${r.fab.mig} migran) ${r.fab.pnl >= 0 ? "+" : ""}${r.fab.pnl.toFixed(3)} SOL, abiertas ${r.fab.abiertas}` : ""}${r.ventas && r.ventas.on ? ` ‖ LO QUE COMPRA DE VERDAD (${r.ventas.nivel}${r.ventas.corte ? ", con corte" : ""} y ventas/compras de los últimos ${r.ventas.seg} s < ${r.ventas.max}): ${r.ventas.n} (${r.ventas.gan} gan., ${r.ventas.mig} migran) ${r.ventas.pnl >= 0 ? "+" : ""}${r.ventas.pnl.toFixed(3)} SOL · fuera por ventas ${r.ventas.fuera} (${r.ventas.ganFuera} gan.) ${r.ventas.pnlFuera >= 0 ? "+" : ""}${r.ventas.pnlFuera.toFixed(3)}` : ""}${r.veto && r.veto.on ? ` ‖ VETO POR NOMBRE (${r.veto.horas} h tras hundirse ≥ ${r.veto.pct} %): ${r.veto.hundidas} hundidas apuntadas, ${r.veto.enLista} nombres vetados ahora · dejó fuera ${r.veto.n} (${r.veto.gan} gan.) ${r.veto.pnl >= 0 ? "+" : ""}${r.veto.pnl.toFixed(3)} SOL` : ""}${r.corte ? ` ‖ CON CORTE (${r.corte.nivel}; curva ≥ ${r.corte.seg} s, mayor < ${r.corte.top1} %${r.corte.sinKol ? ", sin KOL" : ""}${r.corte.on ? "; es lo que compra de verdad" : "; apagado"}): ${r.corte.n} (${r.corte.gan} gan., ${r.corte.mig} migran) ${r.corte.pnl >= 0 ? "+" : ""}${r.corte.pnl.toFixed(3)} SOL · fuera del corte ${r.corte.fuera} ${r.corte.pnlFuera >= 0 ? "+" : ""}${r.corte.pnlFuera.toFixed(3)}` : ""}${r.cinco ? ` ‖ CINCO NORMAS (${r.cinco.normas.join(", ")}): ${r.cinco.n} (${r.cinco.gan} gan., ${r.cinco.mig} migran) ${r.cinco.pnl >= 0 ? "+" : ""}${r.cinco.pnl.toFixed(3)} SOL · de ellas nuevas ${r.cinco.nNue} ${r.cinco.pnlNue >= 0 ? "+" : ""}${r.cinco.pnlNue.toFixed(3)}, abiertas ${r.cinco.abiertas}` : ""} ‖ CURVAS CORTADAS (releídas limpias ${KC.rel}, valen ${KC.relOk}, comprarían ${KC.pasan}, ${KC.relCr} créditos; solo papel): ${KC.n} (${KC.gan} gan., ${KC.mig} migran) ${KC.pnl >= 0 ? "+" : ""}${KC.pnl.toFixed(3)} SOL, abiertas ${KC.abiertas} ‖ NORMA F (nota fuera de ${F_NOTA[0]}–${F_NOTA[1]}, ≥ ${F_K} de relleno y < ${(100 * F_FR).toFixed(1)} % de los compradores; solo papel): ${KF.n} (${KF.gan} gan., ${KF.mig} migran) ${KF.pnl >= 0 ? "+" : ""}${KF.pnl.toFixed(3)} SOL · de ellas nuevas ${KF.nNue} ${KF.pnlNue >= 0 ? "+" : ""}${KF.pnlNue.toFixed(3)}, abiertas ${KF.abiertas} · lo que ya compra hoy: F ${KF.senF.n} (${KF.senF.gan} gan.) ${KF.senF.pnl >= 0 ? "+" : ""}${KF.senF.pnl.toFixed(3)} / no F ${KF.senNo.n} (${KF.senNo.gan} gan.) ${KF.senNo.pnl >= 0 ? "+" : ""}${KF.senNo.pnl.toFixed(3)} ‖ DOS NORMAS NUEVAS (ya por debajo del ${num("ANTES_DN_PCT", 72)} % al leerla, o ventas de 10 s ≥ ${DN_VC}; solo papel): queda ${GD.queda.n} (${GD.queda.gan} gan.) ${GD.queda.pnl >= 0 ? "+" : ""}${GD.queda.pnl.toFixed(3)} · quitarían ${GD.quita.n} (${GD.quita.gan} gan.) ${GD.quita.pnl >= 0 ? "+" : ""}${GD.quita.pnl.toFixed(3)} ‖ MAYOR TENEDOR (de lo que pasa corte y ventas${TOP1_MIN > 0 ? `; de verdad solo >= ${TOP1_MIN} %` : "; solo papel"}): >=10 % ${GM.si.n} (${GM.si.gan} gan.) ${GM.si.pnl >= 0 ? "+" : ""}${GM.si.pnl.toFixed(3)} · <10 % ${GM.no.n} (${GM.no.gan} gan.) ${GM.no.pnl >= 0 ? "+" : ""}${GM.no.pnl.toFixed(3)} · ≈ ${r.creditosDia} créditos/día (hoy en lecturas ${r.creditosHoy} de ${TOPE_DIA}${r.cortesPorTope ? `, ${r.cortesPorTope} sin leer por el tope` : ""})`; }
  function dato75(pda) { const t = C.get(pda); if (!t || !t.d75) return null; return { ...t.d75, tuvo: Object.keys(t.pos || {}) }; }
  function vivo() { const ahora = Date.now(), o = [];
    for (const [pda, t] of C) { if (!t.dv) continue; const ab = vivas(t); if (!ab && ahora - t.dv.t > 3600e3) continue;
      const pos = Object.entries(t.pos || {}).map(([k, l]) => { let va = null; if (l && !l.hecho && !t.completa) { try { va = +(vendeCurva(Math.max(0, t.rs), l.u, l.x) - SOL - 2 * TX_SOL).toFixed(4); } catch (e) {} }
        return { k, nivel: l.nivel, pct: +l.pct.toFixed(1), tE: l.tE, real: !!l.real, hecho: !!l.hecho, va, res: l.res || null }; });
      o.push({ pda, mint: t.mint || null, sym: t.nom && t.nom.sym ? t.nom.sym : null, pct: +(100 * t.rs / 85).toFixed(1), max: +(100 * t.max / 85).toFixed(1), completa: !!t.completa, ult: t.ult || null, d: t.dv, pos }); }
    o.sort((a, b) => b.d.t - a.d.t); return o.slice(0, 200); }
  function curvaVivo(pda) { const t = C.get(pda); if (!t || !t.dv) return null; return { pda, mint: t.mint || null, t: t.dv.t, pre: t.pre || [], preT: t.preT || null, h: t.h || [], completa: !!t.completa, pos: Object.entries(t.pos || {}).map(([k, l]) => ({ k, nivel: l.nivel, tE: l.tE, pct: +l.pct.toFixed(1), res: l.res || null })) }; }
  function cierra() { parado = true; clearInterval(rel); try { ws && ws.terminate(); } catch {} for (const t of C.values()) for (const l of Object.values(t.pos || {})) { clearTimeout(l.reloj); clearTimeout(l.relojMig); } }
  arranca();
  return { resumen, txt, txtNv, dato75, vivo, curvaVivo, cierra, papelReal, realNivel: REAL_ON ? REALN : null, _aviso: aviso, _C: C, _A: A };
}
