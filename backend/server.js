// ═══════════════════════════════════════════════════════════════════════════════════════════
//  EL SERVER DE SOLANA, LISTO PARA REAL · fase 3 · 5-oct-2026
//  [7-dic] + LA ESTRATEGIA «FINO · MEDIO · ANCHO», EN PAPEL (estrategia.js; bloque ESTR antes de guardaP; Tony: «lo tienes que programar tú»): pasa las 16 normas
//    y tiene alguna señal (creador ≥ 2 %, historia caliente, buena cartera); vende todo a los 296 s. Lee la curva de bonos al migrar (curva_migra.js, conFilas).
//    [SOLESTR], [SOLESTRSALUD], /estrategia. Y LA DE ANTES, APAGADA (el motor del 1er lote, el 2º lote, F1, el 3er lote, el cazador y la copia de la cartera
//    de verdad): ESTRATEGIA_VIEJA=1 la vuelve a encender. La grabación, los vetos de ballenas/bundles y el rescate NO cambian; para el rescate cuenta como
//    «operado» el token en que entra la estrategia nueva.
//  [25-oct, 20:30] + EL VETO «MALAS» EN EL 2º LOTE (y en la cartera que lo copia): vela del 1er bloque de la curva ≥ 0,42 → no entra (LOTE2_VELA_MAX; 0 = sin veto). Ver el bloque del 2º lote.
//  [25-oct, 01:15] + EL VETO «PURO BOT» (2º lote y F1): ≤ 6 compradores, 0 ventas y ≥ 80 SOL en el bloque de creación → no entra (VETO_BOT, VETO_BOT_COMP, VETO_BOT_B0). Ver el bloque del 2º lote.
//  [25-oct] + «F1 + ESCALERA» EN PAPEL (bloque F1 antes del 3er lote; Tony: «sí, hazlo»): solo la familia F1 de antes de migrar (vendieron ≤ 103,5 · la mayor cartera > 5,055 % ·
//    el creador compró > 0,095 SOL; de la curva leída al migrar), 0,5 SOL a los 20-45 s + otro al ×1,5 antes de 900 s; cada lote al ×2, −65 % o 3600 s. 3-24: +65,3 (a 4 s) / +53,9 (a 20 s).
//  [24-oct] + EL 2º LOTE «ANCHA + RECOMPRAS», Y DE VERDAD REINVIRTIENDO (Tony, 23:01: «quiero poner la de los 310 SOL pero con el lote reinvirtiendo»):
//    · la regla (NUEVO/fam2/lote_grande_cero.py + regla_recompran.py, 3-23 oct, 9 SOL de verdad): a los 60-75 s, ≥ 60 SOL entrados en el 1er minuto
//      con ≤ 200 swaps (LOTE2_ENTRA / LOTE2_SWAPS, variables), el precio a los 3 s ≥ 0 % (LOTE2_P3_MIN, nuevo), sin 🏭 (fábrica de volumen) y con
//      «recompran» ≤ 0,22 (carteras que compran 2+ veces en la curva / compradores; LOTE2_RECOMPRA_MAX); sale al ×1,5 (LOTE2_OBJ) o a los 270 s.
//      En el 3-23 oct: +310,27 SOL en 552 ops a 9 SOL (sin la 🏭 ni las recompras, +243,62 en 847). El papel sigue con LOTE2_SOL.
//    · la 🏭 y las recompras salen de la curva de bonos leída al migrar (curva_migra.js: Helius getTransactionsForAddress del mint, el mismo decodifica
//      que el rescate; ~50-100 créditos por token) en los que pueden llevar 2º lote (precio a los 3 s ≥ 0 %), a partir de los LOTE2_CURVA_T s (20).
//      Si a los 75 s no se ha podido leer, no entra (LOTE2_SIN_CURVA=1 = entra igual). LOTE2_CURVA=0 = sin curva (sin 🏭 ni recompras).
//    · LA CARTERA DE VERDAD COPIA EL 2º LOTE (REAL_COPIA, de serie «lote2»; «lote1» = como antes, el 1er lote; «lote1,lote2»; «no»): compra al abrir y
//      vende todo al cerrar, con el lote REINVIRTIENDO = la cartera / REAL_LOTE2_DIV (10), tope REAL_LOTE2_MAX (9 SOL) (real.js). Arranca DESARMADA.
//    · y deja de mirar el 1er lote, que perdía en real (sigue en papel).
//  [23-oct] + «HOY + CAZADOR» (Tony: «pon en el server la de hoy + cazador y lánzalo, pon el panel a cero»; «quita las ballenas de siempre de los contadores
//    de la sección de tokens»): plan «hoy + cazador 23-oct» = el 1er lote con UNA sola compra (antes hasta 8; con lo grabado desde el 14-oct: −15,5 SOL
//    tal cual, +2,2 con una) y, al cambiar de plan, las cuentas en papel empiezan de cero · el 2º lote (y el cazador) también en los tokens que el 1er
//    lote no compra por el precio a los 3 s («nosube», «cae»), como «Hoy» en las pruebas · EL CAZADOR (papel, bloque CAZA) · /tokens sin las ballenas.
//  [13-oct] + LAS BALLENAS QUE SE COLABAN, FUERA: desde el 7-oct el nacimiento no traía los segundos hasta migrar en ~30 % de los tokens (justo los que
//    se crean y migran de golpe: Helius aún no tiene sus firmas cuando se le preguntan) y la regla de siempre los necesitaba. Ahora se reintenta, y a los
//    3 s de migrar se veta: la ballena de siempre, sin dato de cuándo se creó, salto ×2 de verdad en los 3 primeros segundos, una cartera con toda la curva
//    o ≤5 tenedores, y los bundles (migra en ≤5 s sin salto). Variables: VETO_BALLENA (1) · VETO_BUNDLE (1) · VETO_SALTO (2) · NAC_REINTENTO_MS (2000).
//    Y NO SE GRABAN (Tony: «si no las voy a operar, que no las grabe», para gastar menos créditos de Helius: eran el ~66 % de los swaps que llegan por el
//    WebSocket): al vetarlas se cierra su cámara y sale una línea corta [SOLVETO] (mint, motivo, nacimiento y los primeros segundos), sin rescate.
//    Se graba entera 1 de cada GRABA_MUESTRA (20), para poder comprobar que el veto sigue acertando. GRABA_VETADAS=1 = grabarlas todas (como antes).
//  [13-oct, 07:30] + NO COMPRA SI YA CAE (Tony: «si desde que migra hasta que lanza la compra ha bajado un X %, que cancele»): a los 3,5 s, si el precio
//    está un NO_COMPRA_SI_CAE % (2) o más por debajo del de migrar, no se compra (se graba igual, para comprobarlo). NO_COMPRA_SI_CAE=no = comprar siempre.
//    [13-oct, 15:40] mira el PRECIO QUE GRABA (wSOL / tokens de la piscina, el del papel y el de la página «Solana desde cero»), no el de verdad: así el corte
//    que se elige en la página es el mismo que aplica el server. En los 2.661 limpios del 3 al 12-oct, EN PAPEL (el limpio de serie, con el plan, lote 0,1):
//    compra 1.021 de 1.768 y pasa de +42,1 a +45,5 SOL (replay_cae.js = la página). (Con el precio y los costes de verdad, el exigente pasaba de −23,5 a +7,6.)
//  [16-oct] + NO COMPRA SI NO SUBE (la criba de «Todas» v42, 📈): a los 3,5 s, si el precio que graba no ha subido al menos un NO_COMPRA_SI_NO_SUBE %
//    sobre el de migrar, no se compra (se graba igual). De serie apagado. En 3-16 oct (la página = el server, de verdad, lote 0,1), con 4 %: +7,5 → +22,0 SOL,
//    mejora 11 de 14 días; en los cierres reales desde el reloj (14-oct 13:38Z → 16-oct 14:37Z), los de −2…+4 % a los 3 s dieron −4,5 SOL en 79 tokens.
//  [18-oct] + EL 2º LOTE A LOS 60 s, EN PAPEL (Tony: «sí»): si el token fue al motor y en su 1er minuto el server ha visto entrar ≥ LOTE2_ENTRA SOL
//    con ≤ LOTE2_SWAPS swaps, un 2º lote de LOTE2_SOL SOL (de serie apagado: 0) que sale al ×LOTE2_OBJ o a los LOTE2_RELOJ s, contado con la piscina
//    de verdad como el banco de «Todas» ([SOLLOTE2], «2º lote» en [SALUD]). En la página (Helius, 4-17 oct): 136 ops, +284 SOL con 9, 11 días de 12.
//    El motor y el 1er lote no cambian; se apunta también lo que habría hecho el 1er lote saliendo con el 2º (verdad1con2=).
//  [18-oct] + MIRA_CARTERA=<dirección> (mira_cartera.js): al arrancar lee sus últimas MIRA_N transacciones por Helius y dice de dónde le llegan los tokens ([CARTERA]).
//  [18-oct] + LA MUESTRA DE CURVAS (curvas.js): 1 de cada 6 tokens que crea pump.fun (PumpPortal subscribeNewToken) y a las 24 h si migraron y hasta dónde
//    se llenó la curva (coins-v2, ath_market_cap): la parte que migra desde cada nivel de llenado, lo que falta para saber si compensa comprar en la curva
//    (CURVAS_MUESTRA=0 apaga; CURVAS_UNO_DE; GET /curvas).
//  [18-oct, noche] + LA SOMBRA REAL (real.js; Tony: «¿cómo sabemos lo que tenemos de latencia?» → «prepáralo todo»): con SOLANA_PRIVATE_KEY y
//    REAL_LOTE_SOL=0.01, cada compra y venta del 1er lote se manda también de verdad con 0,01 SOL (el papel sigue con LOTE_SOL) y se apunta
//    una línea [LATENCIA] por orden: espera en cola, ms hasta que la cadena la acepta, ms hasta confirmada, slots de retraso (slot_dec = el
//    último slot visto del token al decidir), SOL y tokens movidos de verdad (precio de llenado frente al del modelo, con pts= de [SOLREC]).
//    Cola por token (una compra no espera la venta de otro), prepara() al ver la migración, ⏱️ en [SALUD] y el panel. Sin clave no cambia nada.
//  [18-oct, noche] + EL 3er LOTE AL MOMENTUM, EN PAPEL (bloque LOTE3 tras lote2Valora): en [10-120] s, cuando el SOL neto que el server ve entrar en los
//    últimos 10 s llega a un umbral (varios a la vez: LOTE3_UMBRALES 12,16,20, cada uno su cuenta), un lote de LOTE3_SOL (de serie 0) que sale al ×1,5 o a
//    los 270 s ([SOLLOTE3], «3er lote» en [SALUD]). En la página (Helius, carteras normales, ≥ 20 SOL): 334 ops +19,4 SOL con 0,5, 11 días de 14.
//  [19-oct] + LÍNEAS LARGAS EN TROZOS ([PARTE …]: Railway corta a 81.920 caracteres; mete_registro_solana.py las junta) y, una vez, las que ya cortó, desde el
//    registro del disco · APAGADO DE VERDAD (railway.toml: node server.js + 20 s de drainingSeconds; antes cada despliegue perdía las cámaras abiertas)
//    · la sombra real vende al arrancar lo que quedó dentro de antes del reinicio.
//  [12-oct, noche] + EL RESCATE DENTRO DEL SERVER (rescate.js + rescate_trabajo.js): al cerrar cada cámara baja de Helius la curva de bonos,
//    los swaps de la piscina con cartera, la migración exacta y los extras (con presupuesto de créditos por día) → ficheros en el volumen
//    y una línea [SOLFICHA] con los rasgos; y TODO el registro se guarda también en el volumen, un fichero por día (no más huecos).
//    Se baja al PC con baja_del_server.bat. Rutas: /rescate, /rescate/indice, /rescate/f/… · En [SALUD]: 🧾 el rescate y 💳 el gasto de Helius.
//  [12-oct] + LAS CUENTAS DE VERDAD: precio con los 17,585 SOL que la migración deja aparte, comisión de PumpSwap por tramo (1,2-1,25 %),
//    impacto, orden 1 s tarde y 0,000515 SOL por transacción → [SOLVER], verdad= en [SOLREC], «DE VERDAD» en [SALUD] y en el panel.
//  = el server en papel + real.js (las órdenes de verdad: Jupiter y PumpPortal, cola, cuadres, protecciones).
//  Sin SOLANA_PRIVATE_KEY es exactamente el server en papel. Con ella, ARRANCA DESARMADO: se arma desde el panel (PANEL_CLAVE).
//  Variables nuevas: SOLANA_PRIVATE_KEY · PANEL_CLAVE · LOTE_SOL · MAX_ABIERTAS (8) · MAX_EXPUESTO_SOL (1) · PERDIDA_DIA_SOL (0.5)
//    · RESERVA_SOL (0.05) · PRIO_ENTRADA / PRIO_SALIDA (0.0005) / PRIO_PANICO (0.001) · SLIP_ENTRADA (15) · TOL_VENTA (10,20,35,50)
//    · FALLOS_SEGUIDOS (4) · REAL_SIMULADO=1 (prueba sin tocar la cadena)
// ─────────────────────────────────────────────────────────────────────────────────────────
//  EL SERVER DE SOLANA EN PAPEL · fase 2 de "Pons en Solana" · 5-oct-2026
//  = el grabador (PumpPortal avisa, Helius lo hace todo) + EL MOTOR DEL SERVER DE PONS (el mismo del artefacto: motor.js)
//    con ⭐⭐ (v3 a los 300 s al 60 % · roja 25 · 1 venta · 1ª v3 a los 10 min al 60 % · soporte 35 %) y el VETO DE BALLENAS
//    (migra en ≤5 s con los 5 mayores ≥80 %). NO OPERA: lleva las cuentas en papel y en real estimado, igual que el artefacto.
//  Variables nuevas: LOTE_SOL (0.1) · NAC_ESPERA_S (10: sin nacimiento a tiempo, no entra) · ESTRATEGIA (JSON de mandos; de serie ⭐⭐)
//    · VETO_BALLENA (1) · ESTADO_FILE (/data/solana_papel.json)
// ─────────────────────────────────────────────────────────────────────────────────────────
//  (lo de abajo es el grabador de siempre)
//  EL GRABADOR DE SOLANA · fase 1 de "Pons en Solana" · 3-oct-2026
//
//  Qué hace: SOLO GRABA. No compra ni vende nada. Para cada token que migra de pump.fun a PumpSwap:
//   1. PumpPortal (gratis) avisa de la migración: mint + firma de la transacción.
//   2. Con esa firma, Helius (RPC) lee la transacción de la migración: de ahí salen la PISCINA y el
//      precio inicial (reservas de SOL / reservas del token) = el "precio al graduar" de Pons.
//   3. Helius (WebSocket mejorado, transactionSubscribe sobre la piscina) manda cada swap: con los
//      saldos de después se saca el precio y se graba un punto de la curva (segundo:% sobre el inicial).
//   4. En paralelo, el "nacimiento": la API de pump.fun da el símbolo, el creador, cuándo nació y
//      todas las compras de la curva de bonos ANTES de migrar → compradores, tiempo hasta migrar,
//      lo que tienen los 5 mayores, la mayor compra, lo del creador y lo revendido (como el detector
//      de nacimiento de Pons; mismo orden de campos en nac=).
//   5. Al cabo de CAMARA_MIN minutos (o antes si el token muere), escribe UNA línea [SOLREC] con la curva
//      entera: la lee herramientas/mete_registro_solana.py y a partir de ahí todo es igual que en Pons.
//
//  Variables: HELIUS_API_KEY (obligatoria) · PUMPPORTAL_API_KEY (opcional; sin ella también funciona)
//   · CAMARA_MIN (90) · MAX_SUBS_WS (40, suscripciones por conexión de Helius) · WS_MAX (4 conexiones)
//   · PORT (8080) · LATIDO_S (15, un punto aunque no haya swaps) · MUERTO_MIN (10, cierra antes si lleva
//     ese tiempo a −95 % sin swaps) · SOLO_LOG=1 (menos detalle)
// ═══════════════════════════════════════════════════════════════════════════════════════════
import http from "http";
import WebSocket from "ws";

const HELIUS_API_KEY = (process.env.HELIUS_API_KEY || "").trim();
const PUMPPORTAL_API_KEY = (process.env.PUMPPORTAL_API_KEY || "").trim();
const CAMARA_MIN = +(process.env.CAMARA_MIN || 60);
// [6-oct] LA CÁMARA LARGA: si al cumplir los 60 min el token sigue ≥ LARGA_SI % (como EGO), se sigue grabando (y el bot llevándolo) hasta CAMARA_LARGA_MIN
const LARGA_SI = +(process.env.LARGA_SI || 300), CAMARA_LARGA_MIN = +(process.env.CAMARA_LARGA_MIN || 240);
// y si a las 4 h sigue ≥ MUY_LARGA_SI % (como CRAWL, que a las 14 h hizo otro tramo hasta ×180), hasta CAMARA_MUY_LARGA_MIN (24 h)
const MUY_LARGA_SI = +(process.env.MUY_LARGA_SI || 1000), CAMARA_MUY_LARGA_MIN = +(process.env.CAMARA_MUY_LARGA_MIN || 1440);
const GRABA_MAYHEM = process.env.GRABA_MAYHEM === "1";   // de serie, los Mayhem (supply > 1,5e9) no se graban: ahorran créditos y no se operarían
const MAX_SUBS_WS = +(process.env.MAX_SUBS_WS || 40);
const WS_MAX = +(process.env.WS_MAX || 4);
const PORT = +(process.env.PORT || 8080);
const LATIDO_S = +(process.env.LATIDO_S || 15);
const MUERTO_MIN = +(process.env.MUERTO_MIN || 10);
/* [29-dic] PRUEBA: en 1 de cada CARTERAS_CADA tokens (10; 0 = apagado) se escuchan TAMBIÉN las transacciones de su piscina para saber qué cartera hace cada compra y venta, y se mide cuánto pesa (MB) para calcular el gasto de Helius antes de ponerlo en todos. El precio sigue saliendo de las dos cuentas de la piscina, igual que siempre. */
const CARTERAS_CADA = +(process.env.CARTERAS_CADA ?? 10);
const SOLO_LOG = process.env.SOLO_LOG === "1";
const POLL_S = +(process.env.POLL_S || 3);           // [4-oct] cada cuántos segundos se leen los saldos de la piscina (como la cámara de Pons)
const MODO_WS = process.env.MODO_WS !== "0";          // [5-oct] de serie el WebSocket swap a swap: el motor ve los MISMOS puntos que las curvas con que se simula (MODO_WS=0 = sondeo cada 3 s)
const WSOL = "So11111111111111111111111111111111111111112";
const RPC = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;
const HELIUS_WS = `wss://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;
const PP_WS = PUMPPORTAL_API_KEY ? `wss://pumpportal.fun/api/data?api-key=${PUMPPORTAL_API_KEY}` : "wss://pumpportal.fun/api/data";

if (!HELIUS_API_KEY) { console.log("❌ falta HELIUS_API_KEY: sin ella no hay precios. Me paro."); process.exit(1); }
// ═══ [5-oct] EL MOTOR (el del server de Pons, en motor.js: el mismo texto que corre el artefacto) ═══
import fs from "fs"; import path from "path"; import zlib from "zlib"; import readline from "readline"; import { fileURLToPath } from "url"; import * as REAL from "./real.js"; import * as CURVAM from "./curva_migra.js"; import * as RESCATE from "./rescate.js"; import * as CURVASM from "./curvas.js"; import * as MIRA from "./mira_cartera.js"; import { piscinaCanonica } from "./piscina.js"; import * as ESTRM from "./estrategia.js";
import * as ANTESM from "./antes.js"; import * as DENTROM from "./dentro.js";   // [26-dic] «quién sigue dentro»: solo apunta   // [11-dic] comprar en la curva, antes de migrar, EN PAPEL
const DIR = path.dirname(fileURLToPath(import.meta.url));
// ═══ [12-oct] EL RESCATE DENTRO DEL SERVER y EL REGISTRO EN EL DISCO (rescate.js): todo lo que sale por consola se guarda también en el volumen ═══
let RESC; try { RESC = RESCATE.crea({ log: (m) => console.log(m), gastoVivoDia: () => vivoDia() }); }   // el rescate usa lo que sobre del presupuesto de Helius
catch (e) { console.log(`⚠️ el rescate no arranca (${e && e.message}): el server sigue sin él`); RESC = RESCATE.nulo(); }   // pase lo que pase con el disco, el server arranca
// [19-oct] Railway CORTA cada línea a 81.920 caracteres: las [SOLREC] de los tokens más movidos perdían pts= (va al final) y no entraban en los datos.
//   Ahora una línea de más de LINEA_MAX caracteres sale por la consola en trozos «[PARTE <id> i/n de <ETIQUETA>( ts=<hora original>)] …» y
//   herramientas/mete_registro_solana.py los vuelve a juntar. En el disco del server (el registro de rescate.js) la línea sigue entera.
const LINEA_MAX = Math.max(200, +(process.env.LINEA_MAX || 75000)); let PARTE_N = 0;
function trozosDe(txt, ts) { const et = (String(txt).match(/^\s*\[([A-Za-z0-9_]+)\]/) || [])[1] || "LINEA"; const id = Date.now().toString(36) + (PARTE_N++ % 1296).toString(36).padStart(2, "0");
  const T = []; for (let i = 0; i < txt.length;) { let j = Math.min(txt.length, i + LINEA_MAX); if (j < txt.length) { const cc = txt.charCodeAt(j - 1); if (cc >= 0xD800 && cc <= 0xDBFF) j--; } T.push(txt.slice(i, j)); i = j; }   // sin partir un emoji por la mitad
  return T.map((t, i) => `[PARTE ${id} ${i + 1}/${T.length} de ${et}${ts ? " ts=" + ts : ""}] ${t}`); }
function consolaPartes(escribe, txt, ts) { const T = trozosDe(txt, ts); for (const t of T) escribe(t); return T.length; }
const ORIG = { log: console.log.bind(console), error: console.error.bind(console), warn: console.warn.bind(console) };
{ const orig = ORIG;
  for (const k of ["log", "error", "warn"]) console[k] = (...a) => { let txt = null; try { txt = a.map(x => typeof x === "string" ? x : x instanceof Error ? (x.stack || x.message) : (() => { try { return JSON.stringify(x); } catch { return String(x); } })()).join(" "); } catch {}
    if (txt != null && txt.length > LINEA_MAX) consolaPartes(orig[k], txt); else orig[k](...a); try { if (txt != null) RESC.linea(txt); } catch {} }; }
const W = new Function(fs.readFileSync(path.join(DIR, "motor.js"), "utf-8") + ";return {construyeMotor, netoReal};")();
const ESTRELLA2 = { v3Corte2: 60, mv: 25, maxvend: 1, v3Seg: 600, v3Corte: 60, soporteSigue: 35 };
let ESTRATEGIA = ESTRELLA2; try { if (process.env.ESTRATEGIA) ESTRATEGIA = JSON.parse(process.env.ESTRATEGIA); } catch (e) { console.log("⚠️ ESTRATEGIA no es un JSON válido: uso ⭐⭐"); }
// ═══ [7-oct] EL PLAN POR REGLAS (como en Pons): la primera regla que encaja decide; acc −1 = no entrar; cada cfg distinta tiene su motor ═══
//   de serie: PLAN_DE_SERIE (desde el 14-oct, «reloj 270 14-oct»; antes v4, v3, limpio, robusto + stop + vetos v2…). PLAN_JSON (JSON con {reglas:[…]}) para otro; PLAN=0 → una sola estrategia (ESTRATEGIA, de serie ⭐⭐)
const PLAN_DE_SERIE = {"nombre": "hoy + cazador 23-oct", "reglas": [{"ten": [0, 5], "seg": null, "top5": null, "horas": [], "acc": -1, "cfg": {}, "nota": "5 o menos tenedores (ballenas): no entrar"}, {"ten": null, "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 0, "maxlot": 1, "soporteSigue": 30, "escN": 20, "v3Corte": 0, "reloj": 270}, "nota": "todos: el limpio sin la bestia, UNA sola compra (hasta el 23-oct, 8) y fuera a los 270 s"}]};   // [23-oct] «hoy + cazador 23-oct": maxlot 8 → 1   // [14-oct] «reloj 270 14-oct» (Tony: «vender todo a los 270 s… como quieras», en papel)
//   [14-oct] EL RELOJ (mando «reloj», más abajo en motorDe): el limpio SIN la bestia y todo fuera a los 270 s desde la migración, sin volver a comprar.
//   En papel, en los 1.867 limpios que pasan el corte (3-14 oct, lote 0,1): +91,1 SOL frente a +58,3 del limpio con la bestia (3-10 oct +71,5 / +46,9;
//   11-14 oct, días que no se usaron para nada, +19,6 / +11,4; al precio de los 5 s +61,6 / +29,7; sin los 3 mejores +79,8 / +47,2). Eligiendo el segundo
//   con 10 días y mirando en los otros 2 (6 veces): sale 270 las 6 y gana las 6. Meseta de 200 a 330 s, salvo justo a los 300 s (+62,5: los bots que venden
//   a los 5 min); de 340 s en adelante se hunde. Gana en los monstruos (+66,6) y pierde algo en los rugs (−13,2). El v4 con el reloj: +88,9 / +15,9;
//   el v4 tal cual +107,2 / +8,2 (en los días nuevos, peor que el limpio). Este código, con su motor, da lo mismo que el laboratorio token a token (+91,09).
//   Para volver al v4: PLAN_JSON = datos/solana_plan_v4_PLAN_JSON.txt (está también en el LEEME). El v4 («v4 13-oct», del 13-oct 23:40 al 14-oct):
//   PLAN_V4_13 = {"nombre": "v4 13-oct", "reglas": [{"ten": [0, 5], "seg": null, "top5": null, "horas": [], "acc": -1, "cfg": {}, "nota": "5 o menos tenedores (ballenas): no entrar"}, {"ten": [301, 1000000000], "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 60, "mv": 25, "maxvend": 1, "v3Seg": 600, "v3Corte": 60, "soporteSigue": 30, "maxlot": 12, "addCae": 25, "tau": 25, "v3Salvo": 200, "slGana": 50, "mvSalvo": 60}, "nota": "más de 300 tenedores → v2 >300 + maxlot 12 + tau 25"}, {"ten": [151, 300], "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 10, "soporteSigue": 30, "escN": 20, "v3Seg2": 180}, "nota": "151-300 tenedores → limpio · v3Seg2 180 + maxlot 10"}, {"ten": null, "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 60, "mv": 25, "maxvend": 1, "v3Seg": 125, "v3Corte": 60, "soporteSigue": 35, "maxlot": 6, "addCae": 25, "tau": 17, "v3Salvo": 200, "slGana": 50, "mvSalvo": 60, "tp": 1000, "obsSeg": 60}, "nota": "el resto (150 tenedores o menos) → ⭐⭐+stop · tp 1000 + v3Seg 125 + obsSeg 60"}]};
//   14 maneras de ajustar el plan, cada una examinada igual: elegir con 8 días y mirar en los otros 2 (cinco veces) y elegir con una mitad y mirar en la otra.
//   Gana «3 grupos por tenedores (>300, 151-300, el resto) y en cada uno el cambio que mejora el total Y al menos 6 de cada 10 días»: examinado +78,4 SOL
//   (honesto +55,5), el limpio +53,6 (+30,3) y el v3 +55,1. Con los 10 días: +114,3 (+80,6 | +33,7), honesto +89,6; el v3 daba +128,0 con esos mismos días,
//   pero examinado no ganaba al limpio (se ajustaba a los días con que se hizo). OJO: la ventaja del v4 viene sobre todo del 3-4 oct (el día de los monstruos:
//   aguanta más los de >300 tenedores); en los otros 8 días, +6,8 sobre el limpio, y en el 5-6 oct perdió con él (+6,7 frente a +11,0).
//   El veto de ≤5 tenedores no cambia nada en estos datos (las ballenas se vetan antes): va de seguro, como en el v3.
//   Para volver al v3: PLAN_JSON = datos/solana_plan_v3_PLAN_JSON.txt. El v3 («v3 13-oct», de 21:50 a 23:40):
//   PLAN_V3_13 = {"nombre": "v3 13-oct", "reglas": [{"ten": [0, 5], "seg": null, "top5": null, "horas": [], "acc": -1, "cfg": {}, "nota": "5 o menos tenedores (ballenas): no entrar"}, {"ten": null, "seg": null, "top5": null, "horas": [20, 21, 22, 23], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 8, "soporteSigue": 30, "escN": 20, "v3Seg2": 180}, "nota": "de 20 a 24 h → limpio · v3Seg2 180"}, {"ten": [151, 300], "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 12, "soporteSigue": 30, "escN": 20, "tau": 8}, "nota": "151-300 tenedores → limpio · maxlot 12 + tau 8"}, {"ten": [0, 25], "seg": null, "top5": null, "horas": [16, 17, 18, 19], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 8, "soporteSigue": 30, "escN": 20, "md": 0}, "nota": "≤25 tenedores de 16 a 20 h → limpio · md 0"}, {"ten": [301, 1000000000], "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 60, "mv": 25, "maxvend": 1, "v3Seg": 600, "v3Corte": 60, "soporteSigue": 25, "maxlot": 12, "addCae": 25, "tau": 17, "v3Salvo": 200, "slGana": 50, "mvSalvo": 60}, "nota": "más de 300 tenedores → v2 >300 + maxlot 12 + soporteSigue 25"}, {"ten": [6, 25], "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 60, "mv": 25, "maxvend": 1, "v3Seg": 60, "v3Corte": 60, "soporteSigue": 35, "maxlot": 6, "addCae": 25, "tau": 3, "v3Salvo": 200, "slGana": 50, "mvSalvo": 60}, "nota": "6-25 tenedores → v2 1-10 min"}, {"ten": null, "seg": [61, 600], "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 8, "soporteSigue": 30, "escN": 20, "v3Seg": 125, "ndSeg": 120, "ndPct": -10, "addCae": 25}, "nota": "migra en 1-10 min → limpio · v3Seg 125 + ndSeg 120 ndPct -10 + addCae 25"}, {"ten": null, "seg": [601, 3600], "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 8, "soporteSigue": 30, "escN": 20, "v3Seg2": 600}, "nota": "migra en 10-60 min → limpio · v3Seg2 600"}, {"ten": null, "seg": [3601, 1000000000000000], "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 60, "mv": 25, "maxvend": 1, "v3Seg": 600, "v3Corte": 60, "soporteSigue": 35, "maxlot": 6, "addCae": 25, "tau": 17, "v3Salvo": 200, "slGana": 50, "mvSalvo": 60, "obsSeg": 60, "escN": 20}, "nota": "migra en más de 1 h → ⭐⭐+stop · obsSeg 60 + escN 20"}, {"ten": null, "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 8, "soporteSigue": 30, "escN": 20, "mv": 20, "addSube": 100}, "nota": "el resto → limpio · mv 20 + addSube 100"}]};
//   El v2 del 7-oct rehecho con los 2.661 limpios del 3 al 12-oct (sin ballenas ni bundles; el corte de −2 % va antes): en cada grupo del v2, veto o la configuración
//   (de 171 probadas + hasta 2 mandos más) que mejora las DOS mitades (3-7 y 8-12 oct). En papel, con el corte: +128,0 SOL (+89,0 | +38,9), el limpio +53,6.
//   OJO: eso es con los mismos días con que se eligió. Examinado (elegido con 8 días y mirado en los otros 2, cinco veces): +55,1, el limpio +53,6 → como el limpio.
//   Para volver al limpio: PLAN_JSON = datos/solana_plan_limpio13_PLAN_JSON.txt. Antes («limpio 13-oct»):
//   PLAN_LIMPIO_13 = {"nombre": "limpio 13-oct", "reglas": [{"ten": [0, 5], "seg": null, "top5": null, "horas": [], "acc": -1, "cfg": {}, "nota": "5 o menos tenedores (creador): no entrar"}, {"ten": null, "seg": null, "top5": null, "horas": [], "acc": 0, "cfg": {"v3Corte2": 40, "maxlot": 8, "soporteSigue": 30, "escN": 20}, "nota": "todos: v3 a los 5 min 40, 8 lotes, seguir la curva 30, escalera 20"}]};
//   [13-oct, 18:45] SIN LOS VETOS DE 20 A 24 H Y DE MIGRAR EN 6-60 S (Tony: «sí», a quitarlos): en papel, después del corte, quitaban 550 limpios que daban +8,1 SOL
//   (los de 20 a 24 h, +9,2, y en las dos mitades). El «limpio 8-oct» los llevaba: PLAN_JSON con sus 4 reglas para volver a ponerlos.
let PLAN = process.env.PLAN === "0" ? null : PLAN_DE_SERIE; try { if (process.env.PLAN_JSON) PLAN = { nombre: "PLAN_JSON", ...JSON.parse(process.env.PLAN_JSON) }; } catch (e) { console.log("⚠️ PLAN_JSON no es un JSON válido: uso el plan de serie"); }
const MOTORES = new Map();
// [18-oct] al pedir una orden real se le pasa lo que el server sabe en ese instante: el último slot visto del token (slot_dec de [LATENCIA]), el precio absoluto de migrar y el segundo del token
const EXTRAS = { encola: (tipo, rec, datos) => { if (!REAL_L1) return;   // [24-oct] de serie la cartera de verdad copia el 2º lote, no el 1er lote del motor (REAL_COPIA)
  const c = rec && (S.camaras.get(rec.token) || CERRADAS.get(rec.token));
  const pc = () => { const q = c && c.puntos && c.puntos.length ? c.puntos[c.puntos.length - 1] : null; return q ? 1 + q.p / 100 : null; };   // [19-oct] el precio de la CÁMARA (el del motor iba un punto por detrás y en la 1ª compra era siempre 1,0)
  REAL.encola(tipo, rec, { ...(datos || {}), slot: c ? c.ultSlot ?? null : null, precioIni: c ? c.precioIni : null, tTok: c ? (Date.now() - c.t0) / 1000 : (rec && rec.puntos && rec.puntos.length ? rec.puntos[rec.puntos.length - 1].t : null), pDec: pc(), precioAhora: pc }); } };
// ═══ [14-oct] EL RELOJ · mando «reloj» en el cfg de una regla (o en ESTRATEGIA): en el primer punto en o después de «reloj» segundos desde la migración se vende
//   todo y el token se da por muerto, y desde ese segundo no se compra nada más (aunque no hubiera nada dentro). Es el «cortaEn(T)» del laboratorio
//   (herramientas/solana/nuevo/pruebas/flujo/reloj270.js) por los ganchos POLITICA del motor (veta = no comprar · sale 2 = vender todo y no volver · ajusta = cada
//   punto), pero con la marca en el token (u.relojHecho) y no en una variable suelta, porque aquí un mismo motor lleva muchos tokens a la vez.
//   Sin «reloj» (o 0) el motor es exactamente el de antes (sin POLITICA). El motor apunta esas ventas como "NEURONA": en las cuentas salen como "RELOJ".
function politicaReloj(T) {
  return {
    veta: (rec, u, t) => !!u.relojHecho || t >= T,
    sale: (rec, u, t) => { if (!u.relojHecho && t >= T) { u.relojHecho = true; return 2; } return 0; },
    ajusta: (rec, u, t) => { if (!u.relojHecho && t >= T) u.relojHecho = true; },
  };
}
function motorDe(cfg) { const k = JSON.stringify(cfg); if (!MOTORES.has(k)) { const { reloj, ...resto } = cfg || {}; const T = +reloj > 0 ? +reloj : 0;
  const m = W.construyeMotor({ cazDesde: 1e9, ...resto }, T ? { ...EXTRAS, POLITICA: politicaReloj(T) } : EXTRAS); if (!m) { console.log("❌ el motor no arranca. Me paro."); process.exit(1); }
  m.reloj = T; if (T) console.log(`⏱️ motor con reloj: todo fuera a los ${T} s y no volver (${JSON.stringify(resto)})`); MOTORES.set(k, m); } return MOTORES.get(k); }
const MOTOR = motorDe(ESTRATEGIA);   // el de ESTRATEGIA (⭐⭐): para cuando no hay plan o ninguna regla encaja
const horaEsp = (ms) => +new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", hourCycle: "h23" }).format(new Date(ms));
function reglaDe(c) { if (!PLAN) return null; const n = c.nac || {}; const seg = n.seg, ten = n.compradores, top5 = n.top5, hg = horaEsp(c.t0);
  for (let i = 0; i < PLAN.reglas.length; i++) { const r = PLAN.reglas[i]; if (r.ten && !(ten != null && ten >= r.ten[0] && ten <= r.ten[1])) continue; if (r.seg && !(seg != null && seg >= r.seg[0] && seg <= r.seg[1])) continue;
    if (r.top5 && !(top5 != null && top5 >= r.top5[0] && top5 <= r.top5[1])) continue; if (r.horas && r.horas.length && !r.horas.includes(hg)) continue; return { i, r }; } return null; }
const LOTE_SOL = +(process.env.LOTE_SOL || 0.1), K = LOTE_SOL / 0.01;   // el motor cuenta en lotes de 0,01: se escala
// ═══ [12-oct] LO DE VERDAD: lo que se ganaría operando de verdad en PumpSwap (las cuentas «real» de antes eran demasiado optimistas) ═══
//  · el precio: la piscina pone precio con su cuenta de wSOL + 17,585 SOL que la migración deja aparte (medido swap a swap en 20 piscinas y en las
//    transacciones crudas). Este server graba wSOL/tokens (se deja así para que las curvas sigan siendo comparables); lo de verdad se calcula aparte.
//  · la comisión de PumpSwap por capitalización de verdad (1,25 % por debajo de 420 SOL, 1,2 % de 420 a 1.470, … 0,3 % por encima de 98.240), por lado
//  · el impacto por tamaño con la reserva de verdad · la orden llenada RETRASO_S después de la señal · TX_SOL por transacción (prioridad + firma + propina)
const RESERVA_OCULTA = +(process.env.RESERVA_OCULTA_SOL || 17.584505289), K_MIG = (67.405855 + RESERVA_OCULTA) * 206.9e6;
const RETRASO_S = +(process.env.RETRASO_S || 1), TX_SOL = +(process.env.TX_SOL || 0.000515);
const TRAMOS_PS = [[420, 1.25], [1470, 1.2], [2460, 1.15], [3440, 1.1], [4420, 1.05], [9820, 1.0], [14740, 0.95], [19650, 0.9], [24560, 0.85], [29470, 0.8], [34380, 0.75], [39300, 0.7], [44210, 0.65], [49120, 0.6], [54030, 0.55], [58940, 0.525], [63860, 0.5], [68770, 0.475], [73681, 0.45], [78590, 0.425], [83500, 0.4], [88400, 0.375], [93330, 0.35], [98240, 0.325], [Infinity, 0.3]];
const comisionPS = (mc) => { for (const [h, f] of TRAMOS_PS) if (mc < h) return f; return 0.3; };
function precioVerdad(f, r0) { const r = Math.max(f, 1e-9) * r0, C = RESERVA_OCULTA; const rt = (-C + Math.sqrt(C * C + 4 * r * K_MIG)) / (2 * r), rt0 = (-C + Math.sqrt(C * C + 4 * r0 * K_MIG)) / (2 * r0);
  const pi = r + C / rt, pi0 = r0 + C / rt0; return { phi: pi / pi0, S: r * rt + C, mc: pi * 1e9 }; }
function precioEnPts(P, t) { let v = P.length ? 1 + P[0].p / 100 : 1; for (const q of P) { if (q.t > t) break; v = 1 + q.p / 100; } return v; }
function netoVerdad(q, P, r0) { r0 = r0 > 0 ? r0 : 3.2579e-7; const comp = q.compras && q.compras.length ? q.compras : [{ t: 0, p: 0, precio: q.entrada }]; let u = 0;
  for (const b of comp) { const tb = (b.t === 0 && b.p === 0) ? 3 + RETRASO_S : b.t + RETRASO_S; const v = precioVerdad(precioEnPts(P, tb), r0); const x = LOTE_SOL * (1 - comisionPS(v.mc) / 100); u += x / (v.phi * (1 + x / v.S)); }
  const v = precioVerdad(precioEnPts(P, q.tC + RETRASO_S), r0); const bruto = u * v.phi; const neto = bruto * (1 - Math.min(0.99, bruto / v.S)) * (1 - comisionPS(v.mc) / 100);
  return Math.max(-LOTE_SOL * comp.length, neto - LOTE_SOL * comp.length) - TX_SOL * (comp.length + 1); }
function valoraPendientes(c, forzar) { if (!c.pendVer || !c.pendVer.length || !c.rec) return; const P0 = c.rec.puntos; const tUlt = P0.length ? P0[P0.length - 1].t : 0; const quedan = [];
  for (const q of c.pendVer) { if (!forzar && tUlt < q.tC + RETRASO_S) { quedan.push(q); continue; }
    const v = netoVerdad(q, P0, c.precioIni); P.verdad = (P.verdad || 0) + v; P.verdadN = (P.verdadN || 0) + 1; if (v > 0) P.verdadGan = (P.verdadGan || 0) + 1; c.verdad = (c.verdad || 0) + v; alGrafico(v, "1"); apuntaSuma(c, "l1", v);
    log(`[SOLVER] sym=${c.sym} mint=${c.mint} motivo=${q.motivo} lotes=${(q.compras || []).length || 1} verdad=${v.toFixed(4)}SOL acum_verdad=${P.verdad.toFixed(3)}SOL`); }
  c.pendVer = quedan; }
// ═══ [18-oct] EL 2º LOTE A LOS 60 s (papel) ═══
//  Lo que el server mide él mismo en el 1er minuto (c.min1: SOL que entra y swaps, por WebSocket; ve ~1/3 de los swaps y ~57 % del SOL que ve Helius,
//  por eso los umbrales son los suyos: NUEVO/vivo/lote2_server.py sobre 1.934 tokens del 11 al 18-oct → entra ≥ 100 y ≤ 120 swaps: 37 ops +82 SOL con 9).
//  Se decide en el primer punto desde los LOTE2_T s (llena RETRASO_S después), sale al ×LOTE2_OBJ sobre su precio de entrada o a los LOTE2_RELOJ s.
// [24-oct] los de serie pasan a la regla ANCHA (60 SOL · 200 swaps · ×1,5); antes 100 · 120 · ×2 (la ESTRICTA: +144,03 en 100 ops a 9 SOL en el 3-23 oct)
const numEnv = (k, def) => { const v = String(process.env[k] ?? "").trim().replace(",", "."); return v !== "" && Number.isFinite(+v) ? +v : def; };
const LOTE2_SOL = numEnv("LOTE2_SOL", 0), LOTE2_T = numEnv("LOTE2_T", 60), LOTE2_ENTRA = numEnv("LOTE2_ENTRA", 60), LOTE2_SWAPS = numEnv("LOTE2_SWAPS", 200);
const LOTE2_OBJ = numEnv("LOTE2_OBJ", 1.5), LOTE2_RELOJ = numEnv("LOTE2_RELOJ", 270);
// [24-oct] el precio a los 3 s (el que graba / el de migrar) ≥ LOTE2_P3_MIN % («no» = no se mira) · la curva al migrar: ni 🏭 ni «recompran» > LOTE2_RECOMPRA_MAX
const LOTE2_P3_MIN = /^(no|off)$/i.test(String(process.env.LOTE2_P3_MIN ?? "").trim()) ? null : numEnv("LOTE2_P3_MIN", 0);
const LOTE2_CURVA = process.env.LOTE2_CURVA !== "0", LOTE2_CURVA_T = numEnv("LOTE2_CURVA_T", 20), LOTE2_RECOMPRA_MAX = numEnv("LOTE2_RECOMPRA_MAX", 0.22), LOTE2_SIN_CURVA = process.env.LOTE2_SIN_CURVA === "1";
const CURVA2 = CURVAM.crea({ rpcUrl: RPC, topeTx: numEnv("LOTE2_CURVA_TOPE", 5000), porPagina: 500, lectores: 3, maxMs: 40000 });
// [25-oct, 01:15] EL VETO «PURO BOT» (Tony: «haz el cambio»): la curva entera comprada en un bloque (≥ VETO_BOT_B0 SOL en el bloque de creación) por ≤ VETO_BOT_COMP
//   carteras y sin ninguna venta: bots que migran en 0-1 s, meten SOL en la piscina el 1er minuto y la tiran a los 3-4 min. En el 3-24 eran 103 de las 552 ops del 2º lote y daban
//   +0,76 SOL en total (14-19 −21,7; peor día −34); el resto, +232 con el peor día −9,9. La noche del 24 al 25 (sábado) las 6 ops de verdad fueron de estos: −1,24 SOL y saltó el
//   tope del día. También se aplica a F1 (+65 → +55 en el 3-24, pero 14-23 +19 → +25). VETO_BOT=0 lo quita.
const VETO_BOT = process.env.VETO_BOT !== "0", VETO_BOT_COMP = numEnv("VETO_BOT_COMP", 6), VETO_BOT_B0 = numEnv("VETO_BOT_B0", 80);
const esBot = (x) => !!(VETO_BOT && x && x.compradores <= VETO_BOT_COMP && x.vendedores === 0 && x.b0 >= VETO_BOT_B0);
// [25-oct, 09:30] EL VETO «ESTAFA» (Tony, 09:12: «los tokens que entran son una mierda: de 10, 7 son de estafadores»): el 2º lote (y la cartera que lo copia) no entra
//   si los 5 mayores tienen ≥ LOTE2_TOP5_MAX % al migrar (el nacimiento del server: getTokenAccounts sin la piscina). Las 13 compras de verdad del 24-25: 9 con ≥ 45 %
//   (los bots, la fábrica del 33 %, COIN con el creador al 61 %) → −2,24 SOL, 1 gana; las 4 con ≤ 25 % → +0,69, las 4 ganan. Del 3 al 20-oct los concentrados aún
//   ganaban en el 2º lote (+7,7 % por compra en el banco), pero desde el 21 se dan la vuelta (24-oct −15 % en 77, 25-oct −10 % en 16; ya son 3 de cada 4) y los
//   limpios siguen ganando (24-oct +14 % en 22). En el 3-24 quedan 187 de 552 ops (≈ 9 al día) a +10 % por compra (fam2/lote2_concentracion.py).
//   Sin nacimiento (o sin tenedores leídos) se espera hasta LOTE2_T + 15 s y si no llega, no entra. LOTE2_TOP5_MAX=0 lo quita.
const LOTE2_TOP5_MAX = numEnv("LOTE2_TOP5_MAX", 0);   // [25-oct, 10:55] de serie APAGADO: sin los bots, los concentrados ganan (fam2/lote2_preguntas_banco.py); queda la variable
const top5De = (c) => { const n = c.nac; return n && n.compradores > 0 && Number.isFinite(+n.top5) ? +n.top5 : null; };
// [25-oct, 20:30] EL VETO «MALAS» (Tony, 17:06: «que el bot no entre en esas»; 19:50: «déjalo bien puesto, que coja las ops como aquí»): el 2º lote (y la cartera que
//   lo copia) no entra si la vela del 1er bloque de la curva (SOL comprados en el bloque de creación / 85, rasgos de curva_migra.js) es ≥ LOTE2_VELA_MAX: los tokens
//   «fabricados» que Tony marca como malos (sus marcas del 24-25: los 39 ✓ por debajo, 131 de 167 ✗ por encima). Ya son el 57 % de los tokens (el 29 % en el 3-13).
//   Con el 🏭 y los bots ya fuera, las malas que quedaban aún ganaban hasta el 23-oct (+6,6 / +3,6 / +7,4 % por op en 3-13 / 14-19 / 20-23), pero desde el 24 pierden:
//   24-oct −1,01 SOL en 32 ops (a 1 SOL) y el 25-oct en vivo −1,10 en 9 (a 0,5), frente a las limpias +2,10 en 17 y +0,65 en 5. Hoy también hundieron F1 (31 de sus
//   35 lotes, −8,61) y el 1er lote (42 ops, −1,58). El server hizo lo mismo que la simulación con sus datos (14 de 14 iguales; scratchpad/vivo2/replay_lote2.py).
//   Con ×2 en vez de ×1,5 en las malas, el 25-oct habría ido peor (−1,57). LOTE2_VELA_MAX=0 lo quita.
const LOTE2_VELA_MAX = numEnv("LOTE2_VELA_MAX", 0.42);
// [24-oct] qué copia la cartera de verdad: «lote2» (de serie: el 2º lote, con el lote reinvirtiendo de real.js) · «lote1» (el 1er lote del motor, como hasta hoy) · «lote1,lote2» · «no»
const REAL_COPIA = String(process.env.REAL_COPIA || "lote2").toLowerCase().split(/[\s,;+]+/).filter(Boolean);
const REAL_L2 = REAL_COPIA.includes("lote2"), REAL_L1 = REAL_COPIA.includes("lote1") && !REAL_L2;   // los dos a la vez no: la venta de verdad vende TODO el token (se queda el 2º lote)
// [23-oct] el 2º lote y el cazador también en los tokens que el 1er lote no compra por el precio a los 3 s («nosube», «cae»; se graban igual): así es
//   «Hoy» en las pruebas (14 → 23-oct 12:14, sin bundles ni ballenas, 2º lote a 1 SOL: +14,8 en 59 tokens, sin las 3 mejores +10,8, frente a +10,8 en 31
//   solo con los del corte; NUEVO/cazador/final.py). Ballenas, bundles, piscinas raras,
//   «no es PumpSwap», sin nacimiento y ≤ 5 tenedores siguen fuera. LOTES_SIN_CORTE=0 vuelve a lo de antes (solo con el 1er lote).
const LOTES_SIN_CORTE = process.env.LOTES_SIN_CORTE !== "0";
// [7-dic] LA ESTRATEGIA DE ANTES (el motor del 1er lote, el 2º lote, F1, el 3er lote y el cazador), APAGADA (Tony: «lo actual, eliminarlo»). ESTRATEGIA_VIEJA=1 la vuelve a encender.
const VIEJA = process.env.ESTRATEGIA_VIEJA === "1";
const lotesPuede = (c) => (!!c.rec && !c.veto) || (LOTES_SIN_CORTE && (c.veto === "nosube" || c.veto === "cae") && !reglaNoEntra(c));
const reglaNoEntra = (c) => c.reglaNo ?? (c.reglaNo = (() => { const rg = reglaDe(c); return !!(rg && rg.r.acc < 0); })());   // la regla 1 (≤ 5 tenedores) se mira después del corte
// [23-oct] lo de cada token en el diario del panel (1er lote, 2º, 3er lote, cazador) y la gráfica con TODO lo de verdad (antes solo el 1er lote)
const ULTVER_MAX = 2000;
function alGrafico(v, k) { (P.ultVer = P.ultVer || []).unshift({ t: Date.now(), v: +v.toFixed(4), k }); if (P.ultVer.length > ULTVER_MAX) P.ultVer.length = ULTVER_MAX; }
function apuntaSuma(c, campo, v) { const d = DIARIO.get(c.mint); if (!d) return; const a = d[campo] || (d[campo] = { n: 0, pnl: 0 }); a.n++; a.pnl = +(a.pnl + v).toFixed(4); }
// una operación con la piscina de verdad, como bancoOpera en la página: compra decidida en te (llena en te+RETRASO_S), vende en tx (llena en tx+RETRASO_S), nuestro SOL dentro
function lote2Opera(P0, r0, te, tx, L) { const tfin = P0.length ? P0[P0.length - 1].t : 0; const pis = (t) => { const v = precioVerdad(precioEnPts(P0, Math.min(t, tfin)), r0); return { S: v.S, RT: K_MIG / v.S, mc: v.mc }; };
  const a = pis(te + RETRASO_S), fee = comisionPS(a.mc) / 100, x = L * (1 - fee), u = a.RT * x / (a.S + x);
  const b = pis(tx + RETRASO_S), s2 = b.S + x, rt2 = K_MIG / s2, bruto = s2 * u / (rt2 + u), neto = bruto * (1 - comisionPS(b.mc) / 100);
  return { pnl: neto - L - 2 * TX_SOL, pe: precioEnPts(P0, Math.min(te + RETRASO_S, tfin)), px: precioEnPts(P0, Math.min(tx + RETRASO_S, tfin)) }; }
// [24-oct] lo que el 2º lote pide antes de entrar: el precio a los 3 s y, con la curva leída al migrar, ni 🏭 ni recompras
const p3Ok = (c) => { if (LOTE2_P3_MIN == null) return true; const x3 = x3De(c); return x3 != null && x3 >= 1 + LOTE2_P3_MIN / 100; };
const vetoL2 = (k) => { const V = P.lote2Vetos || (P.lote2Vetos = {}); V[k] = (V[k] || 0) + 1; };
function leeCurva2(c) { if (c.curva2) return; c.curva2 = { estado: "leyendo", pedida: Date.now() }; const n = c.nac || {};
  CURVA2.lee(c.mint, { tMig: c.t0 / 1000, seg: n.seg ?? null, tope: !!n.txsCurvaTope, firma: c.firma || null, creador: c.creador || null }).then(r => { c.curva2 = r; const x = r.rasgos;
    log(`[SOLCURVA2] sym=${c.sym} mint=${c.mint} estado=${r.estado}${x ? ` compradores=${x.compradores} compras=${x.compras} ventas=${x.ventas} recompran=${x.recompran.toFixed(3)} bloque0=${x.b0}SOL vela=${x.vela} seg=${x.seg ?? "-"} churn=${x.churn} fab=${x.fab ? 1 : 0} vendedores=${x.vendedores} creadorSol=${x.creadorSol ?? "-"}` : ""} tx=${r.n ?? 0}${r.cortada ? " cortada=1" : ""} creditos=${r.creditos ?? 0} ms=${r.ms ?? "-"}${r.err ? " err=" + String(r.err).replace(/\s+/g, "_").slice(0, 100) : ""}`); })
    .catch(e => { c.curva2 = { estado: "error", err: e && e.message }; }); }
// la orden de verdad del 2º lote (real.js): el mismo «rec» de la cámara para la compra y la venta (los puntos son los de la cámara: el precio al decidir)
const recReal2 = (c) => c.recR2 || (c.recR2 = { token: c.mint, symbol: c.sym, pool: c.pool, pumpswap: c.esPumpSwap, puntos: c.puntos });
const datosReal2 = (c, t, p) => ({ lote2: true, slot: c.ultSlot ?? null, precioIni: c.precioIni, tTok: t, pDec: 1 + p / 100, precioAhora: () => { const q = c.puntos[c.puntos.length - 1]; return q ? 1 + q.p / 100 : null; } });
function lote2VendeReal(c) { const l = c.lote2; if (!REAL_L2 || !l || l.ventaReal) return; l.ventaReal = true; const q = c.puntos[c.puntos.length - 1];
  try { REAL.encola("venta", recReal2(c), datosReal2(c, q ? q.t : (Date.now() - c.t0) / 1000, q ? q.p : 0)); } catch (e) { log(`⚠️ 2º lote de verdad (venta) ${c.sym}: ${e.message}`); } }
function lote2Mira(c, t, p) { if (!VIEJA || !(LOTE2_SOL > 0) || c.fin || !lotesPuede(c)) return;
  if (!c.lote2) { if (c.lote2Visto) return;
    // [24-oct] la curva se pide en cuanto está «finalized» (LOTE2_CURVA_T s) y solo si el precio a los 3 s deja entrar: a los 60 s ya está leída
    if (LOTE2_CURVA && !c.curva2 && t >= LOTE2_CURVA_T && t <= LOTE2_T + 15 && p3Ok(c)) leeCurva2(c);
    if (t < LOTE2_T) return;
    if (t > LOTE2_T + 15) { c.lote2Visto = true; const sinNac = LOTE2_TOP5_MAX > 0 && top5De(c) == null;
      c.lote2No = c.curva2 && c.curva2.estado === "leyendo" ? "tarde (leyendo la curva)" : sinNac ? "tarde (sin nacimiento)" : "tarde";
      if (c.curva2 && c.curva2.estado === "leyendo") vetoL2("sinCurva"); else if (sinNac) vetoL2("sinNac"); return; }
    const m1 = c.min1 || {}; const entra = +(m1.solIn || 0), swaps = +(m1.swaps || 0);
    if (!(entra >= LOTE2_ENTRA) || swaps > LOTE2_SWAPS) { c.lote2Visto = true; c.lote2No = `entra ${entra.toFixed(1)} swaps ${swaps}`; return; }
    if (!p3Ok(c)) { c.lote2Visto = true; const x3 = x3De(c); c.lote2No = `a los 3 s ${x3 == null ? "sin precio" : ((x3 - 1) * 100).toFixed(1) + " %"} (hace falta ≥ ${LOTE2_P3_MIN} %)`; vetoL2("p3"); return; }
    if (LOTE2_TOP5_MAX > 0) { const t5 = top5De(c);   // [25-oct] el veto «estafa»: los 5 mayores al migrar
      if (t5 == null) { if (LOTE2_CURVA && !c.curva2) leeCurva2(c); return; }   // se espera al nacimiento (hasta LOTE2_T + 15 s)
      if (t5 >= LOTE2_TOP5_MAX) { c.lote2Visto = true; c.lote2No = `🎭 concentrado: los 5 mayores tienen el ${t5} % (máx ${LOTE2_TOP5_MAX} %)`; vetoL2("estafa");
        log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} no=estafa top5=${t5} top1=${c.nac.top1} creador=${c.nac.creadorPct ?? "-"} entra=${entra.toFixed(1)}SOL swaps=${swaps}`); return; } }
    let cur = "";
    if (LOTE2_CURVA) { if (!c.curva2) leeCurva2(c); const k = c.curva2;
      if (k.estado === "leyendo") return;   // se espera a la curva (hasta LOTE2_T + 15 s)
      if (k.estado !== "ok") { if (!LOTE2_SIN_CURVA) { c.lote2Visto = true; c.lote2No = `sin curva (${k.estado}${k.err ? ": " + String(k.err).slice(0, 60) : ""})`; vetoL2("sinCurva"); log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} no=sin_curva estado=${k.estado} entra=${entra.toFixed(1)}SOL swaps=${swaps}`); return; } cur = " curva=no"; }
      else { const x = k.rasgos;
        if (x.fab) { c.lote2Visto = true; c.lote2No = `🏭 fábrica (vela ${x.vela}, ${x.seg} s, churn ${x.churn})`; vetoL2("fab"); log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} no=fabrica vela=${x.vela} seg=${x.seg} churn=${x.churn} entra=${entra.toFixed(1)}SOL swaps=${swaps}`); return; }
        if (esBot(x)) { c.lote2Visto = true; c.lote2No = `puro bot (${x.compradores} compradores, 0 ventas, ${x.b0} SOL en el bloque 0)`; vetoL2("bot"); log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} no=bot compradores=${x.compradores} bloque0=${x.b0} entra=${entra.toFixed(1)}SOL swaps=${swaps}`); return; }
        if (LOTE2_VELA_MAX > 0 && Number.isFinite(+x.vela) && +x.vela >= LOTE2_VELA_MAX) { c.lote2Visto = true; c.lote2No = `🧨 mala: la vela del 1er bloque es del ${Math.round(100 * x.vela)} % (máx ${Math.round(100 * LOTE2_VELA_MAX)} %)`; vetoL2("mala");   // [25-oct, 20:30] el veto «malas»
          log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} no=mala vela=${x.vela} bloque0=${x.b0} seg=${x.seg ?? "-"} entra=${entra.toFixed(1)}SOL swaps=${swaps}`); return; }
        if (x.recompran > LOTE2_RECOMPRA_MAX) { c.lote2Visto = true; c.lote2No = `recompran ${(100 * x.recompran).toFixed(0)} % (máx ${(100 * LOTE2_RECOMPRA_MAX).toFixed(0)} %)`; vetoL2("recompras"); log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} no=recompras recompran=${x.recompran.toFixed(3)} entra=${entra.toFixed(1)}SOL swaps=${swaps}`); return; }
        cur = ` recompran=${x.recompran.toFixed(3)} fab=0`; } }
    c.lote2Visto = true;
    c.lote2 = { te: t, pe: null, x: LOTE2_SOL, entra: +entra.toFixed(1), swaps }; P.lote2Abiertas = (P.lote2Abiertas || 0) + 1;   // pe: el precio al llenar (RETRASO_S después), como el banco
    log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} abre t=${Math.round(t)} entra=${entra.toFixed(1)}SOL swaps=${swaps} compradores=${m1.compradores ? m1.compradores.size : "-"} p=${(1 + p / 100).toFixed(4)} lote=${LOTE2_SOL}${cur}${REAL_L2 ? " real=" + (REAL.resumen().armado ? "sí" : "desarmado") : ""}`);
    if (REAL_L2) { try { REAL.encola("compra", recReal2(c), datosReal2(c, t, p)); } catch (e) { log(`⚠️ 2º lote de verdad (compra) ${c.sym}: ${e.message}`); } }   // [24-oct] la cartera de verdad
    return; }
  const l = c.lote2; if (l.tx != null) { lote2Valora(c, false); return; }
  const pr = 1 + p / 100; if (l.pe == null) { if (t < l.te + RETRASO_S) return; l.pe = precioEnPts(c.puntos, l.te + RETRASO_S); if (t <= l.te + RETRASO_S) return; }   // [18-oct, noche] llena al precio del segundo te+1 (precioEnPts, como el banco); el punto de ese segundo no es candidato a salir, el siguiente sí (antes se saltaba el primer punto posterior)
  if (LOTE2_OBJ > 0 && pr >= l.pe * LOTE2_OBJ) { l.tx = t; l.por = "objetivo"; } else if (LOTE2_RELOJ > 0 && t - l.te >= LOTE2_RELOJ) { l.tx = t; l.por = "tiempo"; }
  if (l.tx != null) { lote2VendeReal(c); lote2Valora(c, false); } }
// se valora cuando ya hay un punto RETRASO_S después de la venta (o al cerrar la cámara, forzando)
function lote2Valora(c, forzar) { const l = c.lote2; if (!l || l.tx == null || l.hecho) return; const P0 = c.puntos; const tUlt = P0.length ? P0[P0.length - 1].t : 0; if (!forzar && tUlt < l.tx + RETRASO_S) return;
  l.hecho = true; const v = lote2Opera(P0, c.precioIni, l.te, l.tx, l.x); l.pe = l.pe ?? v.pe; const v1 = lote2Opera(P0, c.precioIni, 3, l.tx, LOTE_SOL);   // y el 1er lote (3,5 s → llena a los 4) si hubiera salido con el 2º
  P.lote2 = (P.lote2 || 0) + v.pnl; P.lote2N = (P.lote2N || 0) + 1; if (v.pnl > 0) P.lote2Gan = (P.lote2Gan || 0) + 1; P.lote2Abiertas = Math.max(0, (P.lote2Abiertas || 0) - 1); P.lote2Con1 = (P.lote2Con1 || 0) + v1.pnl; c.lote2Verdad = v.pnl;
  alGrafico(v.pnl, "2"); apuntaSuma(c, "l2", v.pnl);   // [23-oct] al panel
  log(`[SOLLOTE2] sym=${c.sym} mint=${c.mint} cierra motivo=${l.por} dentro=${Math.round(l.tx - l.te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} entra=${l.entra} swaps=${l.swaps} lote=${l.x} verdad=${v.pnl.toFixed(4)}SOL acum_lote2=${P.lote2.toFixed(3)}SOL verdad1con2=${v1.pnl.toFixed(4)}SOL`); }
// ═══ [25-oct] «F1 + ESCALERA», EN PAPEL (Tony, 00:22: «sí, hazlo»): la estrategia propia (NUEVO/propia/techo.py, f1_escalera.py, f1_final.py) ═══
//  Solo en la familia F1 de ANTES de migrar (el árbol de familias_pre.py, aprendido en el 3-13: en la curva vendieron ≤ 103,5 carteras · la mayor cartera al
//  migrar tiene > 5,055 % del supply · el creador compró > 0,095 SOL en la curva; 525 │ 491 tokens): un lote de F1_SOL (0,5) en cuanto se ha leído la curva
//  (a partir de los F1_T s; si llega después de F1_T_MAX s, no entra) y otro si el precio cruza ×F1_ESC (1,5) sobre el de migrar antes de los F1_ESC_T s (900);
//  cada lote vende SOLO al ×F1_OBJ (2) sobre su llenado, o al −F1_STOP (65 %), o a los F1_RELOJ s (3600 = el final de la cámara). Nada del 2º lote.
//  En el 3-24 (0,5 SOL de verdad, 1er lote a los 4 s): +65,30 SOL (1.673 compras en 1.016 tokens, ganan 50 %, 3-8 +16,9 · 9-13 +29,8 · 14-23 +18,6, 15/21 días verdes,
//  80 compras/día, ≤ 10 a la vez); con el 1er lote a los 20 s (lo que tarda la curva) +53,9. Líneas [SOLF1] abre/cierra · «F1» en [SALUD], /datos y el panel. F1_SOL=0 apaga.
const F1_SOL = numEnv("F1_SOL", 0.5), F1_T = numEnv("F1_T", 20), F1_T_MAX = numEnv("F1_T_MAX", 45), F1_ESC = numEnv("F1_ESC", 1.5), F1_ESC_T = numEnv("F1_ESC_T", 900);
const F1_OBJ = numEnv("F1_OBJ", 2), F1_STOP = numEnv("F1_STOP", 0.65), F1_RELOJ = numEnv("F1_RELOJ", 3600);
const F1_VEND = numEnv("F1_VEND", 103.5), F1_TOP1 = numEnv("F1_TOP1", 5.055), F1_CREADOR = numEnv("F1_CREADOR", 0.095);
const f1Puede = (c) => !!c.nac && (!c.veto || c.veto === "nosube" || c.veto === "cae") && !reglaNoEntra(c);   // como el 2º lote: ballenas, bundles vetados, piscinas raras y ≤ 5 tenedores fuera
const vetoF1 = (k) => { const V = P.f1Vetos || (P.f1Vetos = {}); V[k] = (V[k] || 0) + 1; };
function f1Abre(c, t, p, cual) { const l = { te: t, pe: null, x: F1_SOL, cual }; (c.f1 || (c.f1 = { lotes: [] })).lotes.push(l); P.f1Abiertas = (P.f1Abiertas || 0) + 1;
  log(`[SOLF1] sym=${c.sym} mint=${c.mint} abre lote=${cual} t=${t.toFixed(1)} p=${(1 + p / 100).toFixed(4)} sol=${F1_SOL}`); }
function f1Mira(c, t, p) { if (!VIEJA) return; if (!(F1_SOL > 0) || c.fin || !f1Puede(c)) return;
  if (!c.f1 && !c.f1Visto) {
    if (t < F1_T) return;
    if (!c.curva2) { if (t <= F1_T_MAX) leeCurva2(c); else { c.f1Visto = "tarde"; vetoF1("tarde"); return; } }
    const k = c.curva2; if (k.estado === "leyendo") { if (t > F1_T_MAX) { c.f1Visto = "tarde"; vetoF1("tarde"); } return; }
    if (k.estado !== "ok") { c.f1Visto = "sin curva"; vetoF1("sinCurva"); return; }
    const x = k.rasgos, n = c.nac || {}; const top1 = +n.top1;
    if (esBot(x)) { c.f1Visto = `puro bot (${x.compradores} compradores, 0 ventas, ${x.b0} SOL en el bloque 0)`; vetoF1("bot"); return; }   // [25-oct]
    const ok = x.vendedores <= F1_VEND && top1 > F1_TOP1 && x.creadorSol != null && x.creadorSol > F1_CREADOR;
    if (!ok) { c.f1Visto = `no es F1 (vendedores ${x.vendedores}, mayor ${isFinite(top1) ? top1 : "?"} %, creador ${x.creadorSol ?? "?"} SOL)`; vetoF1("noF1"); return; }
    if (t > F1_T_MAX) { c.f1Visto = "tarde"; vetoF1("tarde"); return; }
    P.f1Tokens = (P.f1Tokens || 0) + 1; f1Abre(c, t, p, 1); log(`[SOLF1] sym=${c.sym} mint=${c.mint} esF1 vendedores=${x.vendedores} mayor=${top1}% creadorSol=${x.creadorSol}`); return; }
  if (!c.f1) return;
  const pr = 1 + p / 100;
  if (F1_ESC > 0 && !c.f1.esc && t <= F1_ESC_T && pr >= F1_ESC) { c.f1.esc = true; f1Abre(c, t, p, 2); }   // la escalera: una vez, al cruzar ×F1_ESC
  for (const l of c.f1.lotes) { if (l.tx != null) { f1Valora(c, l, false); continue; }
    if (l.pe == null) { if (t < l.te + RETRASO_S) continue; l.pe = precioEnPts(c.puntos, l.te + RETRASO_S); if (t <= l.te + RETRASO_S) continue; }   // llena al precio del segundo te+1 (como el banco)
    if (F1_OBJ > 0 && pr >= l.pe * F1_OBJ) { l.tx = t; l.por = "objetivo"; } else if (F1_STOP > 0 && pr <= l.pe * (1 - F1_STOP)) { l.tx = t; l.por = "stop"; } else if (F1_RELOJ > 0 && t - l.te >= F1_RELOJ) { l.tx = t; l.por = "tiempo"; }
    if (l.tx != null) f1Valora(c, l, false); } }
function f1Valora(c, l, forzar) { if (!l || l.tx == null || l.hecho) return; const P0 = c.puntos; const tUlt = P0.length ? P0[P0.length - 1].t : 0; if (!forzar && tUlt < l.tx + RETRASO_S) return;
  l.hecho = true; const v = lote2Opera(P0, c.precioIni, l.te, l.tx, l.x); l.pe = l.pe ?? v.pe; l.verdad = v.pnl;
  P.f1 = (P.f1 || 0) + v.pnl; P.f1N = (P.f1N || 0) + 1; if (v.pnl > 0) P.f1Gan = (P.f1Gan || 0) + 1; P.f1Abiertas = Math.max(0, (P.f1Abiertas || 0) - 1);
  alGrafico(v.pnl, "f1"); apuntaSuma(c, "f1", v.pnl);
  log(`[SOLF1] sym=${c.sym} mint=${c.mint} cierra lote=${l.cual} motivo=${l.por} dentro=${Math.round(l.tx - l.te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} sol=${l.x} verdad=${v.pnl.toFixed(4)}SOL acum_f1=${P.f1.toFixed(3)}SOL`); }
function f1Cierra(c) { if (!c.f1) return; for (const l of c.f1.lotes) { if (l.hecho) continue; if (l.tx == null && c.puntos.length) { l.tx = Math.max(l.te + RETRASO_S, c.puntos[c.puntos.length - 1].t); l.por = "fin"; } f1Valora(c, l, true); } }
function f1Txt() { const V = P.f1Vetos || {}; return `F1 + escalera (${F1_SOL} SOL en papel: la familia F1 de antes de migrar, a los ${F1_T}-${F1_T_MAX} s + otro lote al ×${F1_ESC} antes de ${F1_ESC_T} s; cada lote al ×${F1_OBJ}, −${Math.round(100 * F1_STOP)} % o ${F1_RELOJ} s): ${P.f1Tokens || 0} tokens · abiertos ${P.f1Abiertas || 0} · cerrados ${P.f1N || 0} (${P.f1Gan || 0} ganados) · de verdad ${(P.f1 || 0) >= 0 ? "+" : ""}${(P.f1 || 0).toFixed(3)} SOL · no entraron: no es F1 ${V.noF1 || 0}, 🤖 bots ${V.bot || 0}, tarde ${V.tarde || 0}, sin curva ${V.sinCurva || 0}`; }
// ═══ [18-oct, noche] EL 3er LOTE: AL MOMENTUM (papel) · Tony: «prepáralo todo» ═══
//  Lo que hacen las carteras que ganan en la piscina (GoXL33/HkUarW): no entrar a un segundo fijo sino cuando está entrando dinero. En la página (sim.py
//  sobre Helius, 4.550 tokens 3-17 oct): entrar en [10-120] s cuando en los últimos 10 s han entrado ≥ 20 SOL netos de carteras normales, con el corte,
//  salir al ×1,5 sobre el precio de llenado o a los 270 s: lote 0,5 → 334 ops +19,4 SOL (65 % ganan, 11/14 días, peor −0,2; 3-9 +13,5 · 10-14 +5,7 ·
//  15-17 +0,3), independiente del 2º lote (275 de 334 fuera de él). El server ve ~57 % del SOL y no distingue carteras (NUEVO/vivo/lote3_server.py sobre
//  los 420 tokens con ptx del 14 al 18-oct: umbrales 12-20 cerca de cero, 5 días no bastan para elegir) → se llevan VARIOS UMBRALES A LA VEZ
//  (LOTE3_UMBRALES, de serie 12,16,20), cada uno con su cuenta, y lo vivo decide. Flujo = suma del SOL neto de los puntos (s: entra − sale, todas las
//  carteras) de los últimos LOTE3_VENTANA s. Una operación por umbral y token, decidida en el punto en que el flujo llega al umbral (llena RETRASO_S después),
//  sale al ×LOTE3_OBJ sobre su precio de llenado o a los LOTE3_RELOJ s. [SOLLOTE3] abre/cierra · «3er lote» en [SALUD]. De serie apagado (LOTE3_SOL=0).
const LOTE3_SOL = +(process.env.LOTE3_SOL || 0), LOTE3_UMBRALES = (process.env.LOTE3_UMBRALES || "12,16,20").split(",").map(Number).filter(x => x > 0);
const LOTE3_DESDE = +(process.env.LOTE3_DESDE || 10), LOTE3_HASTA = +(process.env.LOTE3_HASTA || 120), LOTE3_VENTANA = +(process.env.LOTE3_VENTANA || 10), LOTE3_OBJ = +(process.env.LOTE3_OBJ || 1.5), LOTE3_RELOJ = +(process.env.LOTE3_RELOJ || 270);
function lote3Flujo(c, t) { let s = 0; for (let i = c.puntos.length - 1; i >= 0; i--) { const q = c.puntos[i]; if (q.t <= t - LOTE3_VENTANA) break; s += q.s || 0; } return s; }
function lote3Mira(c, t, p) { if (!VIEJA) return; if (!(LOTE3_SOL > 0) || c.fin || c.veto || !c.rec) return; const pr = 1 + p / 100; const L = c.lote3 || (c.lote3 = {}); let flujo = null;
  for (const u of LOTE3_UMBRALES) { const l = L[u];
    if (!l) { if (t < LOTE3_DESDE || t > LOTE3_HASTA) continue; if (flujo == null) flujo = lote3Flujo(c, t); if (flujo < u) continue;
      L[u] = { te: t, pe: null, x: LOTE3_SOL, flujo: +flujo.toFixed(2), u }; P.lote3Abiertas = (P.lote3Abiertas || 0) + 1;
      log(`[SOLLOTE3] sym=${c.sym} mint=${c.mint} umbral=${u} abre t=${t.toFixed(1)} flujo=${flujo.toFixed(2)}SOL p=${pr.toFixed(4)} lote=${LOTE3_SOL}`); continue; }
    if (l.tx != null) { lote3Valora(c, l, false); continue; }
    if (l.pe == null) { if (t < l.te + RETRASO_S) continue; l.pe = precioEnPts(c.puntos, l.te + RETRASO_S); if (t <= l.te + RETRASO_S) continue; }   // llena al precio del segundo te+1 (como el banco); el punto de ese segundo no es candidato a salir, el siguiente sí
    if (LOTE3_OBJ > 0 && pr >= l.pe * LOTE3_OBJ) { l.tx = t; l.por = "objetivo"; } else if (LOTE3_RELOJ > 0 && t - l.te >= LOTE3_RELOJ) { l.tx = t; l.por = "tiempo"; }
    if (l.tx != null) lote3Valora(c, l, false); } }
function lote3Valora(c, l, forzar) { if (!l || l.tx == null || l.hecho) return; const P0 = c.puntos; const tUlt = P0.length ? P0[P0.length - 1].t : 0; if (!forzar && tUlt < l.tx + RETRASO_S) return;
  l.hecho = true; const v = lote2Opera(P0, c.precioIni, l.te, l.tx, l.x); const A = P.lote3 || (P.lote3 = {}); const a = A[l.u] || (A[l.u] = { n: 0, gan: 0, pnl: 0 }); a.n++; if (v.pnl > 0) a.gan++; a.pnl += v.pnl; P.lote3Abiertas = Math.max(0, (P.lote3Abiertas || 0) - 1); l.verdad = v.pnl;
  alGrafico(v.pnl, "3"); apuntaSuma(c, "l3", v.pnl);   // [23-oct] al panel
  log(`[SOLLOTE3] sym=${c.sym} mint=${c.mint} umbral=${l.u} cierra motivo=${l.por} te=${l.te.toFixed(1)} dentro=${Math.round(l.tx - l.te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} flujo=${l.flujo} lote=${l.x} verdad=${v.pnl.toFixed(4)}SOL acum_umbral=${a.pnl.toFixed(3)}SOL n=${a.n}`); }
function lote3Cierra(c) { if (!c.lote3) return; for (const l of Object.values(c.lote3)) { if (l.hecho) continue; if (l.tx == null && c.puntos.length) { l.tx = Math.max(l.te + RETRASO_S, c.puntos[c.puntos.length - 1].t); l.por = "fin"; } lote3Valora(c, l, true); } }
const lote3Txt = () => { const A = P.lote3 || {}; return LOTE3_UMBRALES.map(u => { const a = A[u] || { n: 0, gan: 0, pnl: 0 }; return `≥${u}: ${a.n} ops (${a.gan} ganadas) ${a.pnl >= 0 ? "+" : ""}${a.pnl.toFixed(3)}`; }).join(" · "); };
// ═══ [23-oct] EL CAZADOR (papel) · Tony: «pon en el server la de hoy + cazador y lánzalo» ═══
//  Cuando el 2º lote ya está dentro, si el token llega a ×2 sobre el precio de migrar y siguen entrando SOL netos, compra CAZA_SOL repartido en mini-lotes,
//  uno por combinación probada (las 10 más parejas del 3-13, NUEVO/cazador/tarde_congelada.json, sin el filtro al nacer): entra en el primer punto en
//  [10, hasta] s con el precio ≥ ×X y los SOL netos de los últimos W s ≥ F (como el flujo del 3er lote: la s de los puntos con t > t−W); sale cuando el
//  precio cae `trail` desde su máximo desde que llenó, cuando los SOL netos de los últimos 30 s llegan a −G (desde 30 s después de comprar) o a los H s, y
//  si la cámara se cierra antes, al final. OJO: la prueba (cazador/sin_filtro.py: +12,67 en 54 tokens) tenía una FUGA: el flujo iba en tramos de 5 s (15 s
//  desde los 15 min) y cada tramo sumaba ya lo de sus segundos siguientes → la salida por ventas veía hasta 4-14 s del futuro (cazador/caza_diag3.js: con
//  la fuga se reproduce la prueba, +6,80 / +6,75; sin ella +3,6). Con ESTE código sobre las curvas del server (cazador/caza_vivo.js + final.py, 14 → 23-oct,
//  sin bundles): +4,59 SOL en 48 tokens, sin las 3 mejores −2,39, 5 de 11 tandas en verde → en papel, para verlo en vivo; no pasa los criterios.
//  [SOLCAZA] abre/cierra · «cazador» en [SALUD].
const CAZA_SOL = +(process.env.CAZA_SOL ?? 1);
const CAZA_COMBOS = [   // W s · F SOL netos · ×X · hasta s · trail · G SOL de ventas netas en 30 s (null = sin esa salida) · H s
  { W: 60, F: 30, X: 2, hasta: 600, trail: 0.6, G: 30, H: 3600 }, { W: 60, F: 30, X: 2, hasta: 1800, trail: 0.6, G: 30, H: 3600 },
  { W: 30, F: 10, X: 2, hasta: 1800, trail: 0.6, G: 30, H: 3600 }, { W: 60, F: 30, X: 2, hasta: 600, trail: 0.6, G: 30, H: 1800 },
  { W: 60, F: 30, X: 2, hasta: 1800, trail: 0.6, G: 30, H: 1800 }, { W: 60, F: 10, X: 2, hasta: 1800, trail: 0.6, G: 30, H: 3600 },
  { W: 30, F: 30, X: 2, hasta: 600, trail: 0.6, G: 30, H: 1800 }, { W: 30, F: 10, X: 2, hasta: 1800, trail: 0.6, G: 30, H: 1800 },
  { W: 60, F: 30, X: 2, hasta: 1800, trail: 0.6, G: null, H: 600 }, { W: 60, F: 30, X: 2, hasta: 1800, trail: 0.4, G: 30, H: 3600 }];
function cazaFlujo(c, t, W) { let s = 0; for (let i = c.puntos.length - 1; i >= 0; i--) { const q = c.puntos[i]; if (q.t <= t - W) break; s += q.s || 0; } return s; }
function cazaMira(c, t, p) { if (!VIEJA) return; if (!(CAZA_SOL > 0) || c.fin || t < 10 || !lotesPuede(c)) return; const pr = 1 + p / 100; const fl = {}; const flujo = (W) => fl[W] ?? (fl[W] = cazaFlujo(c, t, W));
  for (let i = 0; i < CAZA_COMBOS.length; i++) { const k = CAZA_COMBOS[i]; const l = c.caza && c.caza[i];
    if (!l) { if (t > k.hasta || pr < k.X || flujo(k.W) < k.F) continue; const L = c.caza || (c.caza = []);
      // la PRIMERA vez que se cumple: si el 2º lote aún no está dentro, esta combinación ya no entra en este token (así se probó: «confirmado por Hoy»)
      if (!(c.lote2 && c.lote2.te < t)) { L[i] = { i, te: t, hecho: true, sinConfirmar: true }; continue; }
      L[i] = { i, te: t, pe: null, pk: null, x: CAZA_SOL / CAZA_COMBOS.length, flujo: +flujo(k.W).toFixed(2) }; P.cazaAbiertas = (P.cazaAbiertas || 0) + 1;
      if (!c.cazaContado) { c.cazaContado = true; P.cazaTokens = (P.cazaTokens || 0) + 1; }
      log(`[SOLCAZA] sym=${c.sym} mint=${c.mint} combo=${i + 1} abre t=${t.toFixed(1)} flujo${k.W}=${flujo(k.W).toFixed(2)}SOL p=${pr.toFixed(4)} lote2=${Math.round(c.lote2.te)}s lote=${L[i].x}`); continue; }
    if (l.hecho) continue;
    if (l.tx != null) { cazaValora(c, l, false); continue; }
    if (l.pe == null) { if (t < l.te + RETRASO_S) continue; l.pe = precioEnPts(c.puntos, l.te + RETRASO_S); l.pk = l.pe; if (t <= l.te + RETRASO_S) continue; }   // llena en te+1 (como el banco); ese punto no es candidato a salir
    if (pr > l.pk) l.pk = pr;
    if (pr <= l.pk * (1 - k.trail)) { l.tx = t; l.por = "cae"; } else if (k.G != null && t >= l.te + 30 && flujo(30) <= -k.G) { l.tx = t; l.por = "ventas"; } else if (t - l.te >= k.H) { l.tx = t; l.por = "tiempo"; }
    if (l.tx != null) cazaValora(c, l, false); } }
function cazaValora(c, l, forzar) { if (!l || l.tx == null || l.hecho) return; const P0 = c.puntos; const tUlt = P0.length ? P0[P0.length - 1].t : 0; if (!forzar && tUlt < l.tx + RETRASO_S) return;
  l.hecho = true; const v = lote2Opera(P0, c.precioIni, l.te, l.tx, l.x); const A = P.caza || (P.caza = { n: 0, gan: 0, pnl: 0 }); A.n++; if (v.pnl > 0) A.gan++; A.pnl += v.pnl; P.cazaAbiertas = Math.max(0, (P.cazaAbiertas || 0) - 1); l.verdad = v.pnl;
  alGrafico(v.pnl, "caza"); apuntaSuma(c, "caza", v.pnl);
  log(`[SOLCAZA] sym=${c.sym} mint=${c.mint} combo=${l.i + 1} cierra motivo=${l.por} te=${l.te.toFixed(1)} dentro=${Math.round(l.tx - l.te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} maximo=${(l.pk || v.pe).toFixed(4)} flujo=${l.flujo} lote=${l.x} verdad=${v.pnl.toFixed(4)}SOL acum_caza=${A.pnl.toFixed(3)}SOL n=${A.n}`); }
function cazaCierra(c) { if (!c.caza) return; for (const l of c.caza) { if (!l || l.hecho) continue; if (l.tx == null && c.puntos.length) { l.tx = Math.max(l.te + RETRASO_S, c.puntos[c.puntos.length - 1].t); l.por = "fin"; } cazaValora(c, l, true); } }
const cazaTxt = () => { const A = P.caza || { n: 0, gan: 0, pnl: 0 }; return `${P.cazaTokens || 0} tokens · ${A.n} mini-lotes cerrados (${A.gan} ganados) · abiertos ${P.cazaAbiertas || 0} · de verdad ${A.pnl >= 0 ? "+" : ""}${A.pnl.toFixed(3)} SOL`; };
const NAC_ESPERA_S = +(process.env.NAC_ESPERA_S || 10), VETO_BALLENA = process.env.VETO_BALLENA !== "0";
const VETO_BUNDLE = process.env.VETO_BUNDLE !== "0", VETO_SALTO = +(process.env.VETO_SALTO || 2), NAC_REINTENTO_MS = +(process.env.NAC_REINTENTO_MS || 2000);   // [13-oct]
const GRABA_VETADAS = process.env.GRABA_VETADAS === "1", GRABA_MUESTRA = +(process.env.GRABA_MUESTRA ?? 20);   // [13-oct] las ballenas y bundles vetados no se graban (1 de cada 20 sí)
// [13-oct] no comprar si a los 3 s el precio de verdad ya está un X % por debajo del de migrar (de serie 2; «no» = comprar siempre; 0 = en cuanto esté por debajo)
const NO_COMPRA_SI_CAE = (() => { const v = String(process.env.NO_COMPRA_SI_CAE ?? "2").trim().replace(",", "."); if (/^(no|off|)$/i.test(v)) return null; return Number.isFinite(+v) && +v >= 0 ? +v : 2; })();
// [16-oct] no comprar si a los 3 s el precio que graba no ha subido al menos un X % sobre el de migrar (de serie apagado: vacío o «no»; 0 = que no esté por debajo)
const NO_COMPRA_SI_NO_SUBE = (() => { const v = String(process.env.NO_COMPRA_SI_NO_SUBE ?? "").trim().replace(",", "."); if (/^(no|off|)$/i.test(v)) return null; return Number.isFinite(+v) && +v >= 0 && +v <= 100 ? +v : null; })();
const PISCINA_MIN = +(process.env.PISCINA_MIN || 100), PISCINA_MAX = +(process.env.PISCINA_MAX || 5000);
const SOLO_PUMPSWAP = process.env.SOLO_PUMPSWAP !== "0";   // [11-oct] de serie solo se operan piscinas de PumpSwap   // [10-oct] SOL de MC al migrar: fuera de [100, 5000] no se opera
const ESTADO_FILE = process.env.ESTADO_FILE || (fs.existsSync("/data") ? "/data/solana_papel.json" : "/tmp/solana_papel.json");
const P = { papel: 0, real: 0, verdad: 0, verdadN: 0, verdadGan: 0, cerradas: 0, ganadas: 0, abiertas: 0, entradas: 0, vetadas: 0, sinNac: 0, porVeto: {}, ultimas: [], desde: Date.now(), porMotivo: {}, maxExpuesto: 0 };
// ═══ [7-oct] EL DIARIO DE TOKENS PARA EL PANEL: cada token con su regla o su veto, dónde entró y salió, y lo que hizo después (36 h, en memoria) ═══
const DIARIO = new Map(), DIARIO_H = 36;
function apunta(c, extra = {}) { let d = DIARIO.get(c.mint); if (!d) { const n = c.nac || {}; d = { mint: c.mint, sym: c.sym, t0: c.t0, ten: n.compradores ?? null, seg: n.seg ?? null, top5: n.top5 ?? null, regla: null, nota: null, veto: null, ops: [], max: null, fin: null, puntos: null }; DIARIO.set(c.mint, d); } Object.assign(d, extra); if (c.sym && d.sym !== c.sym) d.sym = c.sym; return d; }
function resumenCurva(P0) { const n = P0.length; if (!n) return []; const paso = Math.max(1, Math.ceil(n / 240)); const out = []; for (let i = 0; i < n; i += paso) out.push([Math.round(P0[i].t), +P0[i].p.toFixed(1)]); const u = P0[n - 1]; out.push([Math.round(u.t), +u.p.toFixed(1)]); return out; }
setInterval(() => { const lim = Date.now() - DIARIO_H * 3.6e6; for (const [k, d] of DIARIO) if (d.t0 < lim) DIARIO.delete(k); }, 10 * 60e3);
// [7-oct] las cuentas en papel van con el PLAN: si el guardado era de otro plan (o del server viejo), se empieza de cero (lo de antes queda en P.anterior)
const PLAN_ID = PLAN ? "plan:" + PLAN.nombre : "estrategia:" + JSON.stringify(ESTRATEGIA); P.plan = PLAN_ID;
try { const g = JSON.parse(fs.readFileSync(ESTADO_FILE, "utf-8"));
  if (g.plan === PLAN_ID) Object.assign(P, g);
  else { P.anterior = { plan: g.plan || "el server viejo (⭐⭐)", desde: g.desde, hasta: Date.now(), cerradas: g.cerradas, real: g.real, papel: g.papel, verdad: g.verdad, lote2: g.lote2, lote2N: g.lote2N, lote3: g.lote3, caza: g.caza }; console.log(`📊 cuentas en papel NUEVAS para «${PLAN ? PLAN.nombre : "ESTRATEGIA"}» · las de antes (${P.anterior.plan}: ${g.cerradas || 0} cerradas, real ${(g.real || 0).toFixed(2)} SOL, con las operaciones falsas del server viejo) quedan aparte`); } } catch {}
// [19-oct] al arrancar no hay ninguna cámara abierta: un 2º o 3er lote que se quedó «abierto» porque al server de antes lo mataron sin apagar
//   (SOLFI ≥12, 19-oct 04:39Z, despliegue sin drainingSeconds) ya no se cierra nunca y el contador se quedaba en 1 para siempre
P.lote2Abiertas = 0; P.lote3Abiertas = 0; P.cazaAbiertas = 0; P.f1Abiertas = 0;
// [24-oct] si cambia la regla del 2º lote, sus cuentas en papel empiezan de cero (las de antes quedan en P.lote2Anterior): así se ve la regla nueva sola
{ const firma2 = JSON.stringify([LOTE2_SOL, LOTE2_T, LOTE2_ENTRA, LOTE2_SWAPS, LOTE2_OBJ, LOTE2_RELOJ, LOTE2_P3_MIN, LOTE2_CURVA, LOTE2_RECOMPRA_MAX, VETO_BOT ? [VETO_BOT_COMP, VETO_BOT_B0] : 0].concat(LOTE2_TOP5_MAX > 0 ? [["top5", LOTE2_TOP5_MAX]] : [], LOTE2_VELA_MAX > 0 ? [["vela", LOTE2_VELA_MAX]] : []));
  if (P.lote2Firma !== firma2) { if (P.lote2N) P.lote2Anterior = { firma: P.lote2Firma || "antes del 24-oct (100 · 120 · ×2)", hasta: Date.now(), lote2: P.lote2 || 0, lote2N: P.lote2N || 0, lote2Gan: P.lote2Gan || 0 };
    Object.assign(P, { lote2: 0, lote2N: 0, lote2Gan: 0, lote2Con1: 0, lote2Vetos: {}, lote2Firma: firma2, lote2Desde: Date.now() });
    console.log(`📊 2º lote: regla nueva → sus cuentas en papel empiezan de cero${P.lote2Anterior ? ` (las de antes: ${P.lote2Anterior.lote2N} cerradas, ${(P.lote2Anterior.lote2 >= 0 ? "+" : "") + P.lote2Anterior.lote2.toFixed(3)} SOL, quedan en P.lote2Anterior)` : ""}`); } }
// ═══ [7-dic] LA ESTRATEGIA «FINO · MEDIO · ANCHO», EN PAPEL (estrategia.js; Tony: «lo tienes que programar tú») ═══
//  Compra un token que PASA LAS 16 NORMAS y tiene alguna señal: creador ≥ 2 % · historia caliente (otro de la misma historia migró en los 10 min de antes)
//  · buena cartera (puesto ≥ 80 de 100). fino = (creador o historia) y puesto ≥ 40 · medio = creador o historia · ancho = cualquiera de las tres.
//  Todo sale de la curva de bonos leída al migrar: Helius la da «finalized» a los ~20 s, así que se decide hacia los 25-40 s (ESTR_CURVA_T, 20).
//  Vende todo ESTR_DENTRO_S (296) s después de comprar. Las cuentas, con la piscina de verdad (lote2Opera), a ESTR_SOL (1). SOLO PAPEL: no manda órdenes.
//  ESTR_NIVEL (ancho) = con qué nivel abre el papel (cada operación lleva apuntados sus niveles, así que con «ancho» salen las cuentas de los tres).
//  ESTR_LEE: «todas» lee la curva de todos los tokens (≈ 50.000 créditos de Helius al día); «senales» solo la de los que tienen creador ≥ 2 % o historia
//    caliente (≈ 6.000; entonces fino y ancho quedan aproximados: el puesto de cartera necesita todas). De serie: todas durante ESTR_TODAS_H (24) horas
//    (Tony, 7-dic: «sin límite un día entero, y vemos el gasto») y después solo señales, hasta que se decida. ESTR=0 la apaga entera.
//  Líneas: [SOLESTR] (una por token leído, y otra al cerrar la operación) y [SOLESTRSALUD] cada 10 min. Rutas: /estrategia y /estrategia.json.
const ESTR_ON = process.env.ESTR !== "0";
const ESTR_NIVEL = ["fino", "medio", "ancho"].includes(String(process.env.ESTR_NIVEL || "").trim().toLowerCase()) ? String(process.env.ESTR_NIVEL).trim().toLowerCase() : "ancho";
const ESTR_SOL = numEnv("ESTR_SOL", 1), ESTR_DENTRO_S = numEnv("ESTR_DENTRO_S", 296), ESTR_CURVA_T = numEnv("ESTR_CURVA_T", 20), ESTR_MAX_T = numEnv("ESTR_MAX_T", 90), ESTR_TODAS_H = numEnv("ESTR_TODAS_H", 24);
// [12-dic] las normas nuevas y «lo de solo cartera, solo con símbolo repetido» mandan en lo que se compra · [13-dic] Tony: «ancho B y C elijo» → de serie solo B y C
//   (ESTR_NUEVAS: "0" ninguna, "1" las tres, o las letras: "B,C"; ESTR_SIMREP: "1" para volver a poner lo del símbolo). La A y la del símbolo se siguen apuntando en el registro.
const ESTR_NUEVAS_SET = (() => { const v = String(process.env.ESTR_NUEVAS ?? "B,C").trim().toUpperCase(); if (v === "0" || v === "NO") return new Set(); if (v === "1" || v === "SI" || v === "SÍ") return new Set(["A", "B", "C"]); return new Set(v.split(/[^A-Z]+/).filter(x => ["A", "B", "C"].includes(x))); })();
const ESTR_NUEVAS = ESTR_NUEVAS_SET.size > 0, ESTR_SIMREP = process.env.ESTR_SIMREP === "1";
const ESTR_CFG = ([...ESTR_NUEVAS_SET].sort().join("+") || "sin normas nuevas") + (ESTR_SIMREP ? " + símbolo" : "");
const ESTR_LEE = String(process.env.ESTR_LEE || "").trim().toLowerCase();
const ESTR_FICHERO = process.env.ESTR_FICHERO || (fs.existsSync("/data") ? "/data/estrategia_estado.txt.gz" : "/tmp/estrategia_estado.txt.gz");
let ESTR = null; if (ESTR_ON) { try { ESTR = ESTRM.crea({ fichero: ESTR_FICHERO, semilla: path.join(DIR, "estrategia_semilla.txt.gz"), simbolos: path.join(DIR, "simbolos_semilla.json"), log: (m) => console.log(m) }); } catch (e) { console.log(`⚠️ la estrategia no arranca (${e && e.message}): el server sigue grabando sin ella`); ESTR = null; } }
const CURVAE = CURVAM.crea({ rpcUrl: RPC, topeTx: numEnv("ESTR_CURVA_TOPE", 20000), porPagina: 500, lectores: 4, maxMs: 60000 });
const estrNuevo = () => ({ desde: Date.now(), todasDesde: Date.now(), vistos: 0, noLeidas: 0, leidas: 0, sinCurva: 0, incompletas: 0, pasan: 0, porNorma: {}, parados: 0, senales: { creador: 0, historia: 0, cartera: 0 }, sinSenal: 0, tarde: 0, abiertas: 0, creditos: 0, tDec: [],
  niveles: { fino: { n: 0, gan: 0, pnl: 0 }, medio: { n: 0, gan: 0, pnl: 0 }, ancho: { n: 0, gan: 0, pnl: 0 } }, ultimas: [] });
P.estr = P.estr && P.estr.niveles ? P.estr : estrNuevo(); P.estr.abiertas = 0; if (P.estr.emp) P.estr.emp.abiertas = 0; if (P.estr.vf) { P.estr.vf.abiertas = 0; P.estr.vf.corriendo = 0; } if (P.estr.n3) { P.estr.n3.abiertas = 0; P.estr.n3.corriendo = 0; }   // [26-dic] las abiertas de A-B-C tampoco sobreviven a un reinicio (antes se quedaban contadas)
// [24-dic] TODAS LAS CUENTAS EN PAPEL A CERO A LA VEZ (Tony: «sí»): para compararlas desde el mismo día y la misma hora. Se hace UNA vez (la primera vez que arranca con este
//   REINICIO_ID; REINICIO_ID=0 lo deja como estaba). Antes de borrar nada guarda una copia entera de las cuentas (estrategia y premigración) en el disco, en copia_cuentas_<id>.json.gz;
//   si la copia no se puede guardar, NO se reinicia. No toca nada de dinero de verdad (la cartera, su cuadre y sus topes siguen igual) ni lo que el server necesita para decidir:
//   las notas y el puesto de las carteras (van en su propio fichero), las listas de carteras de las familias lentas, los nombres ya vistos y vetados, los créditos gastados hoy
//   y la ventana de «leer todas las curvas» (no se vuelve a abrir).
const REINICIO_ID = String(process.env.REINICIO_ID ?? "2026-12-24").trim();
if (REINICIO_ID && REINICIO_ID !== "0" && !(P.reinicio && P.reinicio.id === REINICIO_ID)) { try {
    const t = Date.now(), vE = P.estr, vA = P.antes && P.antes.niveles ? P.antes : null, f = path.join(fs.existsSync("/data") ? "/data" : "/tmp", `copia_cuentas_${REINICIO_ID.replace(/[^\w-]/g, "_")}.json.gz`);
    fs.writeFileSync(f, zlib.gzipSync(JSON.stringify({ t, estr: vE, antes: vA }))); const copia = JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString("utf-8")); if (!copia || !copia.estr || !copia.estr.niveles) throw new Error("la copia no se lee bien");
    const nE = estrNuevo(); nE.desde = t; nE.todasDesde = vE.todasDesde || 0; nE.tDec = vE.tDec || []; nE.normasDesde = t; if (vE.cfg) nE.cfg = vE.cfg; if (vE.realN) { nE.realN = vE.realN; nE.realModelo = vE.realModelo; } if (vE.vf && vE.vf.hist) nE.vfHist = vE.vf.hist;
    P.estr = nE; if (vA) P.antes = { veto: { lista: (vA.veto && vA.veto.lista) || [] }, nv: { nombres: (vA.nv && vA.nv.nombres) || {} }, _dia: vA.dia || "", _cred: vA.creditosHoy || 0, _creditos: vA.creditos || 0 };
    P.reinicio = { id: REINICIO_ID, t, copia: f };
    const q = (o) => o ? `${o.n} · ${o.pnl >= 0 ? "+" : ""}${(+o.pnl).toFixed(3)}` : "-";
    console.log(`🧹 [SOLREINICIO] todas las cuentas en papel a cero desde ${new Date(t).toLocaleString("es-ES", { timeZone: "Europe/Madrid" })} · copia de lo de antes en ${f} · estrategia: fino ${q(vE.niveles.fino)} · medio ${q(vE.niveles.medio)} · ancho ${q(vE.niveles.ancho)}${vA ? ` · premigración: fino ${q(vA.niveles.fino)} · medio ${q(vA.niveles.medio)} · ancho ${q(vA.niveles.ancho)} · fábrica ${q(vA.fab)} · cinco ${q(vA.n5)} · cortadas ${q(vA.cort)}` : ""}`);
  } catch (e) { console.log(`⚠️ [SOLREINICIO] no se reinician las cuentas (${e && e.message}): siguen como estaban`); } }
// [12-dic] al empezar a mandar las normas nuevas, las tres cuentas empiezan de cero para verlas solas; lo de antes queda guardado en P.estr.antesNormas
if ((ESTR_NUEVAS || ESTR_SIMREP) && !P.estr.normasDesde) { const E = P.estr; E.antesNormas = { desde: E.desde, hasta: Date.now(), niveles: JSON.parse(JSON.stringify(E.niveles)) }; E.niveles = estrNuevo().niveles; E.normasDesde = Date.now(); delete E.alt; }
// [13-dic] al cambiar de configuración, las tres cuentas vuelven a empezar de cero; las de antes se guardan en P.estr.cfgs (la del 12-dic era «A+B+C + símbolo»)
{ const E = P.estr; const prev = E.cfg || (E.normasDesde ? "A+B+C + símbolo" : null);
  if (prev !== ESTR_CFG) { if (prev) { E.cfgs = E.cfgs || []; E.cfgs.unshift({ cfg: prev, desde: E.normasDesde || E.desde, hasta: Date.now(), niveles: JSON.parse(JSON.stringify(E.niveles)) }); E.niveles = estrNuevo().niveles; E.normasDesde = Date.now(); } E.cfg = ESTR_CFG; } }
const estrTodas = () => ESTR_LEE === "todas" || (ESTR_LEE !== "senales" && ESTR_LEE !== "señales" && Date.now() - (P.estr.todasDesde || 0) < ESTR_TODAS_H * 3600e3);
// 1) en cuanto el token pasa el veto de ballenas y bundles (se va a grabar): la historia, el creador, y a leer su curva cuando esté «finalized»
function estrEmpieza(c) { try { estrEmpieza0(c); } catch (e) { S.errores++; log(`⚠️ estrategia (inicio) ${c.sym}: ${e && e.message}`); } }   // pase lo que pase aquí, la grabación sigue
function estrEmpieza0(c) { if (!ESTR || c.estr || c.fin) return; const n = c.nac || {}, E = P.estr; E.vistos++;
  let h = { caliente: false, hace: null, con: null }; try { h = ESTR.historia(c.mint, c.t0 / 1000, c.sym, c.asset && c.asset.nombre); } catch (e) { S.errores++; }
  let sr = false; try { sr = !!ESTR.simbolo(c.sym).repetido; } catch (e) { S.errores++; }   // [12-dic] ¿el símbolo ya había migrado? (solo se apunta)
  c.estr = { creador: (+n.creadorPct || 0) >= 1.991, hist: h, simRep: sr, estado: "espera" };
  if (!(estrTodas() || c.estr.creador || h.caliente)) { c.estr.estado = "sin leer"; E.noLeidas++; return; }
  if (PAR && n.txsCurvaTope && c.firmaVieja) c.estr.cuenta = estrCuenta(c).catch(() => null);   // [26-dic] mientras se espera: ¿cabe la curva entera en la lectura normal?
  c.estr.timer = setTimeout(() => estrLee(c, 0), Math.max(0, ESTR_CURVA_T * 1000 - (Date.now() - c.t0))); }
// [20-dic] LAS CURVAS LEÍDAS SE GUARDAN (Tony: «el server no lo guarda… siempre estamos gastando el doble»): las filas que el server ya ha pagado
//   (al 75 % y al migrar; también la relectura limpia) van al volumen, carpeta leidas/, y se bajan con lo demás (/rescate/f/leidas/…). No gasta créditos.
const GUARDA_LEIDAS = process.env.GUARDA_LEIDAS !== "0"; const LEIDAS_COLS = ["slot", "idx", "bt", "w", "lado", "sol", "tok", "rs", "rt"];
function guardaLeida(mint, que, r, mas) { try { if (!GUARDA_LEIDAS || !RESC || !RESC.guarda || !mint || !r || !r.filas || !r.filas.length) return;
    RESC.guarda("leidas", `${mint}.${que}.json.gz`, { mint, que, t: Date.now(), sitio: r.sitio || null, creacionBt: r.creacionBt ?? null, cortada: !!r.cortada, limpia: !!r.limpia, n: r.n ?? r.filas.length, creditos: r.creditos ?? null, ...(mas || {}), cols: LEIDAS_COLS, rows: r.filas.map(f => [f.slot, f.idx, f.bt, f.w, f.lado, f.sol, f.tok, f.rs, f.rt]) }); } catch (e) {} }
function estrLee(c, intento) { if (c.fin || !c.estr) return; c.estr.estado = "leyendo"; const n = c.nac || {};
  const d = { tMig: c.t0 / 1000, seg: n.seg ?? null, tope: !!n.txsCurvaTope, firma: c.firma || null, creador: c.creador || null, conFilas: true };
  (n.txsCurvaTope && PAR ? estrLeeTope(c, d) : CURVAE.lee(c.mint, d).then(r => estrRelee(c, r)))
    .then(r => { guardaLeida(c.mint, r && r.rescatada ? "migL" : "mig", r, { t0: c.t0, sym: c.sym }); try { estrDecide(c, r || { estado: "error" }, intento); } catch (e) { S.errores++; c.estr.estado = "error"; log(`⚠️ estrategia ${c.sym}: ${e && e.message}`); } try { estrCompara(c, r); } catch (e) {} })
    .catch(e => { c.estr.estado = "error"; log(`⚠️ estrategia (curva) ${c.sym}: ${e && e.message}`); }); }
// [19-dic] CURVAS CORTADAS (Tony: «sí»): si la lectura normal llega al tope, se vuelve a leer «limpia» (por la cuenta de la curva y solo lo que mueve el token). Si sale entera, se decide con ella,
//   pero SOLO EN PAPEL (cuenta «cortada»): la cartera de verdad no compra estas todavía. LIMPIA=0 lo apaga.
const LIMPIA = process.env.LIMPIA !== "0", LIMPIA_MUESTRA = numEnv("LIMPIA_MUESTRA", 0.1), CAL_B60 = numEnv("CAL_B60", 84), CLON_MODAL = numEnv("CLON_MODAL", 0.16), L2_SUBE = numEnv("L2P_SUBE", 1.05);
function estrLimpia() { const E = P.estr; if (!E.limpia || E.limpia.rel == null) E.limpia = { desde: Date.now(), rel: 0, relOk: 0, relCr: 0, cmp: 0, igual: 0, cr: 0, crL: 0, tx: 0, txL: 0, faltan: 0 }; return E.limpia; }
const leeLimpia = (c, r) => { const n = c.nac || {}; return CURVAE.lee(c.mint, { tMig: c.t0 / 1000, seg: n.seg ?? null, tope: !!n.txsCurvaTope, firma: c.firma || null, creador: c.creador || null, conFilas: true, limpia: true, pda: r.sitio, creacionBt: r.creacionBt }); };
async function estrRelee(c, r) { if (!LIMPIA || !r || r.estado !== "ok" || !r.cortada || !r.sitio || !c.estr || c.fin) return r; const L = estrLimpia(); L.rel++;
  try { const r2 = await leeLimpia(c, r); P.estr.creditos += (r2 && r2.creditos) || 0; L.relCr += (r2 && r2.creditos) || 0;
    const bien = r2 && r2.estado === "ok" && !r2.cortada && r2.filas && r2.filas.some(x => x.lado === 2);
    log(`[SOLLIMPIA] relee sym=${c.sym} mint=${c.mint} tx=${r.n} creditos=${r.creditos} → estado=${r2 ? r2.estado : "-"} tx=${r2 ? r2.n ?? 0 : 0} cortada=${r2 && r2.cortada ? 1 : 0} creditos=${r2 ? r2.creditos ?? 0 : 0} ms=${r2 ? r2.ms ?? "-" : "-"} vale=${bien ? 1 : 0}`);
    if (bien) { L.relOk++; return { ...r2, creditos: r.creditos, rescatada: true, n1: r.n, crL: r2.creditos }; } } catch (e) { log(`⚠️ relectura limpia ${c.sym}: ${e && e.message}`); }
  return r; }
// [26-dic] CURVAS CON MUCHAS OPERACIONES: SABER ANTES DE LEER SI VA A SALIR CORTADA (sale de la pregunta de Tony: «¿por qué no mandamos las dos solicitudes a la vez?»).
//   La lectura normal se corta a las ESTR_CURVA_TOPE (20.000) operaciones: gastaba 2.000 créditos para nada y la curva se decidía hacia el segundo 32, tras releerla «limpia».
//   Ahora, en los tokens que llegan al tope de firmas al nacer (≥ 5.000), mientras se espera a los 20 s se sigue contando sus firmas (páginas de 1.000; 1 crédito cada una):
//   · caben (menos de 20.000 válidas): lectura normal, COMO SIEMPRE. De paso la firma más vieja da el creador de verdad.
//   · no caben: ni se pide la normal; se lee solo la limpia (decide hacia el segundo 22 y ahorra los 2.000 créditos). Sigue siendo curva «releída»: solo cuentas en papel.
//   · no dio tiempo a contarlas (más de ESTR_CUENTA_PAG páginas o Helius lento): las dos lecturas a la vez (estrLeePar, abajo).
//   Cada lectura normal apunta en [SOLCUENTA] lo contado y lo leído, para comprobar en el registro que cuadran. ESTR_PARALELA=0 lo apaga todo (vuelve a lo de antes).
const CUENTA_PAG = numEnv("ESTR_CUENTA_PAG", 80);
async function estrCuenta(c) { const n = c.nac || {}, t0 = Date.now(), limite = c.t0 + (ESTR_CURVA_T - 1.5) * 1000; let ok = n.txsOk || 0, antes = c.firmaVieja, pag = 0, fin = false, viejo = null, firmas = n.txsCurva || 0;
  while (pag < CUENTA_PAG && ok < ESTR_CURVA_TOPE && Date.now() < limite && !c.fin) { const sigs = await rpc("getSignaturesForAddress", [c.mint, { limit: 1000, before: antes, commitment: "confirmed" }]); pag++; if (!sigs || !sigs.length) { fin = true; break; }
    ok += cuentaOk(sigs, c.t0); firmas += sigs.length; viejo = sigs[sigs.length - 1]; antes = viejo.signature; if (sigs.length < 1000) { fin = true; break; } }
  const k = { ok, firmas, pag, fin, corta: ok >= ESTR_CURVA_TOPE, entera: fin && ok < ESTR_CURVA_TOPE, creador: null, creado: null, ms: 0 };
  if (k.entera && viejo && viejo.signature) { try { const tx = await rpc("getTransaction", [viejo.signature, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: TX_VERSION }]); const k0 = tx?.transaction?.message?.accountKeys?.[0]; k.creador = (typeof k0 === "string" ? k0 : k0?.pubkey) || null; k.creado = viejo.blockTime ?? null; } catch (e) {} }
  k.ms = Date.now() - t0; return k; }
const ESTR_CURVA_TOPE = numEnv("ESTR_CURVA_TOPE", 20000);
async function estrLeeTope(c, d) { const E = P.estr, L = estrLimpia(); let k = null; try { k = c.estr.cuenta ? await c.estr.cuenta : null; } catch (e) { k = null; }
  const cu = k ? `contadas=${k.ok}${k.corta ? "+" : ""} firmas=${k.firmas} paginas=${k.pag} ms=${k.ms} ${k.entera ? "cabe" : k.corta ? "no_cabe" : "sin_acabar"}` : "sin_contar";
  if (k && k.entera) { L.cuEntera = (L.cuEntera || 0) + 1;
    try { if (k.creador) estrCreador(c, { estado: "ok", esCreacion: true, w0: k.creador, sitio: null, de: "firma_mas_vieja" }); else { const ini = await CURVAE.inicio(c.mint, d); E.creditos += ini.creditos || 0; estrCreador(c, ini); } } catch (e) { log(`⚠️ creador de verdad ${c.sym}: ${e && e.message}`); }
    const r = await CURVAE.lee(c.mint, { ...d, creador: c.creador || null }); try { if (r && r.estado === "ok" && !r.cortada && r.filas) estrCreadorCurva(c, r.filas); } catch (e) {}
    log(`[SOLCUENTA] sym=${c.sym} mint=${c.mint} ${cu} → normal: estado=${r ? r.estado : "-"} leidas=${r ? r.n ?? 0 : 0} cortada=${r && r.cortada ? 1 : 0} cuadra=${r && r.n != null ? (Math.abs(r.n - k.ok) <= 2 ? 1 : 0) : "-"} creditos=${r ? r.creditos ?? 0 : 0}`); return estrRelee(c, r); }
  if (k && k.corta && LIMPIA) { L.cuCorta = (L.cuCorta || 0) + 1; const ini = await CURVAE.inicio(c.mint, d); E.creditos += ini.creditos || 0; L.parCr = (L.parCr || 0) + (ini.creditos || 0);
    try { estrCreador(c, ini); } catch (e) { log(`⚠️ creador de verdad ${c.sym}: ${e && e.message}`); }
    if (ini.estado === "ok" && ini.sitio && !c.fin) { let r2 = null; try { r2 = await CURVAE.lee(c.mint, { ...d, creador: c.creador || null, limpia: true, pda: ini.sitio, creacionBt: ini.creacionBt, yaMismo: true }); } catch (e) { r2 = null; }
      E.creditos += (r2 && r2.creditos) || 0; L.relCr += (r2 && r2.creditos) || 0; L.rel++; const bien = !!(r2 && r2.estado === "ok" && !r2.cortada && r2.filas && r2.filas.some(x => x.lado === 2)); if (bien) { L.relOk++; L.ahorro = (L.ahorro || 0) + Math.ceil(ESTR_CURVA_TOPE / 100) * 10; try { estrCreadorCurva(c, r2.filas); } catch (e) {} }
      log(`[SOLCUENTA] sym=${c.sym} mint=${c.mint} ${cu} → solo limpia: estado=${r2 ? r2.estado : "-"} tx=${r2 ? r2.n ?? 0 : 0} cortada=${r2 && r2.cortada ? 1 : 0} creditos=${r2 ? r2.creditos ?? 0 : 0} ms=${r2 ? r2.ms ?? "-" : "-"} vale=${bien ? 1 : 0}`);
      if (r2 && r2.estado === "ok") return { ...r2, creditos: 0, rescatada: true, n1: k.ok + "+(sin_pedir)", crL: r2.creditos }; }   // sin la migración todavía: estrDecide lo reintenta una vez, como siempre
    log(`[SOLCUENTA] sym=${c.sym} mint=${c.mint} ${cu} → la limpia no salió (principio ${ini.estado}): las dos a la vez`); }
  else log(`[SOLCUENTA] sym=${c.sym} mint=${c.mint} ${cu} → las dos a la vez`);
  return estrLeePar(c, d); }
// LAS DOS LECTURAS A LA VEZ (Tony: «¿por qué no mandamos las dos solicitudes a la vez para que no tarden las curvas cortadas?»). Solo en los tokens que llegan al
//   tope de firmas al nacer (≥ 5.000: los únicos que pueden salir cortados). A los 20 s salen a la vez (a) la lectura normal y (b) el principio de la curva (una página de 100
//   operaciones, 10 créditos: da la cuenta de la curva, la hora de creación y el creador de verdad) seguido de la lectura «limpia».
//   · Si la normal acaba ENTERA antes que la limpia, o en los ESTR_PAR_ESPERA_S (3) s siguientes, se decide con la normal, como siempre.
//   · Si no, se decide con la limpia (curva «releída»: solo cuentas en papel, igual que antes) y la normal se deja de leer en ese momento (no sigue gastando).
//   · Si la limpia no vale (aún sin la migración, cortada o error), se espera a la normal y se sigue como siempre.
//   Antes una cortada gastaba 2.000 créditos en la normal y decidía hacia el segundo 32. ESTR_PARALELA=0 lo apaga (vuelve a leer una detrás de otra).
const PAR = process.env.ESTR_PARALELA !== "0", PAR_ESPERA_S = numEnv("ESTR_PAR_ESPERA_S", 3);
async function estrLeePar(c, d) { const E = P.estr, L = estrLimpia(); let deja = false, rN = null; L.par = (L.par || 0) + 1; const t0 = Date.now();
  const pN = CURVAE.lee(c.mint, { ...d, corta: () => deja }).then(r => { rN = r; return r; });
  const ini = await CURVAE.inicio(c.mint, d); E.creditos += ini.creditos || 0; L.parCr = (L.parCr || 0) + (ini.creditos || 0);
  try { estrCreador(c, ini); } catch (e) { log(`⚠️ creador de verdad ${c.sym}: ${e && e.message}`); }
  if (!LIMPIA || ini.estado !== "ok" || !ini.sitio || c.fin) return estrRelee(c, await pN);
  let r2 = null; try { r2 = await CURVAE.lee(c.mint, { ...d, creador: c.creador || null, limpia: true, pda: ini.sitio, creacionBt: ini.creacionBt, yaMismo: true }); } catch (e) { r2 = null; }
  E.creditos += (r2 && r2.creditos) || 0; L.relCr += (r2 && r2.creditos) || 0; L.rel++;
  const bien = !!(r2 && r2.estado === "ok" && !r2.cortada && r2.filas && r2.filas.some(x => x.lado === 2)); if (bien) L.relOk++;
  try { if (bien) estrCreadorCurva(c, r2.filas); } catch (e) {}
  const entera = () => !!(rN && rN.estado === "ok" && !rN.cortada && rN.filas && rN.filas.some(x => x.lado === 2));
  if (bien && !rN && PAR_ESPERA_S > 0) await Promise.race([pN, new Promise(z => setTimeout(z, PAR_ESPERA_S * 1000))]);
  const usa = !bien ? "normal(limpia no vale)" : entera() ? "normal" : "limpia";
  log(`[SOLLIMPIA] a_la_vez sym=${c.sym} mint=${c.mint} inicio=${ini.ms ?? "-"}ms limpia: estado=${r2 ? r2.estado : "-"} tx=${r2 ? r2.n ?? 0 : 0} cortada=${r2 && r2.cortada ? 1 : 0} creditos=${r2 ? r2.creditos ?? 0 : 0} vale=${bien ? 1 : 0} · normal: ${rN ? `acabada tx=${rN.n ?? 0} cortada=${rN.cortada ? 1 : 0} creditos=${rN.creditos ?? 0}` : "leyendo"} · se usa=${usa} ms=${Date.now() - t0}`);
  if (!bien) { const r = await pN; if (r && r.cortada) L.parMal = (L.parMal || 0) + 1; try { if (r && r.estado === "ok" && !r.cortada && r.filas) estrCreadorCurva(c, r.filas); } catch (e) {} return r; }
  if (entera()) { L.parNormal = (L.parNormal || 0) + 1; return rN; }
  L.parLimpia = (L.parLimpia || 0) + 1;
  if (rN) return { ...r2, creditos: rN.creditos || 0, rescatada: true, n1: rN.n ?? null, crL: r2.creditos };   // la normal ya había acabado (cortada o sin migración): sus créditos se suman al decidir, como antes
  deja = true; pN.then(r => { const cr = (r && r.creditos) || 0; E.creditos += cr; L.parCrN = (L.parCrN || 0) + cr; L.parTxN = (L.parTxN || 0) + ((r && r.n) || 0); log(`[SOLLIMPIA] a_la_vez sym=${c.sym} mint=${c.mint} normal dejada con tx=${r ? r.n ?? 0 : 0} creditos=${cr} ms=${r ? r.ms ?? "-" : "-"}`); }).catch(() => {});
  return { ...r2, creditos: 0, rescatada: true, n1: null, crL: r2.creditos }; }
// [26-dic] EL CREADOR DE VERDAD en los tokens con el tope de firmas. Al nacer, «el creador» es quien firma la más vieja de las últimas 5.000 firmas del token: con más de 5.000
//   es un cualquiera, y su % no es el del creador (fallo visto el 25-dic). Aquí se toma quien firma la operación que crea la curva (o, si esa página no llega a la creación,
//   el creador que la premigración leyó de la cuenta de la curva) y su % de los saldos guardados al nacer. Si no se puede saber quién es, la señal «creador» queda en NO.
function estrCreador(c, ini) { const n = c.nac || {}, e = c.estr; if (!e || e.creV) return; let w = ini && ini.estado === "ok" && ini.esCreacion && ini.w0 ? ini.w0 : null, de = (ini && ini.de) || "curva";
  if (!w && ANTES && ini && ini.sitio) { try { const t = ANTES._C.get(ini.sitio); if (t && t.creador) { w = t.creador; de = "premig"; } } catch (err) {} }
  const antes = c.creador || null, pctAntes = n.creadorPct ?? null;
  if (!w) { if (ini && ini.estado === "ok") e.creV = "?"; e.creador = false; log(`[SOLCREADOR] sym=${c.sym} mint=${c.mint} no_se_sabe (la página del principio ${ini ? ini.estado : "-"}${ini && ini.estado === "ok" ? ", no llega a la creación" : ""}) nacimiento=${corto(antes)}/${pctAntes ?? "-"} → señal creador=no`); return; }
  const S0 = c.saldosNac; let pct = null; if (S0) { const a = S0.m.get(w); if (a != null) pct = f2(100 * a / (S0.supply || 1e9)); else if (S0.entero) pct = 0; }
  e.creV = w; e.creDe = de; if (w !== antes) { c.creadorNac = antes; c.creador = w; n.creadorPctNac = pctAntes; }
  if (pct != null) { n.creadorPct = pct; e.creador = pct >= 1.991; e.crePend = false; } else if (w !== antes) { e.crePend = true; e.creador = false; }   // sin saldos enteros: se saca de la curva limpia (estrCreadorCurva)
  delete c.saldosNac;
  log(`[SOLCREADOR] sym=${c.sym} mint=${c.mint} de=${de} nacimiento=${corto(antes)}/${pctAntes ?? "-"} verdad=${corto(w)}/${pct ?? "?"} igual=${w === antes ? 1 : 0} señal_antes=${(+pctAntes || 0) >= 1.991 ? 1 : 0} señal_ahora=${pct == null ? "?" : pct >= 1.991 ? 1 : 0}`); }
// lo que el creador tenía al migrar según la curva (compras menos ventas): solo cuando los saldos del nacimiento no estaban enteros
function estrCreadorCurva(c, filas) { const e = c.estr, n = c.nac || {}; if (!e || !e.crePend || !e.creV || e.creV === "?") return; const tc = DENTROM.tenedoresCurva(filas); if (!tc) return;
  const f0 = filas.filter(r => r.slot != null && r.rt != null).sort((a, b) => (a.slot - b.slot) || ((a.idx || 0) - (b.idx || 0)))[0], enCrear = f0 && f0.tok == null && f0.w === e.creV && f0.rt > 0 && f0.rt < 1e9 ? 1e9 - f0.rt : 0;   // lo que compró en la misma operación que crea la curva (esa fila no trae «tok»)
  const pct = f2(100 * ((tc.pos.get(e.creV) || 0) + enCrear) / 1e9); n.creadorPct = pct; e.creador = pct >= 1.991; e.crePend = false; log(`[SOLCREADOR] sym=${c.sym} mint=${c.mint} de=curva_limpia verdad=${corto(e.creV)}/${pct} señal_ahora=${e.creador ? 1 : 0}`); }
// [19-dic] para saber si la lectura limpia puede ser la principal: en 1 de cada 10 migraciones bien leídas se lee también limpia y se apunta si las normas salen iguales y cuánto cuesta cada una. No decide nada.
function estrCompara(c, r) { if (!LIMPIA || !(LIMPIA_MUESTRA > 0) || !r || r.estado !== "ok" || r.cortada || r.rescatada || !r.sitio || !r.filas || Math.random() >= LIMPIA_MUESTRA) return; const n = c.nac || {};
  leeLimpia(c, r).then(r2 => { const L = estrLimpia(); P.estr.creditos += (r2 && r2.creditos) || 0; if (!r2 || r2.estado !== "ok" || !r2.filas) { log(`[SOLLIMPIA] compara sym=${c.sym} mint=${c.mint} estado=${r2 ? r2.estado : "-"}`); return; }
    const nor = (R) => { const mig = R.filas.find(x => x.lado === 2) || null, x = ESTRM.rasgos(R.filas, { creador: c.creador || null, creacionBt: R.creacionBt, migBt: mig ? mig.bt : Math.round(c.t0 / 1000), migSlot: mig ? mig.slot : null, top1: n.top1, top5: n.top5, nac: n.creadorPct, segNac: n.seg }); return { q: ESTRM.normas(x, false), mig: !!mig, raf: mig ? ESTRM.rafagas(ESTRM.ops(ESTRM.ordena(R.filas), mig.slot)) : null }; };
    const a = nor(r), b = nor(r2), ops = (R) => new Set(R.filas.filter(x => x.lado === 1 || x.lado === -1).map(x => x.sig)), A = ops(r), B = ops(r2); let faltan = 0; for (const k of A) if (!B.has(k)) faltan++;
    const igual = a.q.join("+") === b.q.join("+") && a.mig === b.mig; L.cmp++; if (igual) L.igual++; L.cr += r.creditos || 0; L.crL += r2.creditos || 0; L.tx += r.n || 0; L.txL += r2.n || 0; L.faltan += faltan;
    log(`[SOLLIMPIA] compara sym=${c.sym} mint=${c.mint} tx=${r.n} txL=${r2.n} ops=${A.size} opsL=${B.size} faltan=${faltan} creditos=${r.creditos} creditosL=${r2.creditos} ms=${r.ms} msL=${r2.ms} normas=${a.q.join("+") || "-"} normasL=${b.q.join("+") || "-"} raf=${a.raf ?? "-"} rafL=${b.raf ?? "-"} mig=${a.mig ? 1 : 0}/${b.mig ? 1 : 0} igual=${igual ? 1 : 0} acum=${L.igual}/${L.cmp}`); }).catch(() => {}); }
// compras del mismo tamaño exacto (al céntimo de SOL): la más repetida entre todas las compras de la curva
function modalDe(filas) { const m = new Map(); let n = 0; for (const r of filas) { if (r.lado !== 1 || !(r.sol > 0) || r.sol > 60) continue; n++; const k = Math.round(r.sol * 100) / 100; m.set(k, (m.get(k) || 0) + 1); } if (!n) return null; let mx = 0; for (const v of m.values()) if (v > mx) mx = v; return mx / n; }
// [19-dic] FAMILIAS en papel de lo que la estrategia compra (Tony: «súbelo»): curva CALIENTE (≥ CAL_B60 SOL comprados en sus últimos 60 s) y el resto · compras clonadas (≥ CLON_MODAL) y el resto · historia + caliente
function estrFam() { const E = P.estr, z = () => ({ n: 0, gan: 0, pnl: 0 }); if (!E.fam || !E.fam.cal) E.fam = { desde: Date.now(), cal: z(), noCal: z(), clon: z(), noClon: z(), histCal: z() }; return E.fam; }
// 2) con la curva leída: las 16 normas, las señales, el nivel y, si entra, la operación en papel
function estrDecide(c, r, intento) { const e = c.estr, E = P.estr; if (!e) return; const t = (Date.now() - c.t0) / 1000, n = c.nac || {}; E.creditos += r.creditos || 0;
  const filas = r.filas || []; const mig = filas.find(x => x.lado === 2) || null;
  if ((r.estado !== "ok" || !mig) && intento < 1 && t < 50 && !c.fin) { e.estado = "reintento"; e.timer = setTimeout(() => estrLee(c, intento + 1), 5000); return; }   // aún no estaba entera: una vez más
  const base = `[SOLESTR] sym=${c.sym} mint=${c.mint} t=${t.toFixed(1)}`, cola = ` tx=${r.n ?? 0}${r.cortada ? " cortada=1" : ""}${r.rescatada ? ` rescatada=1 tx1=${r.n1 ?? "dejada"} creditosL=${r.crL ?? 0}` : ""} ms=${r.ms ?? "-"} creditos=${r.creditos ?? 0}`;
  if (r.estado !== "ok") { e.estado = "sin curva"; E.sinCurva++; log(`${base} no=sin_curva estado=${r.estado}${r.err ? " err=" + String(r.err).replace(/\s+/g, "_").slice(0, 80) : ""}${cola}`); return; }
  E.leidas++; const ts = c.t0 / 1000;
  const x = ESTRM.rasgos(filas, { creador: c.creador || null, creacionBt: r.creacionBt, migBt: mig ? mig.bt : Math.round(ts), migSlot: mig ? mig.slot : null, top1: n.top1, top5: n.top5, nac: n.creadorPct, segNac: n.seg });
  const r4 = ESTR.norma4(c.mint, ts, ESTRM.rellenos(filas)); const quita = ESTRM.normas(x, r4.n4); const fiable = !r.cortada && !!mig;
  let nv = []; try { nv = ESTRM.nuevas(x, e.hist ? e.hist.n1h : null); } catch (err) { nv = []; }   // [12-dic] las tres normas candidatas (A compra ≥30 SOL · B ≥400 al final · C ≥2 de la historia en 1 h): SOLO se apuntan, no cambian qué se compra
  const W = fiable ? ESTRM.compradores(filas) : []; const nt = fiable ? ESTR.nota(W) : null; const kol = ANTESM.cuentaKol(W);   // [11-dic noche] kol: cuántos KOL con nombre compraron en la curva (solo se apunta)
  const parado = !(c.puntos.length > 1) || Math.abs(ESTRM.serie(c.puntos, 4)[4] - 1) < 1e-9;   // el precio no se ha movido en los 4 primeros segundos: en las pruebas esos no contaban
  // [7-dic] el impulso: cuánto ha subido el precio en los 5 s anteriores a decidir y en cuántos de esos segundos subió. Solo se apunta: no cambia qué se compra
  let imp = null, impN = null; try { const T = Math.floor(t); if (T >= 5 && c.puntos.length > 1) { const X = ESTRM.serie(c.puntos, T); if (X[T - 5] > 0) { imp = +(X[T] / X[T - 5]).toFixed(4); impN = 0; for (let i = T - 4; i <= T; i++) if (X[i] > X[i - 1] * 1.001) impN++; } } } catch (err) { imp = null; impN = null; }
  e.imp = imp; e.impN = impN;
  let emp = { vc: null, cart: 0 }; try { if (mig) emp = ESTRM.empuje(filas, mig.bt, EMP_S); } catch (err) {}   // [15-dic] el empujón final limpio (últimos 30 s de la curva): solo se apunta y lleva su cuenta en papel
  // [16-dic] TOKEN «VIVO» (Tony: «prepáralo»): cuatro señales de la curva al migrar; SOLO se apunta y lleva sus dos cuentas en papel (vivas / quietas), no cambia qué se compra ni el lote
  let viv = null; try { if (VIVO && mig && fiable) { const tn = ANTESM.tenencias(filas.filter(f => f.lado === 1 || f.lado === -1), c.creador || null); const s1 = emp.cart >= VIVO_CART, s2 = emp.vc != null && emp.vc >= VIVO_VC, s3 = tn.top1 != null && tn.top1 < VIVO_TOP1, s4 = x.cs != null && x.cs < VIVO_SEG; viv = { n: (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0) + (s4 ? 1 : 0), cual: (s1 ? "c" : "") + (s2 ? "v" : "") + (s3 ? "m" : "") + (s4 ? "r" : ""), top1: tn.top1 }; } } catch (err) { viv = null; }
  let una = null; try { if (VIVO && mig && fiable) una = unaCompra(filas); } catch (err) { una = null; }
  const fuera1 = !!(viv && viv.n < VIVO_MIN && una != null && una < UNA_MIN);   // la regla 1
  e.viv = viv; e.una = una; e.fuera1 = fuera1;
  let org = null; try { if (mig && fiable) org = organica(filas); } catch (err) { org = null; }   // [17-dic] «curva orgánica»: compras de ≥ 2 SOL en toda la curva y carteras con tokens al llegar al 50 %; solo se apunta
  let raf = null; try { if (mig && fiable) raf = ESTRM.rafagas(ESTRM.ops(ESTRM.ordena(filas), mig.slot)); } catch (err) { raf = null; }   // [18-dic] ráfagas: bloques de la curva con 4 compras o más; solo se apunta
  let b60 = null, modal = null; try { if (mig && fiable) { b60 = +ESTRM.empuje(filas, mig.bt, 60).c.toFixed(2); modal = modalDe(filas); } } catch (err) { b60 = null; modal = null; }   // [19-dic] SOL comprados en los últimos 60 s de la curva y compras clonadas; solo se apuntan
  const q16 = quita.slice();   // las 16 de siempre, antes de añadir las letras
  const pasa16 = fiable && !parado && quita.length === 0; const puesto = pasa16 && nt ? ESTR.puesto(nt.nota) : null; if (pasa16 && nt) ESTR.apuntaNota(nt.nota);   // el puesto se sigue midiendo entre los que pasan las 16 de siempre
  const nvM = nv.filter(q => ESTR_NUEVAS_SET.has(q)); for (const q of nvM) quita.push(q); const pasa = pasa16 && !nvM.length;   // [13-dic] solo mandan las letras elegidas
  ESTR.pendiente(c.mint, ts, W);
  const niv = pasa ? ESTR.niveles({ creador: e.creador, historia: e.hist.caliente, puesto }) : { fino: false, medio: false, ancho: false };
  const simNuevo = ESTR_SIMREP && niv.ancho && !niv.medio && !e.simRep; if (simNuevo) { niv.ancho = false; E.simNuevo = (E.simNuevo || 0) + 1; }   // solo entra por cartera y su símbolo no había migrado nunca: fuera
  const mejor = niv.fino ? "fino" : niv.medio ? "medio" : niv.ancho ? "ancho" : null;
  Object.assign(e, { estado: "decidido", t, quita, pasa, puesto, nota: nt ? nt.nota : null, niveles: niv, mejor });
  if (!fiable) E.incompletas++; else if (parado) E.parados++; else if (!pasa) for (const k of quita) E.porNorma[k] = (E.porNorma[k] || 0) + 1;
  if (pasa) { E.pasan++; if (e.creador) E.senales.creador++; if (e.hist.caliente) E.senales.historia++; if (puesto != null && puesto >= 0.8) E.senales.cartera++; if (!mejor && !simNuevo) E.sinSenal++; }
  let no = null; if (!fiable) no = r.cortada ? "curva_cortada" : "curva_sin_migracion"; else if (parado) no = "precio_parado"; else if (!pasa) no = "normas_" + quita.join("+"); else if (simNuevo) no = "simbolo_nuevo"; else if (!mejor) no = "sin_senal";
  else if (!niv[ESTR_NIVEL]) no = "nivel_" + mejor; else if (c.esPumpSwap === false) no = "no_pumpswap"; else if (c.fin) no = "camara_cerrada"; else if (t > ESTR_MAX_T) { no = "tarde"; E.tarde++; }
  let entraria = null; if (r.rescatada && !no) { entraria = mejor; no = "cortada_papel"; }   // [19-dic] una curva que solo se pudo leer «limpia»: entraría, pero de momento SOLO en papel (cuenta «cortada»)
  const sen = `creador=${n.creadorPct ?? "-"}${e.creador ? "*" : ""} historia=${e.hist.caliente ? `si(${Math.round(e.hist.hace)}s,${String(e.hist.con || "").replace(/\s+/g, "_")})` : "no"} puesto=${puesto != null ? Math.round(puesto * 100) : "-"} nota=${nt ? nt.nota.toFixed(3) : "-"} raras=${nt ? nt.raras : "-"}/${W.length} kol=${kol} nuevas=${nv.join("+") || "-"} simrep=${e.simRep ? 1 : 0} n1h=${e.hist && e.hist.n1h != null ? e.hist.n1h : "-"}`;
  const ras = `top1=${n.top1 ?? "-"} top5=${n.top5 ?? "-"} seg=${x.cs ?? "-"} bundle=${x.bt ?? "-"}/${x.bundle0Carteras ?? "-"} p300=${x.p300 ?? "-"} n4=${r4.k}/${r4.fr.toFixed(2)} g10=${x.g10_r ?? "-"}/${x.p10_r != null ? x.p10_r.toFixed(1) : "-"} grupo=${x.n_grupo ?? "-"}/${x.p_grupo != null ? x.p_grupo.toFixed(1) : "-"} tult=${x.t_ult ?? "-"} fin=${x.fin_top3 != null ? x.fin_top3.toFixed(1) : "-"}/${x.fin_compradores ?? "-"} g3=${x.g3_pct != null ? x.g3_pct.toFixed(1) : "-"}/${x.g3_span ?? "-"} imp=${imp ?? "-"}/${impN ?? "-"} emp=${emp.vc != null ? emp.vc.toFixed(2) : "-"}/${emp.cart} vivo=${viv ? viv.n + (viv.cual ? ":" + viv.cual : "") : "-"} top1c=${viv && viv.top1 != null ? viv.top1 : "-"} una=${una != null ? una.toFixed(2) : "-"} r1=${fuera1 ? "fuera" : "-"} org=${org ? org.grande + "/" + (org.ten50 ?? "-") : "-"} raf=${raf ?? "-"} b60=${b60 ?? "-"} modal=${modal != null ? modal.toFixed(2) : "-"}`;
  if (EMP && no && fiable && !parado && /^(normas_|sin_senal|nivel_|simbolo_nuevo)/.test(no) && emp.vc != null && emp.vc < EMP_VC && emp.cart >= EMP_CART && c.esPumpSwap !== false && !c.fin && t <= ESTR_MAX_T) { try { estrEmp(c, t, no, emp); } catch (err) {} }
  // [17-dic] MÁS CUENTAS EN PAPEL de lo que NO se compra (Tony: «metes todo del tirón»): misma compra y venta en papel que el empujón; no cambian ninguna compra ni venta. CTAS=0 las apaga.
  if (CTAS && no && fiable && !parado && /^(normas_|sin_senal|nivel_|simbolo_nuevo)/.test(no) && c.esPumpSwap !== false && !c.fin && t <= ESTR_MAX_T) { try {
      if (org && org.grande < ORG_GRANDE && org.ten50 != null && org.ten50 >= ORG_TEN) estrCta(c, "organica", t, no, `org=${org.grande}/${org.ten50} emp=${emp.vc != null ? emp.vc.toFixed(2) : "-"}/${emp.cart}`);
      if (raf != null && /^normas_/.test(no) && ((q16.includes(15) && raf >= RESC_15) || (q16.includes(11) && raf >= RESC_11))) estrCta(c, "rescate", t, no, `raf=${raf}`);   // [18-dic] rescate: vetada por la 15 con ≥ 10 ráfagas o por la 11 con ≥ 7
      if (/^normas_/.test(no) && nvM.includes("B")) estrCta(c, "vetoB", t, no, `fin=${x.fin_compradores ?? "-"} raf=${raf ?? "-"}`);   // [18-dic] todo lo que quita la letra B
      if (pasa16 && nvM.length) { const nb = ESTR.niveles({ creador: e.creador, historia: e.hist.caliente, puesto }); if (ESTR_SIMREP && nb.ancho && !nb.medio && !e.simRep) nb.ancho = false; if (nb[ESTR_NIVEL]) estrCta(c, "sinBC", t, no, `nivel=${nb.fino ? "fino" : nb.medio ? "medio" : "ancho"}`); }
    } catch (err) {} }
  if (entraria && CTAS) { try { estrCta(c, "cortada", t, "entraria_" + entraria, `tx1=${r.n1 ?? "dejada"} tx=${r.n} b60=${b60 ?? "-"}`); } catch (err) {} }
  // [26-dic] una sola ficha para las dos cuentas en papel: las vivas por familias (como estaba) y los niveles A-B-C (que ya no dependen de qué compra la estrategia: símbolo nuevo, nivel, letra A… no los quitan)
  const oPap = (VF || N3) && fiable && !parado && c.esPumpSwap !== false && !c.fin && t <= ESTR_MAX_T ? { q16, nv, nt, puesto, viv, emp, cs: x.cs, top5: n.top5, creador: e.creador, historia: !!(e.hist && e.hist.caliente), compra: r.rescatada ? !!entraria : !no, releida: !!r.rescatada, sitio: r.sitio || null, filas, no } : null;
  if (VF && oPap && !r.rescatada && (!no || /^(normas_|sin_senal)/.test(no))) { try { estrVFmira(c, t, oPap); } catch (err) { log(`⚠️ vivas por familias ${c.sym}: ${err && err.message}`); } }
  if (N3 && oPap) { try { if (!oPap.vf0) vfDecide(estrVF(), oPap, true); try { fuMira(c, t, oPap); } catch (err) { log(`⚠️ cuenta fuerte ${c.sym}: ${err && err.message}`); } n3Mira(c, t, oPap); } catch (err) { log(`⚠️ niveles A-B-C ${c.sym}: ${err && err.message}`); } }   // las curvas releídas en limpio entran aquí apuntadas aparte (releida=1); no tocan las vivas por familias ni su lista
  if (no) { e.no = no; log(`${base} no=${no} pasa=${pasa ? 1 : 0} ${sen} nivel=${mejor || "-"} ${ras}${cola}`); estrApunta(c, { no }); return; }
  const q = c.puntos[c.puntos.length - 1]; e.pos = { te: t, x: ESTR_SOL, nivel: mejor, niveles: niv, viv: viv ? viv.n : null, una, fuera1, kol, seg: x.cs, nuevas: nv, rep: !!e.simRep, b60, modal, cal: b60 != null && b60 >= CAL_B60, clon: modal != null && modal >= CLON_MODAL, hc: b60 != null && b60 >= CAL_B60 && !!e.hist.caliente }; E.abiertas++; c.ops = (c.ops || 0) + 1;   // c.ops: para el rescate cuenta como «operado» (su piscina se baja entera)
  estrRealCompra(c, t);
  E.tDec.push(+t.toFixed(1)); if (E.tDec.length > 300) E.tDec.shift();
  log(`${base} abre nivel=${mejor} fino=${niv.fino ? 1 : 0} medio=${niv.medio ? 1 : 0} ancho=${niv.ancho ? 1 : 0} lote=${ESTR_SOL} p=${q ? (1 + q.p / 100).toFixed(4) : "-"} ${sen} ${ras}${cola}${e.pos.real ? " real=" + e.pos.real : ""}`); }
// [8-dic] LA CARTERA DE VERDAD SIGUE A LA ESTRATEGIA NUEVA (REAL_ESTR = fino | medio | ancho | no; de serie «ancho»: copia todas las compras del papel).
//   Compra cuando el papel abre (si el token entra en ese nivel) y vende TODO cuando el papel cierra; va con el lote REAL (REAL_LOTE_SOL) y con los
//   seguros de real.js (máx. de tokens y de SOL dentro, reserva, pérdida del día, fallos seguidos). Solo opera si Tony la ARMA desde el panel.
//   La venta no espera a que llegue un swap: lleva su propio reloj (un token sin movimiento también se vende a su hora).
const REAL_ESTR = (() => { const v = String(process.env.REAL_ESTR || "ancho").trim().toLowerCase(); return ["fino", "medio", "ancho"].includes(v) ? v : null; })();
const recRealE = (c) => c.recRE || (c.recRE = { token: c.mint, symbol: c.sym, pool: c.pool, pumpswap: c.esPumpSwap, puntos: c.puntos });
// [13-dic] Tony: «el del ancho … subirlo a 0,05» → la estrategia al migrar compra de verdad con REAL_LOTE_ESTR (0,05); la curva, con REAL_LOTE_CURVA (0,01)
const REAL_LOTE_ESTR = numEnv("REAL_LOTE_ESTR", 0.05), REAL_LOTE_CURVA = numEnv("REAL_LOTE_CURVA", 0.01);
const REAL_RUTA_CURVA = String(process.env.REAL_RUTA_CURVA || "jupiter,pumpportal").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
const datosRealE = (c, t) => ({ estr: true, lote: REAL_LOTE_ESTR, slot: c.ultSlot ?? null, precioIni: c.precioIni, tTok: t, precioAhora: () => { const q = c.puntos[c.puntos.length - 1]; return q ? 1 + q.p / 100 : null; } });
const ESTR_KOL_X = Math.max(1, Math.min(5, numEnv("ESTR_KOL_X", 2))), ESTR_KOL_SEG = numEnv("ESTR_KOL_SEG", 180);
function estrRealCompra(c, t) { const l = c.estr && c.estr.pos; if (!REAL_ESTR || VIEJA || !l || !l.niveles[REAL_ESTR]) return; let r = null; try { r = REAL.resumen(); } catch { return; } if (!r.listo) return;
  if (REAL.dentro && REAL.dentro(c.mint)) { l.real = "curva"; return; }   // [13-dic] ya lo tiene la compra de la curva: no se compra dos veces
  if (QUIETA_FUERA && l.fuera1) { l.real = "regla1"; return; }   // [16-dic noche] encendida a propósito: la cartera no compra las «quietas con pocas carteras de una compra»
  l.real = r.armado ? "sí" : "desarmado"; if (!r.armado) return;
  const dR = datosRealE(c, t);   // [15-dic noche] KOL con nombre + curva rápida (< ESTR_KOL_SEG s): esta compra va con el lote real × ESTR_KOL_X (2; con 1 no cambia nada). Tony: «las dos súbelas»
  if (ESTR_KOL_X > 1 && l.kol >= 1 && l.seg != null && l.seg < ESTR_KOL_SEG && dR.lote > 0) { dR.lote = +(REAL_LOTE_ESTR * ESTR_KOL_X).toFixed(4); l.loteKol = dR.lote; log(`[SOLKOL] sym=${c.sym} mint=${c.mint} compra_real lote=${dR.lote} (×${ESTR_KOL_X} de ${REAL_LOTE_ESTR}) kol=${l.kol} seg=${l.seg}`); }
  if (VIVO_LOTE_X > 1 && l.viv != null && l.viv >= Math.max(VIVO_MIN, VIVO_LOTE_MIN) && dR.lote > 0) { const lv = +(REAL_LOTE_ESTR * VIVO_LOTE_X).toFixed(4); if (lv > dR.lote) { dR.lote = lv; l.loteKol = lv; log(`[SOLVIVA] sym=${c.sym} mint=${c.mint} compra_real lote=${lv} (×${VIVO_LOTE_X} de ${REAL_LOTE_ESTR}) senales=${l.viv}`); } }   // [16-dic noche] encendida a propósito: las «vivas» con lote real mayor (l.loteKol lleva el lote usado, para el cuadre)
  try { REAL.encola("compra", recRealE(c), dR); } catch (e) { log(`⚠️ estrategia de verdad (compra) ${c.sym}: ${e.message}`); return; }
  l.relojReal = setTimeout(() => { try { estrRealVende(c); } catch {} }, Math.max(500, (l.te + ESTR_DENTRO_S) * 1000 - (Date.now() - c.t0))); }
function estrRealVende(c) { const l = c.estr && c.estr.pos; if (!l || l.real !== "sí" || l.ventaReal) return; l.ventaReal = true; clearTimeout(l.relojReal);
  try { REAL.encola("venta", recRealE(c), datosRealE(c, (Date.now() - c.t0) / 1000)); } catch (e) { log(`⚠️ estrategia de verdad (venta) ${c.sym}: ${e.message}`); } }
// [16-dic] CUENTA NUEVA (Tony: «que empiece a contar desde las 10:00»): lo que migra desde esa hora se cuenta aparte; lo de antes no se borra. CUENTA_DESDE (fecha ISO) la mueve.
const ESTR_REF = Math.max(Date.parse(process.env.CUENTA_DESDE || "2026-12-16T09:00:00Z") || 0, (P.reinicio && P.reinicio.t) || 0);   // [24-dic] tras poner todas a cero, la cuenta «desde» empieza ahí
function estrRef() { const E = P.estr; if (!E.ref || E.ref.desde !== ESTR_REF) E.ref = { desde: ESTR_REF, niveles: { fino: { n: 0, gan: 0, pnl: 0 }, medio: { n: 0, gan: 0, pnl: 0 }, ancho: { n: 0, gan: 0, pnl: 0 } } }; return E.ref; }
function estrApunta(c, o) { const e = c.estr, E = P.estr; E.ultimas.unshift({ t: c.t0, sym: c.sym, mint: c.mint, tDec: e.t != null ? +e.t.toFixed(1) : null, nivel: e.mejor || null, pasa: !!e.pasa, quita: e.quita || [], creador: !!e.creador, historia: !!(e.hist && e.hist.caliente), puesto: e.puesto != null ? Math.round(e.puesto * 100) : null, imp: e.imp ?? null, impN: e.impN ?? null, ...o }); if (E.ultimas.length > 400) E.ultimas.length = 400; }
// 3) la operación en papel: dentro ESTR_DENTRO_S s y fuera; se valora con la piscina de verdad, como el 2º lote
function estrMira(c, t, p) { const l = c.estr && c.estr.pos; if (!l || c.fin) return; try { if (l.tx != null) { estrValora(c, false); return; } if (t - l.te >= ESTR_DENTRO_S) { l.tx = t; l.por = "tiempo"; estrRealVende(c); estrValora(c, false); } } catch (e) { S.errores++; l.hecho = true; log(`⚠️ estrategia (operación) ${c.sym}: ${e && e.message}`); } }
function estrValora(c, forzar) { const l = c.estr && c.estr.pos; if (!l || l.tx == null || l.hecho) return; const P0 = c.puntos; const tUlt = P0.length ? P0[P0.length - 1].t : 0; if (!forzar && tUlt < l.tx + RETRASO_S) return;
  l.hecho = true; const v = lote2Opera(P0, c.precioIni, l.te, l.tx, l.x), E = P.estr; if (l.real === "sí") { try { l.loteReal = l.loteKol || REAL_LOTE_ESTR; l.modeloReal = +lote2Opera(P0, c.precioIni, l.te, l.tx, l.loteReal).pnl.toFixed(6); P.estr.realModelo = (P.estr.realModelo || 0) + l.modeloReal; P.estr.realN = (P.estr.realN || 0) + 1; } catch {} }   // [8-dic] el modelo al lote de la cartera de verdad, ya con el precio de 1 s después (el del cuadre es aproximado)
  E.abiertas = Math.max(0, E.abiertas - 1); l.pnl = +v.pnl.toFixed(4);
  if (l.kol >= 1 && l.seg != null && l.seg < 180 && l.por === "tiempo") { try { estrKol(c, l, v.pnl); } catch (e) {} }
  for (const k of ["fino", "medio", "ancho"]) if (l.niveles[k]) { const A = E.niveles[k]; A.n++; A.pnl += v.pnl; if (v.pnl > 0) A.gan++; }
  if (VIVO && l.viv != null && l.niveles[ESTR_NIVEL]) { const V = estrVivo(), A = l.viv >= VIVO_MIN ? V.viva : V.quieta; A.n++; A.pnl += v.pnl; if (v.pnl > 0) A.gan++; if (v.pnl >= 0.5) A.sube++; if (v.pnl <= -0.5) A.hunde++;
    if (l.viv >= VIVO_MIN) { const B = l.viv >= Math.max(VIVO_MIN, VIVO_LOTE_MIN) ? V.v3 : V.v2; B.n++; B.pnl += v.pnl; if (v.pnl > 0) B.gan++; if (v.pnl >= 0.5) B.sube++; if (v.pnl <= -0.5) B.hunde++; } }   // [21-dic] vivas fuertes (3-4 señales) y justas (2)   // [16-dic] las dos cuentas: vivas y quietas
  if (VIVO && l.viv != null && l.niveles[ESTR_NIVEL]) { const Q = estrR1(), A = l.fuera1 ? Q.quita : Q.queda; A.n++; A.pnl += v.pnl; if (v.pnl > 0) A.gan++; if (!l.fuera1) { const x2 = l.viv >= VIVO_MIN ? 2 : 1; Q.doble.n += x2; Q.doble.pnl += x2 * v.pnl; if (v.pnl > 0) Q.doble.gan++; } }   // [16-dic noche] regla 1 en papel, y «regla 1 + vivas a lote doble»
  try { if (l.niveles[ESTR_NIVEL] && l.b60 != null) { const Fm = estrFam(), su = (A) => { A.n++; A.pnl += v.pnl; if (v.pnl > 0) A.gan++; }; su(l.cal ? Fm.cal : Fm.noCal); if (l.modal != null) su(l.clon ? Fm.clon : Fm.noClon); if (l.hc) su(Fm.histCal); } } catch (e) {}   // [19-dic] las familias, en papel
  try { if (VIVO && l.viv != null && l.niveles[ESTR_NIVEL]) { const M = estrMix(), su = (A) => { A.n++; A.pnl += v.pnl; if (v.pnl > 0) A.gan++; }, viva = l.viv >= VIVO_MIN, qms = !viva && l.niveles.medio && !l.niveles.fino; su(qms ? M.qms : M.sinQms); if (viva || l.niveles.fino) su(M.vof); } } catch (e) {}   // [17-dic] mezclas en papel
  if (SALIDAS && l.por === "tiempo" && l.niveles[ESTR_NIVEL]) { try { estrSalidas(c, l, v.pnl); } catch (e) {} }
  if (GM && l.por === "tiempo" && l.niveles[ESTR_NIVEL]) { try { estrGM(c, l, v.pnl); } catch (e) {} }
  if (c.t0 >= ESTR_REF) { const R = estrRef(); for (const k of ["fino", "medio", "ancho"]) if (l.niveles[k]) { const A = R.niveles[k]; A.n++; A.pnl += v.pnl; if (v.pnl > 0) A.gan++; } if (l.niveles[ESTR_NIVEL]) { R.sr = R.sr || []; R.sr.push(+v.pnl.toFixed(3)); if (R.sr.length > 4000) R.sr.shift(); } }   // [16-dic] la cuenta nueva (sr: cada resultado, para el gráfico)
  estrApunta(c, { viv: l.viv, una: l.una != null ? +l.una.toFixed(2) : null, r1: l.fuera1 ? 1 : 0, entra: +l.te.toFixed(1), dentro: Math.round(l.tx - l.te), pe: +v.pe.toFixed(4), px: +v.px.toFixed(4), pnl: +v.pnl.toFixed(4), por: l.por });
  log(`[SOLESTR] sym=${c.sym} mint=${c.mint} cierra motivo=${l.por} nivel=${l.nivel} fino=${l.niveles.fino ? 1 : 0} medio=${l.niveles.medio ? 1 : 0} ancho=${l.niveles.ancho ? 1 : 0} te=${l.te.toFixed(1)} dentro=${Math.round(l.tx - l.te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} lote=${l.x} verdad=${v.pnl.toFixed(4)}SOL acum_fino=${E.niveles.fino.pnl.toFixed(3)} acum_medio=${E.niveles.medio.pnl.toFixed(3)} acum_ancho=${E.niveles.ancho.pnl.toFixed(3)}${l.modeloReal != null ? ` real_lote=${l.loteReal} modelo_real=${l.modeloReal}` : ""}`); }
// [15-dic] EMPUJÓN FINAL LIMPIO, en papel (Tony: «sí»): lo que la estrategia NO compra (normas, sin señal o nivel) pero en los últimos EMP_S s (30) de la curva se vendió menos de EMP_VC (0,5)
//   de lo comprado y operaron ≥ EMP_CART (136) carteras. Compra en papel donde decide la estrategia y vende a los ESTR_DENTRO_S s. Solo apunta: no cambia ninguna compra ni venta. EMP=0 lo apaga.
// [16-dic] «vivo»: ≥ VIVO_CART carteras y ventas/compras ≥ VIVO_VC en los últimos 30 s de la curva, mayor tenedor < VIVO_TOP1 %, curva < VIVO_SEG s; vivo = VIVO_MIN señales o más. VIVO=0 lo apaga.
const VIVO = process.env.VIVO !== "0", VIVO_CART = numEnv("VIVO_CART", 87), VIVO_VC = numEnv("VIVO_VC", 0.4), VIVO_TOP1 = numEnv("VIVO_TOP1", 10), VIVO_SEG = numEnv("VIVO_SEG", 180), VIVO_MIN = numEnv("VIVO_MIN", 2);
// [16-dic noche] REGLA 1 (Tony: «prepáralo»): «quieta con pocas carteras de una sola compra» = menos de VIVO_MIN señales y, de los compradores de la curva, menos de UNA_MIN
//   compraron una sola vez sin vender. En papel lleva dos cuentas (lo que queda / lo que quita). DE VERDAD solo cambia algo si se enciende a propósito:
//   QUIETA_FUERA=1 → la cartera no compra esas; VIVO_LOTE_X=2 → las «vivas» van con el lote real × 2. De serie las dos están APAGADAS (solo se apunta).
const UNA_MIN = numEnv("UNA_MIN", 0.289), QUIETA_FUERA = process.env.QUIETA_FUERA === "1", VIVO_LOTE_X = Math.max(1, Math.min(5, numEnv("VIVO_LOTE_X", 1)));
// [21-dic] Tony: «ten en mente solo vivas». VIVO_LOTE_MIN (3): el lote real × VIVO_LOTE_X solo va a las vivas «fuertes» (3 o 4 señales); sigue APAGADO mientras VIVO_LOTE_X=1.
//   GM_X (25) y GM_MAX (3500): la salida «si a los 5 min gana, stop móvil» en PAPEL (no cambia ninguna venta de verdad). GM=0 la apaga.
const VIVO_LOTE_MIN = numEnv("VIVO_LOTE_MIN", 3), GM = process.env.GM !== "0", GM_X = numEnv("GM_X", 25), GM_MAX = numEnv("GM_MAX", 3500);
function unaCompra(filas) { const W = new Map(); for (const f of filas) { if (f.lado !== 1 && f.lado !== -1) continue; let x = W.get(f.w); if (!x) { x = { b: 0, s: 0 }; W.set(f.w, x); } if (f.lado === 1) x.b++; else x.s++; } let comp = 0, una = 0; for (const x of W.values()) if (x.b > 0) { comp++; if (x.b === 1 && x.s === 0) una++; } return comp >= 8 ? una / comp : null; }
function estrR1() { const E = P.estr, z = () => ({ n: 0, gan: 0, pnl: 0 }); if (!E.r1 || !E.r1.queda) E.r1 = { desde: Date.now(), queda: z(), quita: z(), doble: z() }; return E.r1; }
function estrVivo() { const E = P.estr, z = () => ({ n: 0, gan: 0, pnl: 0, sube: 0, hunde: 0 }); if (!E.vivo || !E.vivo.viva) E.vivo = { desde: Date.now(), viva: z(), quieta: z() }; if (!E.vivo.v3) { E.vivo.v3 = z(); E.vivo.v2 = z(); E.vivo.desde3 = Date.now(); } return E.vivo; }
const EMP = process.env.EMP !== "0", EMP_VC = numEnv("EMP_VC", 0.5), EMP_CART = numEnv("EMP_CART", 136), EMP_S = numEnv("EMP_S", 30);
const CTAS = process.env.CTAS !== "0", ORG_GRANDE = numEnv("ORG_GRANDE", 6), ORG_TEN = numEnv("ORG_TEN", 150), SALIDAS = process.env.SALIDAS !== "0", RESC_15 = numEnv("RESC_15", 10), RESC_11 = numEnv("RESC_11", 7), C60_PCT = numEnv("C60_PCT", 25);
function organica(filas) { const R = filas.filter(f => (f.lado === 1 || f.lado === -1) && f.rs != null && f.sol != null && f.slot != null).sort((a, b) => a.slot - b.slot || (a.idx || 0) - (b.idx || 0)); if (R.length < 5) return null;
  const V = (rs) => 32190000000 / (30 + rs); let prev = Math.max(R[0].rs - R[0].lado * R[0].sol, 0), grande = 0, ten50 = null; const H = new Map();
  for (const r of R) { const tk = Math.abs(V(prev) - V(r.rs)); H.set(r.w, (H.get(r.w) || 0) + r.lado * tk); if (r.lado === 1 && r.sol >= 2) grande++; if (ten50 == null && r.rs >= 42.5) { let k = 0; for (const v of H.values()) if (v > 1e3) k++; ten50 = k; } prev = r.rs; }
  return { grande, ten50 }; }
function estrCtas() { const E = P.estr; if (!E.ctas) E.ctas = {}; return E.ctas; }
function estrCta(c, clave, te, no, extra) { const K0 = estrCtas(), K = K0[clave] = K0[clave] || { desde: Date.now(), n: 0, gan: 0, pnl: 0, abiertas: 0 }; c.estr.ctas = c.estr.ctas || {}; if (c.estr.ctas[clave]) return; c.estr.ctas[clave] = 1; K.abiertas++;
  log(`[SOLCTA] cta=${clave} sym=${c.sym} mint=${c.mint} abre te=${te.toFixed(1)} lote=${ESTR_SOL} no=${no} ${extra || ""}`);
  const t = setTimeout(() => { try { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, tx = Math.min(te + ESTR_DENTRO_S, Math.max(te + RETRASO_S, tU)), v = lote2Opera(P0, c.precioIni, te, tx, ESTR_SOL);
      K.abiertas = Math.max(0, K.abiertas - 1); K.n++; K.pnl += v.pnl; if (v.pnl > 0) K.gan++;
      log(`[SOLCTA] cta=${clave} sym=${c.sym} mint=${c.mint} cierra te=${te.toFixed(1)} dentro=${Math.round(tx - te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} lote=${ESTR_SOL} papel=${v.pnl.toFixed(4)}SOL no=${no} ${extra || ""} acum=${K.pnl.toFixed(3)} n=${K.n} gan=${K.gan}`); } catch (e) { K.abiertas = Math.max(0, K.abiertas - 1); log(`⚠️ cuenta ${clave} ${c.sym}: ${e && e.message}`); } }, Math.max(1, ESTR_DENTRO_S + RETRASO_S + 3) * 1000); if (t.unref) t.unref(); }
// [17-dic] OTRAS SALIDAS, en papel, de cada compra de la estrategia (lo «probado y descartado», para seguir midiéndolo): la misma compra vendida a los 600, 900 y 1.800 s,
//   con «trailing» (si a los 296 s va ganando, sigue hasta 60 s sin máximo nuevo; tope 1.800 s) y con TP +50 % (si lo toca antes de los 296 s). Solo apunta. SALIDAS=0 lo apaga.
// [21-dic] SALIDA «SI A LOS 5 MIN GANA, STOP MÓVIL» en papel: si a los 296 s el precio está por encima del de entrada no vende; sigue hasta que caiga GM_X % (25) desde el máximo,
//   con tope GM_MAX s (3500) desde la migración. Probado hacia atrás con 637 vivas (oct-dic): +89 frente a +68 vendiendo a los 5 min. Solo apunta: la cartera sigue vendiendo a los 296 s.
function serieCruda(P0, hasta) { const X = new Array(hasta + 1).fill(null); for (const q of P0) { const t = Math.round(q.t); if (t >= 0 && t <= hasta) X[t] = 1 + q.p / 100; } let u = null; for (let i = 0; i <= hasta; i++) { if (X[i] != null) u = X[i]; else X[i] = u; } return X; }
function gmSalida(X, te, tU, gx, gmax) { const T0 = Math.round(te), pe = X[T0 + 1], p5 = X[T0 + 296]; if (!(pe > 0) || p5 == null || p5 < pe) return { t: te + 296, gano: false };
  let mx = -1; for (let s = T0 + 1; s <= T0 + 296; s++) if (X[s] != null && X[s] > mx) mx = X[s];
  for (let s = T0 + 297; s <= gmax && s <= tU; s++) { const x = X[s]; if (x == null) continue; if (x > mx) mx = x; if (x <= mx * (1 - gx / 100)) return { t: s, gano: true }; }
  return { t: Math.min(gmax, Math.max(tU, te + 296)), gano: true, fin: true }; }
function estrGM(c, l, p296) { const E = P.estr, z = () => ({ n: 0, gan: 0, base: 0, gm: 0 }); const K = E.gm = E.gm || { desde: Date.now(), todas: z(), viva: z(), quieta: z(), v3: z(), v2: z() };
  const falta = GM_MAX + RETRASO_S + 3 - (Date.now() - c.t0) / 1000;
  const t = setTimeout(() => { try { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0; const X = serieCruda(P0, GM_MAX + 2); const g = gmSalida(X, l.te, tU, GM_X, GM_MAX);
      const gm = lote2Opera(P0, c.precioIni, l.te, Math.min(g.t, Math.max(l.te + RETRASO_S, tU)), l.x).pnl; const su = (A) => { A.n++; A.base += p296; A.gm += gm; if (gm > 0) A.gan++; };
      su(K.todas); if (l.viv != null) { su(l.viv >= VIVO_MIN ? K.viva : K.quieta); if (l.viv >= VIVO_MIN) su(l.viv >= Math.max(VIVO_MIN, VIVO_LOTE_MIN) ? K.v3 : K.v2); }
      log(`[SOLGM] sym=${c.sym} mint=${c.mint} nivel=${l.nivel} vivo=${l.viv ?? "-"} a296=${p296.toFixed(4)} gm=${gm.toFixed(4)}@${Math.round(g.t - l.te)}s gano=${g.gano ? 1 : 0}${g.fin ? " fin" : ""} acum_vivas=${K.viva.base.toFixed(3)}→${K.viva.gm.toFixed(3)}/${K.viva.n} acum_todas=${K.todas.base.toFixed(3)}→${K.todas.gm.toFixed(3)}/${K.todas.n}`);
    } catch (e) { log(`⚠️ salida gm ${c.sym}: ${e && e.message}`); } }, Math.max(1, falta) * 1000); if (t.unref) t.unref(); }
function estrSalidas(c, l, p296) { const E = P.estr, K = E.sal = E.sal || { desde: Date.now(), n: 0, p296: 0, p600: 0, p900: 0, p1800: 0, trail: 0, tp50: 0 }; const falta = l.te + 1800 + RETRASO_S + 3 - (Date.now() - c.t0) / 1000;
  const t = setTimeout(() => { try { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, val = (T) => lote2Opera(P0, c.precioIni, l.te, Math.min(T, Math.max(l.te + RETRASO_S, tU)), l.x).pnl;
      const T0 = Math.round(l.te), fin = T0 + 1800, X = ESTRM.serie(P0, fin + 2); let u = null; for (let i = 0; i < X.length; i++) { if (X[i] != null) u = X[i]; else X[i] = u; }
      const b0 = X[T0 + 1] != null ? X[T0 + 1] : X[T0]; let tTr = T0 + 296, tTp = T0 + 296;
      if (b0 > 0) { for (let s = T0 + 2; s <= T0 + 296; s++) if (X[s] != null && X[s] >= 1.5 * b0) { tTp = s; break; }
        if (X[T0 + 296] != null && X[T0 + 296] > b0) { let mx = -1, tm = T0; for (let s = T0 + 1; s <= T0 + 296; s++) if (X[s] != null && X[s] > mx) { mx = X[s]; tm = s; } let s = T0 + 296; for (; s < fin && s <= tU; s++) { if (X[s] != null && X[s] > mx) { mx = X[s]; tm = s; } if (s - tm >= 60) break; } tTr = Math.max(T0 + 296, s); } }
      const a600 = val(l.te + 600), a900 = val(l.te + 900), a1800 = val(l.te + 1800), tr = val(tTr), tp = val(tTp);
      const cae = b0 > 0 && X[T0 + 60] != null && X[T0 + 60] <= (1 - C60_PCT / 100) * b0, c60 = cae ? val(l.te + 60) : p296;   // [18-dic] corte a los 60 s: si va −25 % o peor, fuera; si no, a los 296 s
      K.n++; K.p296 += p296; K.p600 += a600; K.p900 += a900; K.p1800 += a1800; K.trail += tr; K.tp50 += tp; K.c60 = (K.c60 || 0) + c60; K.c60n = (K.c60n || 0) + 1; K.c60base = (K.c60base || 0) + p296; if (cae) K.c60cortes = (K.c60cortes || 0) + 1;
      if (l.viv != null) { const z = () => ({ n: 0, p296: 0, p600: 0, p900: 0, p1800: 0, trail: 0, tp50: 0, c60: 0 }), G = l.viv >= VIVO_MIN ? (K.viva = K.viva || z()) : (K.quieta = K.quieta || z()); G.n++; G.p296 += p296; G.p600 += a600; G.p900 += a900; G.p1800 += a1800; G.trail += tr; G.tp50 += tp; G.c60 += c60; }   // [18-dic] las mismas salidas, partidas en vivas y quietas
      let l2txt = ""; if (l.cal && b0 > 0) { const z = () => ({ n: 0, gan: 0, pnl: 0 }), L2 = K.l2 = K.l2 || { desde: Date.now(), cal: 0, s30: z(), s60: z() }; L2.cal++;   // [19-dic] SEGUNDO LOTE en papel, solo en las calientes: a los 30 s y a los 60 s de comprar, si va ≥ +5 %; se vende con el primero
        for (const sg of [30, 60]) { const xs = X[T0 + sg]; if (xs != null && xs >= L2_SUBE * b0) { const p2 = lote2Opera(P0, c.precioIni, l.te + sg, Math.min(l.te + 296, Math.max(l.te + sg + RETRASO_S, tU)), l.x).pnl, G = L2["s" + sg]; G.n++; G.pnl += p2; if (p2 > 0) G.gan++; l2txt += ` l2_${sg}=${p2.toFixed(4)}`; } else l2txt += ` l2_${sg}=no(${xs != null ? (xs / b0).toFixed(2) : "-"})`; } }
      log(`[SOLSALIDAS] sym=${c.sym} mint=${c.mint} nivel=${l.nivel} vivo=${l.viv ?? "-"} a296=${p296.toFixed(4)} a600=${a600.toFixed(4)} a900=${a900.toFixed(4)} a1800=${a1800.toFixed(4)} trail60=${tr.toFixed(4)}@${tTr - T0}s tp50=${tp.toFixed(4)}@${tTp - T0}s grabado_hasta=${Math.round(tU)}s acum296=${K.p296.toFixed(3)} acum600=${K.p600.toFixed(3)} acum900=${K.p900.toFixed(3)} acum1800=${K.p1800.toFixed(3)} acum_trail=${K.trail.toFixed(3)} acum_tp50=${K.tp50.toFixed(3)} corte60=${c60.toFixed(4)}${cae ? "*" : ""} acum_corte60=${K.c60.toFixed(3)}/${K.c60n}${l2txt} b60=${l.b60 ?? "-"} n=${K.n}`); } catch (e) { log(`⚠️ salidas ${c.sym}: ${e && e.message}`); } }, Math.max(1, falta) * 1000); if (t.unref) t.unref(); }
// [24-dic] VIVAS POR FAMILIAS + LOTE POR PUNTOS, SOLO EN PAPEL (Tony: «sí»). No cambia ninguna compra ni venta de verdad, ni las cuentas de siempre. VF=0 lo apaga.
//   QUÉ COMPRA (en papel, en el segundo en que decide la estrategia): curva bien leída que pasa las normas 6, 7 y 9 (las otras 13 no cuentan aquí), sin letra B ni C,
//   con nivel (creador, historia o puesto ≥ 80) y VIVA según su familia:
//     · curva de menos de VF_LENTA_S (600 s): como siempre, VIVO_MIN (2) señales de 4.
//     · curva más lenta (dos familias: hasta VF_LENTA2_S = 2 h, y más): en sus últimos 30 s tiene más carteras que el VF_PCT (85 %) de los últimos VF_N (300) tokens de su
//       familia que pasaban 6-7-9 y B. La lista arranca con los 300 últimos de cada familia hasta el 24-dic (VF_SEMILLA) y luego se va renovando sola.
//   LOTE: VF_LOTE (0,05) + VF_LOTE por punto. Punto: puesto de carteras ≥ VF_PUESTO (90). [26-dic] El punto de «los 5 mayores < 20 %» se quitó.
//   CUENTAS: a296 (lote por puntos, vende a los 296 s) · corre (igual, pero si a los 296 s gana y es fino o medio sigue hasta caer VF_TRAIL % (30) desde su máximo, tope VF_TOPE_S (1.800 s)
//   desde la compra) · mitad (medio lote a 296 s y medio corriendo) · punto (solo las que tienen algún punto, 296 s; histórico 423 compras +9,53) · plano (todo a VF_LOTE, 296 s) · y por puntos a 1 SOL, para ver si los puntos separan. Histórico 17-oct → 24-dic (799 compras, a 21 s): plano +4,63 · a296 +10,46 · corre +12,46.
const VF = process.env.VF !== "0", VF_LENTA_S = numEnv("VF_LENTA_S", 600), VF_LENTA2_S = numEnv("VF_LENTA2_S", 7200), VF_PCT = numEnv("VF_PCT", 0.85), VF_N = numEnv("VF_N", 300), VF_MIN = numEnv("VF_MIN", 40);
const VF_PUESTO = numEnv("VF_PUESTO", 0.90), VF_TOP5 = numEnv("VF_TOP5", 20), VF_LOTE = numEnv("VF_LOTE", 0.05), VF_TRAIL = numEnv("VF_TRAIL", 30), VF_TOPE_S = numEnv("VF_TOPE_S", 1800);
const VF_SEMILLA = { 1: [33,27,110,98,18,121,16,3,29,75,40,4,4,21,8,7,4,3,79,3,4,16,6,108,53,3,12,39,6,18,20,3,22,9,68,1,15,26,1,11,3,2,13,4,3,1,31,3,17,7,8,2,12,3,9,27,75,11,4,17,62,56,5,23,23,3,10,1,88,6,13,30,65,1,1,6,96,7,1,3,3,4,3,3,4,1,3,31,48,20,4,12,34,4,3,61,18,12,39,15,116,3,2,22,32,19,62,38,3,20,14,29,2,20,20,28,6,31,3,21,99,2,3,3,16,1,3,2,3,37,30,3,2,3,40,55,37,3,79,39,3,16,40,28,25,29,42,23,8,64,7,8,2,35,116,25,31,29,0,24,18,3,4,16,66,16,3,2,22,17,45,25,1,1,1,63,4,27,11,81,43,21,0,3,2,67,70,15,18,33,42,40,22,17,9,14,3,3,27,3,19,5,52,3,1,1,31,3,22,6,1,26,1,2,46,17,107,2,18,35,11,4,171,3,5,1,1,11,56,1,1,3,1,2,7,3,31,18,45,35,25,36,59,3,14,4,6,3,3,77,2,63,3,2,6,3,1,16,1,37,2,3,304,29,20,7,60,1,2,43,1,36,3,7,29,21,3,24,60,12,1,3,1,62,3,103,1,3,5,1,3,1,3,17,1,3,3,31,91,55], 2: [21,16,1,13,1,1,238,1,126,1,43,10,10,32,3,1,17,3,4,22,28,0,14,3,24,4,4,52,1,41,2,8,4,7,2,2,12,5,41,11,171,11,2,8,71,33,4,25,1,0,4,22,15,51,12,2,5,14,1,87,18,2,8,1,37,17,14,1,179,1,16,15,3,27,2,1,8,49,55,7,10,15,31,14,20,7,1,8,2,7,2,1,3,17,1,16,23,5,4,1,13,1,7,3,24,1,26,20,1,2,1,1,1,4,1,40,15,20,11,10,9,17,16,9,54,11,0,6,6,13,19,30,10,5,16,3,5,1,42,12,76,14,1,1,4,9,5,33,38,48,2,3,13,40,3,21,18,21,20,5,3,1,23,5,6,1,1,65,1,3,3,21,2,14,17,19,27,1,20,3,18,16,7,4,3,1,1,1,2,3,3,25,3,18,65,4,24,26,3,3,4,18,7,26,18,3,11,1,7,1,2,1,1,1,2,30,2,3,3,1,1,2,3,72,1,5,1,18,5,2,22,1,36,71,13,5,12,1,2,1,43,30,4,11,1,5,24,2,1,1,9,1,3,63,1,37,3,15,17,21,3,33,3,20,78,3,1,17,9,3,2,46,2,22,3,1,3,1,17,1,1,15,5,1,4,3,3,1,1,3,1,1,1,6,63,19,36,7,4,3] };
function estrVF() { const E = P.estr, z = () => ({ n: 0, gan: 0, pnl: 0 }); if (!E.vf || !E.vf.hist) { const h = E.vfHist && E.vfHist[1] && E.vfHist[2] ? E.vfHist : { 1: VF_SEMILLA[1].slice(-VF_N), 2: VF_SEMILLA[2].slice(-VF_N) }; delete E.vfHist; E.vf = { desde: (P.reinicio && P.reinicio.t > Date.now() - 600e3 ? P.reinicio.t : Date.now()), hist: h, a296: z(), corre: z(), plano: z(), pts: [z(), z(), z()], rapidas: z(), lentas: z(), punto: z(), mitad: z(), yaCompra: 0, sol: 0, abiertas: 0, corriendo: 0, ultimas: [] }; } if (!E.vf.punto) { E.vf.punto = z(); E.vf.mitad = z(); } return E.vf; }
// el sitio de un valor entre los de la lista (0 = el más bajo, 1 = el más alto); los empates cuentan la mitad
function vfSitio(L, v) { if (!L || L.length < VF_MIN) return null; let menos = 0, igual = 0; for (const y of L) { if (y < v) menos++; else if (y === v) igual++; } return (menos + igual / 2) / L.length; }
// la decisión, sin tocar nada más: null si no se compra; si se compra, familia, sitio, nivel, puntos y lote
function vfDecide(K, o, soloMira) { const q679 = o.q16.some(k => k === 6 || k === 7 || k === 9), B = o.nv.includes("B"), C = o.nv.includes("C"); const cs = o.cs, cart = o.emp ? o.emp.cart : null;
  const fam = cs == null ? null : cs < VF_LENTA_S ? 0 : cs < VF_LENTA2_S ? 1 : 2; let sitio = null;
  if (fam > 0 && Number.isFinite(cart)) { sitio = vfSitio(K.hist[fam], cart); if (!q679 && !B && !soloMira) { K.hist[fam].push(cart); if (K.hist[fam].length > VF_N) K.hist[fam].shift(); } }   // primero se mide contra los anteriores y luego se apunta
  const puesto = o.puesto != null ? o.puesto : (o.nt ? ESTR.puesto(o.nt.nota) : null), niv = ESTR.niveles({ creador: o.creador, historia: o.historia, puesto });
  const viva = fam == null ? false : fam === 0 ? !!(o.viv && o.viv.n >= VIVO_MIN) : (sitio != null && sitio >= VF_PCT);
  o.vf0 = { fam, sitio, cs, cart, puesto, niv, viva, veta: fam == null || q679 || B || C };   // [25-dic] lo mismo que se decide aquí, apuntado para la cuenta de los tres niveles nuevos
  if (fam == null || q679 || B || C) return null; if (!niv.ancho) return null; if (!viva) return null;
  const top5 = o.top5 != null && Number.isFinite(+o.top5) ? +o.top5 : null, p1 = puesto != null && puesto >= VF_PUESTO, pts = p1 ? 1 : 0;   // [26-dic] fuera el punto de «los 5 mayores < VF_TOP5 %» (Tony): queda un solo punto, el del puesto
  return { fam, sitio, cs, cart, puesto, niv, top5, pts, lote: +(VF_LOTE * (1 + pts)).toFixed(4) }; }
function estrVFmira(c, t, o) { const K = estrVF(); if (c.estr.vf) return; const d = vfDecide(K, o); if (!d) return; const { fam, sitio, cs, cart, puesto, niv, top5, pts, lote } = d, fm = !!niv.medio, te = t;
  c.estr.vf = { te, lote, pts }; K.abiertas++; if (o.compra) K.yaCompra++;
  const txt = `fam=${fam === 0 ? "rapida" : fam === 1 ? "lenta" : "muy_lenta"} seg=${cs} carteras=${cart ?? "-"} sitio=${sitio != null ? Math.round(sitio * 100) : "-"} vivo=${o.viv ? o.viv.n + (o.viv.cual ? ":" + o.viv.cual : "") : "-"} nivel=${niv.fino ? "fino" : niv.medio ? "medio" : "ancho"} puesto=${puesto != null ? Math.round(puesto * 100) : "-"} top5=${top5 ?? "-"} puntos=${pts} normas16=${o.q16.join("+") || "-"} server=${o.compra ? "compra" : "no"}`;
  log(`[SOLVF] sym=${c.sym} mint=${c.mint} abre te=${te.toFixed(1)} lote=${lote} ${txt}`);
  const su = (A, v) => { A.n++; A.pnl += v; if (v > 0) A.gan++; }, f3 = (v) => (v >= 0 ? "+" : "") + v.toFixed(3);
  const fin = (v296, vCorre, tCorre, gano) => { if (gano) { const m = (v296 + vCorre) / 2; K.mitad.pnl += m - v296; if (v296 > 0 && !(m > 0)) K.mitad.gan--; else if (!(v296 > 0) && m > 0) K.mitad.gan++; K.corre.pnl += vCorre - v296; if (v296 > 0 && !(vCorre > 0)) K.corre.gan--; else if (!(v296 > 0) && vCorre > 0) K.corre.gan++; K.corriendo = Math.max(0, (K.corriendo || 0) - 1); } K.ultimas.unshift({ t: c.t0, sym: c.sym, mint: c.mint, fam, pts, lote, a296: +v296.toFixed(4), corre: +vCorre.toFixed(4) }); if (K.ultimas.length > 80) K.ultimas.length = 80;
    log(`[SOLVF] sym=${c.sym} mint=${c.mint} cierra te=${te.toFixed(1)} lote=${lote} a296=${v296.toFixed(4)} corre=${vCorre.toFixed(4)}@${Math.round(tCorre - te)}s sigue=${gano ? 1 : 0} ${txt} acum_a296=${f3(K.a296.pnl)}/${K.a296.n} acum_corre=${f3(K.corre.pnl)}/${K.corre.n} acum_plano=${f3(K.plano.pnl)} acum_mitad=${f3(K.mitad.pnl)} acum_solo_con_punto=${f3(K.punto.pnl)}/${K.punto.n}`); };
  const t1 = setTimeout(() => { try { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, tx = Math.min(te + ESTR_DENTRO_S, Math.max(te + RETRASO_S, tU)), val = (L) => lote2Opera(P0, c.precioIni, te, tx, L).pnl;
      const v = val(lote), vp = val(VF_LOTE), v1 = val(ESTR_SOL); K.abiertas = Math.max(0, K.abiertas - 1); su(K.a296, v); su(K.corre, v); su(K.mitad, v); if (pts > 0) su(K.punto, v); su(K.plano, vp); su(K.pts[pts], v1); su(fam === 0 ? K.rapidas : K.lentas, v1); K.sol += lote;
      const T0 = Math.round(te), X = serieCruda(P0, T0 + ESTR_DENTRO_S + 1), sigue = fm && !c.fin && X[T0 + 1] > 0 && X[T0 + ESTR_DENTRO_S] != null && X[T0 + ESTR_DENTRO_S] >= X[T0 + 1];
      if (!sigue) { fin(v, v, tx, false); return; } K.corriendo = (K.corriendo || 0) + 1;
      const t2 = setTimeout(() => { try { const P1 = c.puntos, tU1 = P1.length ? P1[P1.length - 1].t : 0, tope = T0 + VF_TOPE_S, g = gmSalida(serieCruda(P1, tope + 2), te, tU1, VF_TRAIL, tope), ts = Math.min(g.t, Math.max(te + RETRASO_S, tU1)); fin(v, lote2Opera(P1, c.precioIni, te, ts, lote).pnl, ts, true); } catch (e) { fin(v, v, tx, true); log(`⚠️ vivas por familias (correr) ${c.sym}: ${e && e.message}`); } }, Math.max(1, te + VF_TOPE_S + RETRASO_S + 3 - (Date.now() - c.t0) / 1000) * 1000); if (t2.unref) t2.unref();
    } catch (e) { K.abiertas = Math.max(0, K.abiertas - 1); log(`⚠️ vivas por familias ${c.sym}: ${e && e.message}`); } }, Math.max(1, ESTR_DENTRO_S + RETRASO_S + 3) * 1000); if (t1.unref) t1.unref(); }
function estrVFtxt() { try { if (!VF) return "vivas por familias apagado"; const K = estrVF(), f = (A) => `${A.n} (${A.gan} gan.) ${A.pnl >= 0 ? "+" : ""}${A.pnl.toFixed(3)}`, p85 = (L) => { if (!L || L.length < VF_MIN) return "-"; const s = L.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(VF_PCT * s.length))]; };
    return `PAPEL, vivas por familias desde ${new Date(K.desde).toLocaleString("es-ES", { timeZone: "Europe/Madrid" })} · lote por puntos (${VF_LOTE} + ${VF_LOTE} por punto) a 296 s: ${f(K.a296)} SOL · dejando correr fino y medio que ganan: ${f(K.corre)} SOL (${K.corriendo || 0} corriendo ahora) · mitad a 296 s y mitad corriendo: ${f(K.mitad)} SOL · SOLO CON PUNTO (sin las de 0 puntos) a 296 s: ${f(K.punto)} SOL · todo a ${VF_LOTE}: ${f(K.plano)} SOL · puesto en total ${K.sol.toFixed(2)} SOL · abiertas ${K.abiertas} · de ellas ya las compraba la estrategia ${K.yaCompra} ‖ a ${ESTR_SOL} SOL por puntos: 0 → ${f(K.pts[0])} · 1 → ${f(K.pts[1])}${K.pts[2].n ? ` · 2 (hasta el 26-dic) → ${f(K.pts[2])}` : ""} · rápidas ${f(K.rapidas)} · lentas ${f(K.lentas)} ‖ corte de carteras hoy: curva 10 min-2 h ≥ ${p85(K.hist[1])} · más de 2 h ≥ ${p85(K.hist[2])}`; } catch (e) { return ""; } }
setInterval(() => { try { if (VF) log(`[SOLVFSALUD] ${estrVFtxt()}`); } catch (e) {} }, 10 * 60e3);
// [26-dic] NIVELES A-B-C, SOLO EN PAPEL (Tony: «empieza a programarlo»). Sustituyen a los «tres niveles nuevos» del 25-dic (fino-medio-ancho nuevos; esa cuenta queda guardada en
//   P.estr.n3Antes). No cambian ninguna compra ni venta de verdad, ni ninguna otra cuenta.
//   Los tres: curva bien leída, precio que se mueve, pasa LAS 16 NORMAS y no lleva la letra B ni la C. No miran qué compra la estrategia (símbolo nuevo, nivel o letra A no quitan).
//     A = viva por familias (la misma cuenta de arriba) · puesto de carteras ≥ N3_PUESTO (60) · con creador o historia.
//     B = viva por familias · puesto ≥ N3_PUESTO · sin creador ni historia.
//     C = NO viva · con creador o historia · puesto ≥ N3_C_PUESTO (80).
//   VENTA: N3_SALE_S = segundos dentro de A,B,C (296,270,296).   LOTES: N3_LOTES = A,B,C (0.15,0.10,0.05). Cada compra se valora también a ESTR_SOL (1 SOL) por nivel.
//   AL LADO (N3_TRAIL > 0; no cambia la cuenta principal): A y C dejándolas correr desde los N3_TRAIL_DESDE_S (296) s hasta que caen un N3_TRAIL % (30) desde su máximo desde
//   entonces, con tope a los N3_TRAIL_TOPE_S (3.500) s de la compra. Y B valorado también a 296 s, para ver en directo si salir a 270 s gana.
//   Histórico (886 compras, 17-oct → 25-dic, compra a 21 s, 1 SOL): A 119 · B 549 · C 218. N3=0 lo apaga.
const N3 = VF && process.env.N3 !== "0", N3_PUESTO = numEnv("N3_PUESTO", 0.60), N3_C_PUESTO = numEnv("N3_C_PUESTO", 0.80), N3_K = ["A", "B", "C"];
const tresNum = (k, def, ok) => { const v = String(process.env[k] || "").split(",").map(x => +String(x).trim()); return v.length === 3 && v.every(ok) ? v : def; };
const N3_LOTES = tresNum("N3_LOTES", [0.15, 0.10, 0.05], x => Number.isFinite(x) && x > 0 && x <= 5), N3_SALE = tresNum("N3_SALE_S", [296, 270, 296], x => Number.isFinite(x) && x >= 10 && x <= 3000);
const N3_TRAIL = numEnv("N3_TRAIL", 30), N3_TRAIL_DESDE = numEnv("N3_TRAIL_DESDE_S", 296), N3_TRAIL_TOPE_S = Math.max(N3_TRAIL_DESDE + 10, numEnv("N3_TRAIL_TOPE_S", 3500));
function estrN3() { const E = P.estr, z = () => ({ n: 0, gan: 0, pnl: 0 }), g = () => ({ A: z(), B: z(), C: z() });
  if (!E.n3 || !E.n3.lote || !E.n3.lote.A) { if (E.n3 && E.n3.lote && E.n3.lote.fino) E.n3Antes = { ...E.n3, hasta: Date.now(), ultimas: undefined };
    E.n3 = { desde: Date.now(), lote: g(), uno: g(), rel: z(), rel1: z(), tr: { n: 0, gan: 0, pnl: 0, base: 0, pnl1: 0, base1: 0 }, b296: { n: 0, a270: 0, a296: 0 }, sol: 0, abiertas: 0, corriendo: 0, yaCompra: 0, ultimas: [] }; }
  return E.n3; }
function n3Decide(o) { const d = o.vf0; if (!d || d.puesto == null || o.q16.length || o.nv.includes("B") || o.nv.includes("C")) return null; const med = !!(d.niv && d.niv.medio);
  if (d.viva) return d.puesto >= N3_PUESTO ? (med ? "A" : "B") : null;
  return med && d.puesto >= N3_C_PUESTO ? "C" : null; }
// el precio DE VERDAD por segundo (el de la piscina corregido, el mismo con el que se valora): la caída del trailing se mide sobre este, como en el estudio.
//   (Las cuentas de antes — vivas por familias «corre», GM, salidas — la miden sobre el precio de la piscina sin corregir: su 30 % es en realidad un 25-28 %. No se han tocado.)
function serieVerdad(P0, hasta, r0) { const X = serieCruda(P0, hasta); if (!(r0 > 0)) return X; const m = new Map(); return X.map(f => { if (f == null) return null; let v = m.get(f); if (v == null) { v = precioVerdad(f, r0).phi; m.set(f, v); } return v; }); }
// la salida «dejándola correr»: desde T0 + desde, el segundo en que cae pct % desde su máximo desde entonces (o el tope, o el final de lo grabado)
function n3Corre(X, te, tU, pct, desde, tope) { const T0 = Math.round(te), ini = T0 + desde, fin = Math.min(T0 + tope, Math.floor(tU)); let mx = -1;
  for (let s = ini; s <= fin; s++) { const x = X[s]; if (x == null) continue; if (x > mx) mx = x; if (s > ini && x <= mx * (1 - pct / 100)) return { t: s, cae: true }; } return { t: Math.max(ini, fin), cae: false }; }
// [26-dic] lo que la premigración leyó de esta misma curva al 75 % (solo se apunta junto a la compra A-B-C; no decide)
function n3Premig(sitio, t0) { try { const d = ANTES && sitio && ANTES.dato75 ? ANTES.dato75(sitio) : null; if (!d) return "pm=no";
    return `pm=${d.cortada ? "cortada" : "si"} pm_s=${d.t ? Math.round((t0 - d.t) / 1000) : "-"} pm_top5=${d.top5 ?? "-"} pm_top1=${d.top1 ?? "-"} pm_nota=${d.nota != null ? d.nota.toFixed(3) : "-"} pm_puesto=${d.puesto != null ? Math.round(d.puesto * 100) : "-"} pm_pasa=${d.pasa == null ? "-" : d.pasa ? 1 : 0} pm_nivel=${d.nivel || "-"} pm_tuvo=${(d.tuvo || []).join("+") || "-"}`; } catch (e) { return "pm=?"; } }
/* [30-dic] DOS DATOS DEL PRECIO EN EL SEGUNDO DE LA COMPRA, solo apuntados junto a cada compra A-B-C (no deciden nada, no cambian lotes):
   px = precio de verdad en veces el nominal de migración · emp = «empuje» 0-4 (RSI de 14 s ≥ 60 · a menos de un 3 % de su máximo · más alto que 10 s antes · media de 5 s por encima de la de 20 s).
   Medido con lo grabado hasta el 29-dic (compra a 22 s, venta a 318 s): en los niveles A y B, px ≥ 1 da 0,43 y 0,15 por SOL y px < 1 da 0,18 y 0,04. Aquí se ve si aguanta en directo. */
const N3_BASE = (67.405855 + RESERVA_OCULTA) ** 2 / K_MIG;
/* [30-dic, 2] y dos del dinero, de los mismos puntos: ent = SOL que ENTRA hasta la compra (suma de los segundos con neto positivo) · g3 = segundos con ≥3 SOL netos de entrada.
   Medido: entre los que pasan normas, px ≥ 1,2 con ent ≥ 11,4 → +0,155 por SOL (526 compras, las dos mitades); px ≥ 1,2 con ent menor → −0,002; px < 1 con ent alto → −0,043. */
function n3Dinero(P0, te) { let ent = 0, g3 = 0; const m = new Map(); for (const q of P0) { const t = Math.round(q.t); if (t < 0 || t > Math.round(te)) continue; m.set(t, (m.get(t) || 0) + (q.s || 0)); } for (const v of m.values()) { if (v > 0) ent += v; if (v >= 3) g3++; } return { ent, g3 }; }
function n3Empuje(P0, te, r0) { const n = Math.round(te); if (n < 12 || n > 900) return { px: null, emp: null }; const X = serieCruda(P0, n), v = X.map(f => f == null ? NaN : Math.log(precioVerdad(f, r0).mc / 1e9 / N3_BASE)); if (isNaN(v[n])) return { px: null, emp: null };
  let e5 = v[0], e20 = v[0], U = 0, Dn = 0, mx = -Infinity;
  for (let i = 0; i <= n; i++) { const xi = v[i]; if (i > 0) { e5 = isNaN(e5) ? xi : xi / 3 + e5 * 2 / 3; e20 = isNaN(e20) ? xi : xi * 2 / 21 + e20 * 19 / 21; let dl = xi - v[i - 1]; if (isNaN(dl)) dl = 0; U = (dl > 0 ? dl : 0) / 14 + U * 13 / 14; Dn = (dl < 0 ? -dl : 0) / 14 + Dn * 13 / 14; } if (xi > mx) mx = xi; }
  const rsi = 100 * U / (U + Dn + 1e-12); return { px: Math.exp(v[n]), emp: (rsi >= 60 ? 1 : 0) + (v[n] >= mx + Math.log(0.97) ? 1 : 0) + (v[n] > v[n - 10] ? 1 : 0) + (e5 > e20 ? 1 : 0) }; }
// [1-ene] LA CUENTA «FUERTE», SOLO EN PAPEL (Tony: «prudente»). Todos los tokens que pasan las 16 normas y no llevan letra B ni C (tengan o no nivel A-B-C):
//   fuerte = precio de verdad en el segundo de la decisión ≥ FU_PX (×1,0 del de migración) y SOL que entra hasta entonces ≥ FU_ENT (11,4). Compra en la decisión, vende FU_SALE s después (296), a ESTR_SOL.
//   Se apunta también lo que NO es fuerte, y las fuertes partidas en viva / no viva y en precio ≥ ×1,2. No cambia ninguna compra ni venta. FUERTE=0 la apaga.
// [2-ene] Dentro de las fuertes, otra cuenta SOLO EN PAPEL con el puesto de antes de migrar ≥ FU_PUESTO (25): las de puesto bajo son las que tiran a cero (1-2 ene: −5,96 en 28 frente a +6,10 en 33).
//   fuerteP = fuerte con puesto alto · fuerteVivaP = fuerte y viva con puesto alto · fuertePBajo = las fuertes que quedan fuera. Sin puesto conocido no entra en ninguna de las tres.
const FU_ON = process.env.FUERTE !== "0", FU_PX = numEnv("FU_PX", 1), FU_ENT = numEnv("FU_ENT", 11.4), FU_SALE = numEnv("FU_SALE_S", 296); const FU_PUESTO = numEnv("FU_PUESTO", 25);
function fuMira(c, t, o) { if (!FU_ON || c.estr.fu) return; const d = o.vf0; if (o.q16.length || o.nv.includes("B") || o.nv.includes("C")) return;
  let pe = { px: null, emp: null, ent: null, g3: null }; try { pe = n3Empuje(c.puntos, t, c.precioIni); const dn = n3Dinero(c.puntos, t); pe.ent = dn.ent; pe.g3 = dn.g3; } catch (e) {}
  const K0 = estrN3(), z0 = () => ({ n: 0, gan: 0, pnl: 0 }), K = K0.fu || (K0.fu = { desde: Date.now(), px: FU_PX, ent: FU_ENT, sale: FU_SALE, abiertas: 0, fuerte: z0(), noFuerte: z0(), sinDato: z0(), fuerteViva: z0(), fuerteNoViva: z0(), fuerte12: z0(), vivaNoFuerte: z0(), ultimas: [] });
  for (const k of ["fuerteP", "fuerteVivaP", "fuertePBajo"]) if (!K[k]) K[k] = z0(); if (K.puesto !== FU_PUESTO) { K.puesto = FU_PUESTO; K.desdeP = K.desdeP || Date.now(); }
  const pu = d && d.puesto != null ? Math.round(d.puesto * 100) : null; const viva = !!(d && d.viva), fu = pe.px != null && pe.ent != null ? pe.px >= FU_PX && pe.ent >= FU_ENT : null, te = t; c.estr.fu = { te, fu, px: pe.px, ent: pe.ent }; K.abiertas++;
  const txt = `fuerte=${fu == null ? "-" : fu ? 1 : 0} px=${pe.px != null ? pe.px.toFixed(3) : "-"} entra=${pe.ent != null ? pe.ent.toFixed(1) : "-"} g3=${pe.g3 ?? "-"} emp=${pe.emp ?? "-"} viva=${viva ? 1 : 0} puesto=${d && d.puesto != null ? Math.round(d.puesto * 100) : "-"}`;
  if (fu) log(`[SOLFUERTE] sym=${c.sym} mint=${c.mint} abre te=${te.toFixed(1)} ${txt}`);
  const h = setTimeout(() => { try { K.abiertas = Math.max(0, K.abiertas - 1); const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, v = lote2Opera(P0, c.precioIni, te, Math.min(te + FU_SALE, Math.max(te + RETRASO_S, tU)), ESTR_SOL).pnl, su = (A) => { A.n++; A.pnl += v; if (v > 0) A.gan++; };
      if (fu == null) su(K.sinDato); else if (fu) { su(K.fuerte); su(viva ? K.fuerteViva : K.fuerteNoViva); if (pe.px >= 1.2) su(K.fuerte12); if (pu != null) { if (pu >= FU_PUESTO) { su(K.fuerteP); if (viva) su(K.fuerteVivaP); } else su(K.fuertePBajo); } } else { su(K.noFuerte); if (viva) su(K.vivaNoFuerte); }
      if (fu) { K.ultimas.unshift({ t: c.t0, sym: c.sym, mint: c.mint, px: +pe.px.toFixed(3), ent: +pe.ent.toFixed(1), g3: pe.g3 ?? null, viva, puesto: pu, pnl: +v.toFixed(4) }); if (K.ultimas.length > 120) K.ultimas.length = 120;
        log(`[SOLFUERTE] sym=${c.sym} mint=${c.mint} cierra te=${te.toFixed(1)} a_${ESTR_SOL}_sol=${v.toFixed(4)} ${txt} acum_fuerte=${(K.fuerte.pnl >= 0 ? "+" : "") + K.fuerte.pnl.toFixed(3)}/${K.fuerte.n} acum_no_fuerte=${(K.noFuerte.pnl >= 0 ? "+" : "") + K.noFuerte.pnl.toFixed(3)}/${K.noFuerte.n} acum_fuerte_puesto${FU_PUESTO}=${(K.fuerteP.pnl >= 0 ? "+" : "") + K.fuerteP.pnl.toFixed(3)}/${K.fuerteP.n} acum_fuerte_viva_puesto${FU_PUESTO}=${(K.fuerteVivaP.pnl >= 0 ? "+" : "") + K.fuerteVivaP.pnl.toFixed(3)}/${K.fuerteVivaP.n}`); }
    } catch (e) { log(`⚠️ cuenta fuerte ${c.sym}: ${e && e.message}`); } }, Math.max(1, FU_SALE + RETRASO_S + 3) * 1000); if (h.unref) h.unref(); }
function n3Mira(c, t, o) { if (c.estr.n3) return; const nv = n3Decide(o); if (!nv) return; const K = estrN3(), d = o.vf0, te = t, i = N3_K.indexOf(nv), lote = N3_LOTES[i], sale = N3_SALE[i];
  let pe = { px: null, emp: null }; try { pe = n3Empuje(c.puntos, te, c.precioIni); const dn = n3Dinero(c.puntos, te); pe.ent = dn.ent; pe.g3 = dn.g3; } catch (e) {}
  c.estr.n3 = { te, lote, nv, sale, px: pe.px, emp: pe.emp }; K.abiertas++; if (o.compra) K.yaCompra++;
  const txt = `nivel=${nv} sale=${sale}s puesto=${Math.round(d.puesto * 100)} fam=${d.fam === 0 ? "rapida" : d.fam === 1 ? "lenta" : d.fam === 2 ? "muy_lenta" : "-"} seg=${d.cs ?? "-"} carteras=${d.cart ?? "-"} sitio=${d.sitio != null ? Math.round(d.sitio * 100) : "-"} vivo=${o.viv ? o.viv.n + (o.viv.cual ? ":" + o.viv.cual : "") : "-"} viva=${d.viva ? 1 : 0} creador=${o.creador ? 1 : 0} historia=${o.historia ? 1 : 0} top5=${o.top5 ?? "-"} server=${o.compra ? "compra" : "no"}${o.no ? "(" + o.no + ")" : ""} releida=${o.releida ? 1 : 0} px=${pe.px != null ? pe.px.toFixed(3) : "-"} emp=${pe.emp ?? "-"} entra=${pe.ent != null ? pe.ent.toFixed(1) : "-"} g3=${pe.g3 ?? "-"}`;
  log(`[SOLABC] sym=${c.sym} mint=${c.mint} abre te=${te.toFixed(1)} lote=${lote} ${txt} ${n3Premig(o.sitio, c.t0)}`);
  const su = (A, v) => { A.n++; A.pnl += v; if (v > 0) A.gan++; }, f3 = (v) => (v >= 0 ? "+" : "") + v.toFixed(3), reloj = (seg, f) => { const h = setTimeout(() => { try { f(); } catch (e) { log(`⚠️ niveles A-B-C ${c.sym}: ${e && e.message}`); } }, Math.max(1, seg + RETRASO_S + 3) * 1000); if (h.unref) h.unref(); };
  const vale = (tx, L) => { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0; return lote2Opera(P0, c.precioIni, te, Math.min(tx, Math.max(te + RETRASO_S, tU)), L).pnl; };
  let v = null, v1 = null;
  reloj(sale, () => { K.abiertas = Math.max(0, K.abiertas - 1); v = vale(te + sale, lote); v1 = vale(te + sale, ESTR_SOL); su(K.lote[nv], v); su(K.uno[nv], v1); K.sol += lote; if (o.releida) { su(K.rel, v); su(K.rel1, v1); }
    { const z0 = () => ({ n: 0, gan: 0, pnl: 0 }), Ld = K.lado || (K.lado = { desde: Date.now(), px12: z0(), px10: z0(), pxMenos: z0(), emp3: z0(), empMenos: z0(), sinDato: z0() }); for (const k_ of ["fuerte", "px12Flojo", "pxMenosEntra", "fuerte10"]) if (!Ld[k_]) Ld[k_] = z0();   /* todo a 1 SOL, repartido por el dato del segundo de la compra */
      if (pe.px == null) su(Ld.sinDato, v1); else { su(pe.px >= 1.2 ? Ld.px12 : pe.px >= 1 ? Ld.px10 : Ld.pxMenos, v1); su(pe.emp >= 3 ? Ld.emp3 : Ld.empMenos, v1); if (pe.ent != null) { if (pe.px >= 1 && pe.ent >= 11.4) su(Ld.fuerte10, v1); if (pe.px >= 1.2) su(pe.ent >= 11.4 ? Ld.fuerte : Ld.px12Flojo, v1); else if (pe.px < 1 && pe.ent >= 11.4) su(Ld.pxMenosEntra, v1); } } }
    const tot = K.lote.A.pnl + K.lote.B.pnl + K.lote.C.pnl, tot1 = K.uno.A.pnl + K.uno.B.pnl + K.uno.C.pnl;
    K.ultimas.unshift({ t: c.t0, sym: c.sym, mint: c.mint, nv, lote, sale, pnl: +v.toFixed(4), uno: +v1.toFixed(4), rel: !!o.releida, px: pe.px != null ? +pe.px.toFixed(3) : null, emp: pe.emp, ent: pe.ent != null ? +pe.ent.toFixed(1) : null, g3: pe.g3 ?? null }); if (K.ultimas.length > 120) K.ultimas.length = 120;
    log(`[SOLABC] sym=${c.sym} mint=${c.mint} cierra te=${te.toFixed(1)} lote=${lote} pnl=${v.toFixed(4)} a_${ESTR_SOL}_sol=${v1.toFixed(4)} ${txt} acum=${f3(tot)} acum_A=${f3(K.lote.A.pnl)}/${K.lote.A.n} acum_B=${f3(K.lote.B.pnl)}/${K.lote.B.n} acum_C=${f3(K.lote.C.pnl)}/${K.lote.C.n} acum_a_${ESTR_SOL}_sol=${f3(tot1)}`); });
  if (nv === "B" && sale !== ESTR_DENTRO_S) reloj(Math.max(sale, ESTR_DENTRO_S) + 2, () => { if (v1 == null) return; const w1 = vale(te + ESTR_DENTRO_S, ESTR_SOL), G = K.b296; G.n++; G.a270 += v1; G.a296 += w1; log(`[SOLABC] sym=${c.sym} mint=${c.mint} compara nivel=B a_${sale}s=${v1.toFixed(4)} a_${ESTR_DENTRO_S}s=${w1.toFixed(4)} (a ${ESTR_SOL} SOL) acum_a_${sale}s=${f3(G.a270)} acum_a_${ESTR_DENTRO_S}s=${f3(G.a296)} n=${G.n}`); });
  if (nv !== "B" && N3_TRAIL > 0) { K.corriendo++; reloj(N3_TRAIL_TOPE_S, () => { K.corriendo = Math.max(0, K.corriendo - 1); if (v == null) return; const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, g = n3Corre(serieVerdad(P0, Math.round(te) + N3_TRAIL_TOPE_S + 2, c.precioIni), te, tU, N3_TRAIL, N3_TRAIL_DESDE, N3_TRAIL_TOPE_S);
      const w = vale(g.t, lote), w1 = vale(g.t, ESTR_SOL), G = K.tr; G.n++; G.pnl += w; G.base += v; G.pnl1 += w1; G.base1 += v1; if (w1 > 0) G.gan++;
      const u = K.ultimas.find(q => q.mint === c.mint); if (u) { u.corre = +w1.toFixed(4); u.tCorre = Math.round(g.t - te); }
      log(`[SOLABC] sym=${c.sym} mint=${c.mint} corre nivel=${nv} trailing=${N3_TRAIL}% desde=${N3_TRAIL_DESDE}s sale=${Math.round(g.t - te)}s${g.cae ? "" : "(tope_o_fin)"} grabado_hasta=${Math.round(tU)}s a_${ESTR_SOL}_sol: corriendo=${w1.toFixed(4)} a_${sale}s=${v1.toFixed(4)} · con_lote: corriendo=${w.toFixed(4)} a_${sale}s=${v.toFixed(4)} · acum_a_${ESTR_SOL}_sol corriendo=${f3(G.pnl1)} frente_a=${f3(G.base1)} n=${G.n}`); }); }
  if (nv !== "B" && DENTRO_ON) reloj(Math.max(sale, 296) + 4, () => { n3Dentro(c, nv, te, o.filas); }); }
// [26-dic] «QUIÉN SIGUE DENTRO», SOLO SE APUNTA (Tony: «vale»). De cada compra A o C, pasados los 296 s: se leen las operaciones de su piscina en esos 5 min (lo único que gasta:
//   10 créditos por cada 100 operaciones, ≈ 265 por token en la prueba; DENTRO_TOPE_TX y DENTRO_TOPE_DIA lo limitan) y, con la curva que ya estaba leída, se apunta qué han hecho
//   los que venían de la curva y los compradores de la piscina a los 240 y a los 296 s. No decide nada. APAGADO de serie (gasta créditos: falta el «sí» de Tony); DENTRO=1 lo enciende.
const DENTRO_ON = N3 && process.env.DENTRO === "1", DENTRO_TOPE_TX = numEnv("DENTRO_TOPE_TX", 6000), DENTRO_TOPE_DIA = numEnv("DENTRO_TOPE_DIA", 20000), DENTRO_T = [240, 296];
function n3Dentro(c, nv, te, filasCurva) { const E = P.estr, dia = new Date().toISOString().slice(0, 10), G = E.dentro = E.dentro && E.dentro.n != null ? E.dentro : { desde: Date.now(), n: 0, ok: 0, cr: 0, dia, crHoy: 0, saltadas: 0 };
  if (G.dia !== dia) { G.dia = dia; G.crHoy = 0; } if (!c.pool) { log(`[SOLDENTRO] sym=${c.sym} mint=${c.mint} nivel=${nv} no=sin_piscina`); return; }
  if (G.crHoy >= DENTRO_TOPE_DIA) { G.saltadas++; log(`[SOLDENTRO] sym=${c.sym} mint=${c.mint} nivel=${nv} no=tope_del_dia (${G.crHoy} créditos hoy)`); return; }
  G.n++; DENTROM.leePiscina(RPC, c.pool, c.mint, c.t0 / 1000 - 10, c.t0 / 1000 + DENTRO_T[DENTRO_T.length - 1] + 3, { topeTx: DENTRO_TOPE_TX, porPagina: 1000, maxMs: 40000 }).then(r => { const cr = (r && r.creditos) || 0; G.cr += cr; G.crHoy += cr; E.creditos += cr;
    if (!r || r.estado !== "ok") { log(`[SOLDENTRO] sym=${c.sym} mint=${c.mint} nivel=${nv} no=${r ? r.estado : "-"}${r && r.err ? " err=" + String(r.err).replace(/\s+/g, "_").slice(0, 80) : ""} creditos=${cr}`); return; }
    const x = DENTROM.rasgos(filasCurva, r.filas, DENTRO_T, c.estr && c.estr.creV && c.estr.creV !== "?" ? c.estr.creV : (c.creador || null)); if (x) G.ok++;
    log(`[SOLDENTRO] sym=${c.sym} mint=${c.mint} nivel=${nv} te=${te.toFixed(1)} tx=${r.n}${r.cortada ? " cortada=1" : ""} creditos=${cr} ms=${r.ms} ${DENTROM.texto(x, DENTRO_T)} acum_creditos=${G.cr} hoy=${G.crHoy}`); }).catch(e => log(`⚠️ quién sigue dentro ${c.sym}: ${e && e.message}`)); }
function estrN3txt() { try { if (!N3) return "niveles A-B-C apagado"; const K = estrN3(), f = (A) => `${A.n} (${A.gan} gan.) ${A.pnl >= 0 ? "+" : ""}${A.pnl.toFixed(3)}`, sg = (v) => (v >= 0 ? "+" : "") + v.toFixed(3), L = K.lote, U1 = K.uno, n = L.A.n + L.B.n + L.C.n, tot = L.A.pnl + L.B.pnl + L.C.pnl, tot1 = U1.A.pnl + U1.B.pnl + U1.C.pnl, G = K.tr, D = P.estr.dentro;
    return `PAPEL, niveles A-B-C desde ${new Date(K.desde).toLocaleString("es-ES", { timeZone: "Europe/Madrid" })} · lotes A ${N3_LOTES[0]} · B ${N3_LOTES[1]} · C ${N3_LOTES[2]} · salen a los ${N3_SALE.join(" · ")} s · TOTAL ${n} compras ${sg(tot)} SOL (puesto ${K.sol.toFixed(2)} SOL) · A (viva, puesto ≥ ${Math.round(N3_PUESTO * 100)}, creador o historia): ${f(L.A)} · B (viva, puesto ≥ ${Math.round(N3_PUESTO * 100)}, sin creador): ${f(L.B)} · C (no viva, creador o historia, puesto ≥ ${Math.round(N3_C_PUESTO * 100)}): ${f(L.C)} · abiertas ${K.abiertas} · de ellas ya las compraba la estrategia ${K.yaCompra} · DE ELLAS CON CURVA RELEÍDA EN LIMPIO: ${f(K.rel)} (a ${ESTR_SOL} SOL: ${f(K.rel1)}) ‖ A ${ESTR_SOL} SOL: total ${sg(tot1)} · A ${f(U1.A)} · B ${f(U1.B)} · C ${f(U1.C)} ‖ AL LADO, a ${ESTR_SOL} SOL: A y C dejándolas correr (trailing ${N3_TRAIL} % desde ${N3_TRAIL_DESDE} s): ${G.n} cerradas ${sg(G.pnl1)} frente a ${sg(G.base1)} vendiendo a su hora (${K.corriendo} corriendo) · B a ${N3_SALE[1]} s ${sg(K.b296.a270)} frente a ${sg(K.b296.a296)} a ${ESTR_DENTRO_S} s (${K.b296.n})${D ? ` ‖ quién sigue dentro: ${D.ok}/${D.n} apuntadas, ${D.cr} créditos (hoy ${D.crHoy})` : ""}`; } catch (e) { return ""; } }
setInterval(() => { try { if (N3) log(`[SOLABCSALUD] ${estrN3txt()}`); } catch (e) {} }, 10 * 60e3);
function estrMix() { const E = P.estr, z = () => ({ n: 0, gan: 0, pnl: 0 }); if (!E.mix || !E.mix.qms) E.mix = { desde: Date.now(), qms: z(), sinQms: z(), vof: z() }; return E.mix; }
function estrMasTxt() { try { const E = P.estr, f = (A) => `${A.n} (${A.gan} gan.) ${A.pnl >= 0 ? "+" : ""}${A.pnl.toFixed(3)}`, C = E.ctas || {}, M = estrMix(), S = E.sal; const z = { n: 0, gan: 0, pnl: 0 };
    return ` ‖ MÁS CUENTAS EN PAPEL: curva orgánica (< ${ORG_GRANDE} compras de ≥ 2 SOL y ≥ ${ORG_TEN} carteras al 50 %, de lo rechazado) ${f(C.organica || z)} · 16 normas sin las letras (lo que quitan ${[...ESTR_NUEVAS_SET].join("+") || "-"}) ${f(C.sinBC || z)} · RESCATE (vetada por la 15 con ≥ ${RESC_15} ráfagas o por la 11 con ≥ ${RESC_11}) ${f(C.rescate || z)} · lo que quita la B ${f(C.vetoB || z)} · CURVAS CORTADAS que entrarían (leídas limpias; solo papel) ${f(C.cortada || z)}${E.limpia ? ` [releídas ${E.limpia.rel}, valen ${E.limpia.relOk}, ${E.limpia.relCr} créditos · comparadas ${E.limpia.cmp}: normas iguales ${E.limpia.igual}, créditos ${E.limpia.cr} → ${E.limpia.crL}, operaciones que faltan ${E.limpia.faltan}]` : ""}${E.fam ? ` · FAMILIAS: caliente (≥ ${CAL_B60} SOL en los últimos 60 s) ${f(E.fam.cal)} · resto ${f(E.fam.noCal)} · compras clonadas (≥ ${CLON_MODAL}) ${f(E.fam.clon)} · sin clonadas ${f(E.fam.noClon)} · historia + caliente ${f(E.fam.histCal)}` : ""}${S && S.l2 ? ` · 2.º LOTE en las calientes (${S.l2.cal} con salidas hechas): a los 30 s ${f(S.l2.s30)} · a los 60 s ${f(S.l2.s60)}` : ""} · quieta + medio sin fino ${f(M.qms)} · todo menos eso ${f(M.sinQms)} · vivas o fino ${f(M.vof)}${S && S.n ? ` ‖ OTRAS SALIDAS en papel (${S.n} compras): a 296 s ${S.p296.toFixed(3)} · a 600 s ${S.p600.toFixed(3)} · a 900 s ${S.p900.toFixed(3)} · a 1.800 s ${S.p1800.toFixed(3)} · trailing 60 s ${S.trail.toFixed(3)} · TP +50 % ${S.tp50.toFixed(3)}${S.c60n ? ` · corte a 60 s si −${C60_PCT} % (${S.c60n} compras, ${S.c60cortes || 0} cortadas) ${S.c60.toFixed(3)} frente a ${S.c60base.toFixed(3)}` : ""}${S.viva ? ` · VIVAS ${S.viva.n}: 296 s ${S.viva.p296.toFixed(3)}, 600 s ${S.viva.p600.toFixed(3)}, trailing ${S.viva.trail.toFixed(3)}, corte60 ${S.viva.c60.toFixed(3)}` : ""}${S.quieta ? ` · QUIETAS ${S.quieta.n}: 296 s ${S.quieta.p296.toFixed(3)}, 600 s ${S.quieta.p600.toFixed(3)}, trailing ${S.quieta.trail.toFixed(3)}, corte60 ${S.quieta.c60.toFixed(3)}` : ""}` : ""}`; } catch (e) { return ""; } }
function estrEmp(c, te, no, emp) { const E = P.estr, K = E.emp = E.emp || { desde: Date.now(), n: 0, gan: 0, pnl: 0, abiertas: 0, ultimas: [] }; if (c.estr.emp) return; c.estr.emp = { te }; K.abiertas++;
  log(`[SOLEMP] sym=${c.sym} mint=${c.mint} abre te=${te.toFixed(1)} lote=${ESTR_SOL} no=${no} emp=${emp.vc.toFixed(2)}/${emp.cart} compras30=${emp.c.toFixed(1)}SOL`);
  const t = setTimeout(() => { try { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, tx = Math.min(te + ESTR_DENTRO_S, Math.max(te + RETRASO_S, tU)), v = lote2Opera(P0, c.precioIni, te, tx, ESTR_SOL);
      K.abiertas = Math.max(0, K.abiertas - 1); K.n++; K.pnl += v.pnl; if (v.pnl > 0) K.gan++; K.ultimas.unshift({ t: c.t0, sym: c.sym, mint: c.mint, no, vc: +emp.vc.toFixed(2), cart: emp.cart, pnl: +v.pnl.toFixed(4) }); if (K.ultimas.length > 60) K.ultimas.length = 60;
      log(`[SOLEMP] sym=${c.sym} mint=${c.mint} cierra te=${te.toFixed(1)} dentro=${Math.round(tx - te)}s pe=${v.pe.toFixed(4)} px=${v.px.toFixed(4)} lote=${ESTR_SOL} papel=${v.pnl.toFixed(4)}SOL no=${no} emp=${emp.vc.toFixed(2)}/${emp.cart} acum_emp=${K.pnl.toFixed(3)} n=${K.n} gan=${K.gan}`); } catch (e) { K.abiertas = Math.max(0, K.abiertas - 1); log(`⚠️ empujón ${c.sym}: ${e && e.message}`); } }, Math.max(1, ESTR_DENTRO_S + RETRASO_S + 3) * 1000); if (t.unref) t.unref(); }
// [11-dic noche] CURVA RÁPIDA (< 3 min) CON KOL CON NOMBRE, en papel (Tony: «lo vamos a poner 12 horas»): la misma compra, vendida a los 296 s (lo de siempre) y a los 600 s. Solo apunta: no cambia ninguna compra ni venta.
function estrKol(c, l, p296) { const E = P.estr, K = E.kol = E.kol || { n: 0, p296: 0, p600: 0, g296: 0, g600: 0 }; const falta = l.te + 600 + RETRASO_S + 2 - (Date.now() - c.t0) / 1000;
  const t = setTimeout(() => { try { const P0 = c.puntos, tU = P0.length ? P0[P0.length - 1].t : 0, tx = Math.min(l.te + 600, Math.max(l.te + RETRASO_S, tU)), v = lote2Opera(P0, c.precioIni, l.te, tx, l.x);
      K.n++; K.p296 += p296; K.p600 += v.pnl; if (p296 > 0) K.g296++; if (v.pnl > 0) K.g600++;
      log(`[SOLKOL] sym=${c.sym} mint=${c.mint} nivel=${l.nivel} kol=${l.kol} seg=${l.seg} a296=${p296.toFixed(4)}SOL a600=${v.pnl.toFixed(4)}SOL (vendido en el s ${Math.round(tx)}) acum296=${K.p296.toFixed(3)} acum600=${K.p600.toFixed(3)} n=${K.n}`); } catch (e) { log(`⚠️ kol ${c.sym}: ${e && e.message}`); } }, Math.max(1, falta) * 1000); if (t.unref) t.unref(); }
// 4) el token cumple 1 h (o su cámara se cierra antes): ¿fue ×4 limpio?, ¿hizo rug? → sus compradores suman en la tabla de carteras
function estrResuelve(c) { if (!ESTR || !ESTR.E.pend.has(c.mint)) return; const X = ESTRM.serie(c.puntos, 3600); const ok = c.puntos.length > 1 && Math.abs(X[4] - 1) > 1e-9; const z = ESTRM.resuelve(X);
  if (z.rt >= 0) ESTR.apuntaRug(c.mint, c.t0 / 1000 + z.rt); const mint = c.mint; const aplica = () => { if (!ESTR.E.pend.has(mint)) return; if (ok) ESTR.resuelto(mint, z.x4, z.rug); else ESTR.E.pend.delete(mint); };
  const falta = c.t0 + 3600e3 - Date.now(); if (falta > 500) setTimeout(aplica, falta); else aplica(); }
function estrCierra(c, motivo) { const e = c.estr; if (!e) return; clearTimeout(e.timer); const l = e.pos;
  if (l) estrRealVende(c);   // [8-dic] si la cartera de verdad está dentro y la cámara se cierra (o el server se apaga), vende
  if (l && !l.hecho) { if (l.tx == null && c.puntos.length) { l.tx = Math.max(l.te + RETRASO_S, c.puntos[c.puntos.length - 1].t); l.por = /apagado/.test(motivo || "") ? "apagado" : "fin"; } estrValora(c, true); }
  if (/apagado|no se graba|Mayhem/.test(motivo || "") || e.resuelta) return; e.resuelta = true; estrResuelve(c); }
setInterval(() => { if (!ESTR) return; const ahora = Date.now();
  for (const c of S.camaras.values()) { const e = c.estr; if (!e || c.fin || !c.precioIni) continue; const edad = (ahora - c.t0) / 1000;
    try { if (e.rug == null && edad > 10 && edad <= 3700 && ESTR.E.pend.has(c.mint)) { const rt = ESTRM.rugT(ESTRM.serie(c.puntos, Math.min(3600, Math.floor(edad)))); if (rt >= 0 && rt <= edad - 3) { e.rug = rt; ESTR.apuntaRug(c.mint, c.t0 / 1000 + rt); } }
      if (!e.resuelta && edad >= 3602) { e.resuelta = true; estrResuelve(c); } } catch (err) { S.errores++; } }
  ESTR.caducan(ahora / 1000); }, 15000);
setInterval(() => { if (ESTR) ESTR.guarda().catch(() => {}); }, numEnv("ESTR_GUARDA_MIN", 20) * 60e3);
// lo que la página enseña de la cartera de verdad (nunca la clave; la dirección, recortada)
function estrRealVivo() { try { const r = REAL.resumen(); if (!r.listo || !REAL_ESTR || VIEJA) return null; const T = (r.totales && r.totales.estr) || { n: 0, gan: 0, real: 0, modelo: 0, metido: 0, ganModelo: 0 };
    const TC = (r.totales && r.totales.curva) || { n: 0, gan: 0, real: 0, modelo: 0, metido: 0 };
    return { loteEstr: REAL_LOTE_ESTR, curva: ANTES && ANTES.realNivel ? { nivel: ANTES.realNivel, lote: REAL_LOTE_CURVA, n: TC.n, gan: TC.gan, real: +(+TC.real).toFixed(5), modelo: +(+TC.modelo).toFixed(5), parada: !!r.curvaParada } : null, nivel: REAL_ESTR, armado: !!r.armado, motivo: r.motivo || null, cartera: r.cartera ? r.cartera.slice(0, 4) + "…" + r.cartera.slice(-4) : null, saldo: r.saldo, lote: r.lote, dentro: r.dentro, simulado: !!r.simulado,
      n: T.n, gan: T.gan, real: +(+T.real).toFixed(5), modelo: +(+(P.estr.realN ? P.estr.realModelo : T.modelo)).toFixed(5), metido: +(+T.metido).toFixed(4), hoy: r.hoy ? +(+r.hoy.real || 0).toFixed(5) : 0, topeDia: r.topes.perdidaDiaAhora, reserva: r.topes.RESERVA,
      fallos: r.totales.fallos || 0, latMs: r.latencia && r.latencia.totalMed != null ? r.latencia.totalMed : null,
      ultimos: (r.cuadres || []).filter(q => q.estr).slice(0, 12).map(q => { const cc = S.camaras.get(q.mint) || CERRADAS.get(q.mint), mr = cc && cc.estr && cc.estr.pos && cc.estr.pos.modeloReal; return { t: q.t, sym: q.sym, mint: q.mint, real: q.real, modelo: mr != null ? mr : q.estimado, lote: q.lote, nota: q.nota || null }; }) }; } catch { return null; } }
function estrTxt() { const E = P.estr, k = CURVAE.resumen(), r = ESTR ? ESTR.resumen() : null; const N = (a) => `${a.n} (${a.gan} gan.) ${a.pnl >= 0 ? "+" : ""}${a.pnl.toFixed(3)} SOL`; const td = E.tDec.slice().sort((a, b) => a - b);
  const h = Math.max(0.05, (Date.now() - (E.desde || Date.now())) / 3600e3);
  return !ESTR ? "estrategia apagada" : `${(() => { const R = estrRef(), a = R.niveles[ESTR_NIVEL] || R.niveles.ancho; return `DESDE ${new Date(ESTR_REF).toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}: ${a.n} (${a.gan} gan.) ${a.pnl >= 0 ? "+" : ""}${a.pnl.toFixed(3)} SOL ‖ `; })()}en papel, ${ESTR_SOL} SOL, abre con «${ESTR_NIVEL}», vende a los ${ESTR_DENTRO_S} s · lee ${estrTodas() ? "TODAS las curvas" : "solo las de señal"} · lleva ${h.toFixed(1)} h: vistos ${E.vistos} · leídas ${E.leidas} (sin curva ${E.sinCurva}, incompletas ${E.incompletas}, sin leer ${E.noLeidas}) · pasan las normas ${E.pasan} (creador ${E.senales.creador}, historia ${E.senales.historia}, cartera ${E.senales.cartera}; sin señal ${E.sinSenal}) · tarde ${E.tarde} · abiertas ${E.abiertas} · FINO ${N(E.niveles.fino)} · MEDIO ${N(E.niveles.medio)} · ANCHO ${N(E.niveles.ancho)} · decide a los ${td.length ? td[Math.floor(td.length / 2)] : "-"} s (mediana) · 🧬 curvas: ${k.ok}/${k.pedidas} (${k.fallos} fallos, ${k.cortadas} cortadas), ${k.msMed ?? "-"} ms (p90 ${k.msP90 ?? "-"}), ${E.creditos} créditos (≈ ${kM(E.creditos / h * 24)} al día)${k.ultErr ? " · último error: " + k.ultErr : ""} · tabla: ${r.carteras} carteras, ${r.resueltos} tokens resueltos (${r.x4} ×4 limpios), ${r.pendientes} pendientes, de ${r.origen}${E.emp ? ` ${VIVO ? (() => { const V = estrVivo(), f = (q) => `${q.n} (${q.gan} gan., ${q.sube} suben ≥50 %, ${q.hunde} se hunden) ${q.pnl >= 0 ? "+" : ""}${q.pnl.toFixed(3)} SOL`; return `‖ VIVAS (${VIVO_MIN}+ señales de: ≥ ${VIVO_CART} carteras, ventas ≥ ${VIVO_VC}, mayor < ${VIVO_TOP1} %, curva < ${VIVO_SEG} s): ${f(V.viva)} · QUIETAS: ${f(V.quieta)} · desde el 21-dic: FUERTES (${Math.max(VIVO_MIN, VIVO_LOTE_MIN)}+ señales${VIVO_LOTE_X > 1 ? `; lote real ×${VIVO_LOTE_X}` : ""}) ${f(V.v3 || { n: 0, gan: 0, pnl: 0, sube: 0, hunde: 0 })} · JUSTAS ${f(V.v2 || { n: 0, gan: 0, pnl: 0, sube: 0, hunde: 0 })}${(() => { const G = P.estr.gm; if (!GM || !G) return ""; const g = (A) => `${A.n}: ${A.base >= 0 ? "+" : ""}${A.base.toFixed(3)} → ${A.gm >= 0 ? "+" : ""}${A.gm.toFixed(3)}`; return ` ‖ SI A LOS 5 MIN GANA, STOP MÓVIL ${GM_X} % (papel; a 296 s → así): vivas ${g(G.viva)} · fuertes ${g(G.v3)} · justas ${g(G.v2)} · quietas ${g(G.quieta)}`; })()} ‖ REGLA 1 (sin las quietas con < ${UNA_MIN} de carteras de una compra${QUIETA_FUERA ? "; ENCENDIDA de verdad" : "; solo en papel"}): queda ${estrR1().queda.n} (${estrR1().queda.gan} gan.) ${estrR1().queda.pnl >= 0 ? "+" : ""}${estrR1().queda.pnl.toFixed(3)} · quita ${estrR1().quita.n} (${estrR1().quita.gan} gan.) ${estrR1().quita.pnl >= 0 ? "+" : ""}${estrR1().quita.pnl.toFixed(3)} · regla 1 + vivas ×2${VIVO_LOTE_X > 1 ? " (ENCENDIDO de verdad ×" + VIVO_LOTE_X + ")" : ""}: ${estrR1().doble.pnl >= 0 ? "+" : ""}${estrR1().doble.pnl.toFixed(3)} en ${estrR1().doble.n} lotes `; })() : ""}‖ EMPUJÓN FINAL LIMPIO en papel (ventas/compras < ${EMP_VC} y ≥ ${EMP_CART} carteras en los últimos ${EMP_S} s): ${E.emp.n} (${E.emp.gan} gan.) ${E.emp.pnl >= 0 ? "+" : ""}${E.emp.pnl.toFixed(3)} SOL, abiertas ${E.emp.abiertas}` : ""}${estrMasTxt()}`; }
setInterval(() => { try { log(`[SOLESTRSALUD] ${estrTxt()}`); } catch (e) {} }, 10 * 60e3);
// [11-dic] COMPRAR EN LA CURVA, ANTES DE MIGRAR, EN PAPEL (antes.js; Tony: «cuanto antes se pueda entrar mejor» · «sí»). Vigila las curvas del 71 al 100 %, y a la que cruza el
//   ANTES_PCT % (75) le mira las normas y las señales con el estado de la estrategia (solo lo lee) y apunta la compra en papel al precio de la curva. Si migra, vende donde vende
//   la estrategia de siempre, en la piscina grabada; si no, stop del 30 % o 30 min. No compra de verdad ni toca la estrategia de siempre. ANTES=0 lo apaga. ANTES_TOPE_DIA: créditos/día en lecturas.
const ANTES_ON = process.env.ANTES !== "0" && !!ESTR;
// vender en la piscina de verdad, en el segundo t desde que migró, u tokens comprados en la curva (la piscina no lleva nuestro SOL: entró por la curva)
function antesValora(c, t, u) { const P0 = c.puntos || []; if (!c.precioIni || P0.length < 2) return null; const tfin = P0[P0.length - 1].t; if (tfin < t + RETRASO_S && !c.fin) return { listo: false };
  const f = precioEnPts(P0, Math.min(t + RETRASO_S, tfin)), v = precioVerdad(f, c.precioIni), rt = K_MIG / v.S, bruto = v.S * u / (rt + u); return { listo: true, px: f, neto: bruto * (1 - comisionPS(v.mc) / 100) }; }
// [13-dic] LA CURVA DE VERDAD (Tony: «pon en comprar en la curva al medio»): cada compra del nivel ANTES_REAL (medio) de la cuenta de la curva se manda también a la
//   cartera de verdad, con REAL_LOTE_CURVA (0,01) y por REAL_RUTA_CURVA (Jupiter y, si no sale, PumpPortal: la ruta directa solo sabe de PumpSwap). Vende cuando vende
//   el papel: si no migra, en la curva; si migra, a su hora en la piscina (por las rutas de siempre). Solo si la cartera está ARMADA; un token que ya tiene no lo vuelve a comprar.
const recCurva = (mint) => { const c = S.camaras.get(mint) || CERRADAS.get(mint); return { token: mint, symbol: c && c.sym ? c.sym : String(mint).slice(0, 4) + "…", pool: null, puntos: [], rutas: REAL_RUTA_CURVA }; };
function antesRealCompra(mint, info) { let r = null; try { r = REAL.resumen(); } catch { return false; } if (!r.listo || !r.armado || !(REAL_LOTE_CURVA > 0)) return false; if (REAL.dentro(mint)) return false;
  REAL.encola("compra", recCurva(mint), { curva: true, lote: REAL_LOTE_CURVA, precioAhora: () => null }); return true; }
function antesRealVende(mint, o) { const c = S.camaras.get(mint) || CERRADAS.get(mint);
  const rec = o && o.migrado && c && c.pool ? { token: mint, symbol: c.sym, pool: c.pool, pumpswap: c.esPumpSwap, puntos: c.puntos } : recCurva(mint);
  REAL.encola("venta", rec, { curva: true, precioAhora: () => null }); }
let ANTES = null; if (ANTES_ON) { try { P.antes = P.antes && (P.antes.niveles || P.antes._dia != null) ? P.antes : {}; ANTES = ANTESM.crea({ wsUrl: HELIUS_WS, rpcUrl: RPC, lector: CURVAM.crea({ rpcUrl: RPC, topeTx: numEnv("ANTES_CURVA_TOPE", 5000), porPagina: 500, lectores: 2, maxMs: 30000 }),
    ESTR, ESTRM, estado: P.antes, desde: (P.reinicio && P.reinicio.t) || 0, guarda: guardaLeida, log: (m) => console.log(m), camara: (m) => S.camaras.get(m) || CERRADAS.get(m) || null, valoraPiscina: antesValora, real: VIEJA ? null : { compra: antesRealCompra, vende: antesRealVende } }); console.log(`🕐 comprar en la curva, en papel: encendido (${ANTES.txt().split(" · ")[0]})`); } catch (e) { ANTES = null; console.log(`⚠️ «antes de migrar» no arranca (${e && e.message}): el server sigue sin ello`); } }
setInterval(() => { try { if (ANTES) log(`[SOLANTESSALUD] ${ANTES.txt()}${ANTES.txtNv ? ANTES.txtNv() : ""}`); } catch (e) {} }, 10 * 60e3);
const guardaP = () => { try { const tmp = ESTADO_FILE + ".tmp"; fs.writeFileSync(tmp, JSON.stringify({ ...P, ultimas: P.ultimas.slice(0, 300) })); fs.renameSync(tmp, ESTADO_FILE); } catch (e) { } };   // [12-oct] a .tmp y renombrar: con el disco lleno no se pierden las cuentas
setInterval(guardaP, 60e3);

// ── el estado ──
const S = { creadores: new Map(), arranque: Date.now(), solUsd: 0, solUsdT: 0, migs: 0, ultimaMig: 0, curvas: 0, swaps: 0, bytes: 0, wsPor: {}, errores: 0,
  camaras: new Map(),        // mint → la cámara
  vistas: new Set(),         // mints ya vistos (para no repetir)
  pp: { ws: null, ok: false, reconexiones: 0 }, hel: [], nacHechos: 0, nacFallos: 0, ultimas: [] };
// [15-oct] LOS TOKENS YA VISTOS, TAMBIÉN EN EL DISCO. «vistas» solo vivía en memoria: al reiniciarse, el server volvía a «ver migrar» mints que ya
//   había grabado otros días, en su misma piscina (muchas acciones tokenizadas: NVDAx, TSLAx, SPYx, NFLX…; también Ads, DOGE, ZEC…): 26 en las
//   16 h siguientes al despliegue del 14-oct, 5 de ellos operados. El laboratorio y las páginas solo tienen la primera vez de cada mint.
//   Ahora la lista se guarda en VISTAS_FILE cada minuto y se carga al arrancar; si aún no existe, de vistas_semilla.json (los mints grabados
//   hasta el 15-oct). Un mint visto antes del arranque no se opera ni se graba: sale una línea [SOLVETO] tipo=repetido para contarlos.
const VISTAS_FILE = process.env.VISTAS_FILE || (fs.existsSync("/data") ? "/data/solana_vistas.json" : "/tmp/solana_vistas.json");
const PREVIAS = new Set(); let VISTAS_DE = "nada";
try { for (const k of JSON.parse(fs.readFileSync(VISTAS_FILE, "utf-8"))) PREVIAS.add(k); VISTAS_DE = VISTAS_FILE; }
catch { try { for (const k of JSON.parse(fs.readFileSync(path.join(DIR, "vistas_semilla.json"), "utf-8"))) PREVIAS.add(k); VISTAS_DE = "vistas_semilla.json"; } catch {} }
for (const k of PREVIAS) S.vistas.add(k);
const repetidos = { n: 0, ultimos: [] };
const guardaVistas = () => { try { const tmp = VISTAS_FILE + ".tmp"; fs.writeFileSync(tmp, JSON.stringify([...S.vistas])); fs.renameSync(tmp, VISTAS_FILE); } catch (e) { } };
setInterval(guardaVistas, 60e3);
const log = (m) => console.log(m);
log(`📚 ${PREVIAS.size} tokens ya vistos antes del arranque (de ${VISTAS_DE}): si vuelven a «migrar», no se operan ni se graban`);
const corto = (s) => s ? s.slice(0, 4) + "…" + s.slice(-4) : "?";
const f1 = (x) => Math.round(x * 10) / 10, f2 = (x) => Math.round(x * 100) / 100;

// ── el precio de SOL (CoinGecko; si falla, Jupiter) ──
async function precioSol() {
  try { const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd", { signal: AbortSignal.timeout(6000) });
    const j = await r.json(); const p = +j?.solana?.usd; if (p > 0) { S.solUsd = p; S.solUsdT = Date.now(); return; } } catch {}
  try { const r = await fetch(`https://lite-api.jup.ag/price/v2?ids=${WSOL}`, { signal: AbortSignal.timeout(6000) });
    const j = await r.json(); const p = +j?.data?.[WSOL]?.price; if (p > 0) { S.solUsd = p; S.solUsdT = Date.now(); } } catch {}
}

// ── RPC de Helius (sin librerías: JSON-RPC a pelo) ──
async function rpc(method, params, ms = 8000) { S.llamadas = (S.llamadas || 0) + 1; S.porMetodo = S.porMetodo || {}; S.porMetodo[method] = (S.porMetodo[method] || 0) + 1;
  const r = await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: AbortSignal.timeout(ms) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message || JSON.stringify(j.error)); return j.result;
}

// las reservas de la piscina en una transacción: el único owner que tiene a la vez una cuenta del token y otra de WSOL
function reservasDe(post, mint, poolConocida) {
  const porOwner = new Map();
  for (const b of post || []) { if (!b.owner) continue; const amt = +(b.uiTokenAmount?.uiAmountString || b.uiTokenAmount?.uiAmount || 0);
    const o = porOwner.get(b.owner) || { tok: 0, sol: 0 }; if (b.mint === mint && amt > o.tok) o.tok = amt; else if (b.mint === WSOL && amt > o.sol) o.sol = amt; porOwner.set(b.owner, o); }
  if (poolConocida) { const o = porOwner.get(poolConocida); return (o && o.tok > 0 && o.sol > 0) ? { pool: poolConocida, ...o } : null; }
  let mejor = null; for (const [owner, o] of porOwner) if (o.tok > 0 && o.sol > 0 && (!mejor || o.tok > mejor.tok)) mejor = { pool: owner, ...o };
  return mejor;
}

// las dos cuentas de la piscina (la del token y la de WSOL): con ellas basta un accountSubscribe por cuenta, mucho más ligero
function vaultsDe(tx, mint, pool) { const post = tx?.meta?.postTokenBalances || []; const keys = tx?.transaction?.message?.accountKeys || tx?.transaction?.accountKeys || [];
  const pk = (i) => { const k = keys[i]; return typeof k === "string" ? k : (k?.pubkey || null); }; let base = null, quote = null;
  // [5-oct] la cuenta de cada moneda CON MÁS SALDO de la piscina (antes cogía la última: si la piscina tiene otra cuenta pequeña del token, el precio salía disparado)
  let mb = -1, mq = -1; for (const b of post) { if (b.owner !== pool) continue; const amt = +(b.uiTokenAmount?.uiAmountString || 0); if (b.mint === mint && amt > mb) { mb = amt; base = pk(b.accountIndex); } else if (b.mint === WSOL && amt > mq) { mq = amt; quote = pk(b.accountIndex); } }
  return (base && quote) ? { base, quote } : null; }
async function vaultsPorDueno(pool, mint) { const una = async (m) => { const r = await rpc("getTokenAccountsByOwner", [pool, { mint: m }, { encoding: "jsonParsed", commitment: "confirmed" }]);
    let mejor = null; for (const x of r?.value || []) { const a = +(x.account?.data?.parsed?.info?.tokenAmount?.uiAmountString || 0); if (!mejor || a > mejor.a) mejor = { k: x.pubkey, a }; } return mejor ? mejor.k : null; };
  const [base, quote] = await Promise.all([una(mint), una(WSOL)]); return (base && quote) ? { base, quote } : null; }
// la transacción de la migración: la piscina y el precio inicial (con reintentos, porque PumpPortal avisa en cuanto la ve)
async function leeMigracion(firma, mint, poolConocida = null) {   // [20-oct] poolConocida: la canónica de PumpSwap (solo sus reservas)
  for (let i = 0; i < 6; i++) {
    try { const tx = await rpc("getTransaction", [firma, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: TX_VERSION }]);
      if (tx) { const r = reservasDe(tx.meta?.postTokenBalances, mint, poolConocida); if (r) { r.vaults = vaultsDe(tx, mint, r.pool); return r; } return null; } } catch (e) { if (i === 5) throw e; }
    await new Promise(r => setTimeout(r, 1500));
  }
  return null;
}

// ── las conexiones con Helius (varias, con un tope de suscripciones cada una) ──
// [5-oct] LAS MIGRACIONES DIRECTAS DE LA CADENA: Helius manda la transacción de la migración en cuanto la ve (el programa de migración
// de pump.fun), con la piscina y las reservas dentro → no hay que esperar al aviso de PumpPortal ni leer la transacción después.
// PumpPortal sigue de respaldo: la que llegue primero abre la cámara, y se apunta cuánto se adelantó una a la otra.
const MIG_PROGRAM = "39azUYFWPz3VHgKCf3VChUwbpURdCHRxjWVowf5jUJjg";
const MIG_DIRECTA = process.env.MIG_DIRECTA !== "0";
// [28-oct] Solana ya tiene transacciones de «versión 1». Pidiendo versión 0, Helius las manda VACÍAS (solo firma y bloque) y getTransaction da error:
//   el grabador del 27-oct vio así ~1 de cada 3 compras/ventas, y el nacimiento se quedaba sin creador cuando la 1ª transacción del token era de versión 1
//   («el creador ?»: 20 % el 20-21 oct → 63 % el 27). Con versión 1 llegan todas con contenido (99,4 % en vivo en el grabador v3); las de versión 0 y legacy, igual que antes.
const TX_VERSION = 1;
// [28-oct] los 4 programas de «ruido» (bots que tocan la piscina y no compran: ~62 % de los avisos y ~70 % de los bytes por transacciones del mint en el
//   grabador; quitarlos pierde ~0,5 % de las compras/ventas en vivo). Solo en la suscripción por transacciones del mint. QUITA_RUIDO=0 los deja entrar;
//   si Helius no admitiera accountExclude, se vuelve a suscribir sin él (y se apunta en el registro).
const RUIDO_PROGRAMAS = ["5k8WVXF1GeZgHZWS2NJ6S3trf5u69rLJaqT4wogm1vJX", "9KGuApSJZmxHaFzk7pYM6W3feZvowVT1q6thnEGsTfzv", "D6EZCrb1yWM5zUenB1R54U7gKRkKB1WEai9snKEk2EmX", "3QytR2P4PTveP3SAnFjY7vgnXmCq9n3LDVDpxSC6Rctn"];
let quitaRuido = process.env.QUITA_RUIDO !== "0";
// [28-oct] y solo las transacciones que tocan su piscina de PumpSwap (accountRequired): sin eso, una «migración» de un token que no es de pump
//   (acciones tokenizadas y parecidos: su piscina canónica no existe, así que no hay cuentas que vigilar) mandaba TODAS las transacciones del token
//   durante toda la cámara (28-oct: el 74 % de los MB del WebSocket, ~40 k créditos por hora en las ráfagas). Con la piscina, solo llega el 1er swap
//   en ella, que es lo que se buscaba. REQUIERE_PISCINA=0 lo apaga; si Helius lo rechaza, se vuelve a suscribir sin él (y queda en el registro).
let requierePiscina = process.env.REQUIERE_PISCINA !== "0";
const MIGF = { helius: 0, pumpportal: 0, adelanto: [], soloHelius: 0, soloPP: 0 };   // quién llegó primero y por cuánto
const llegadas = new Map();   // mint → { fuente, t }
function apuntaLlegada(mint, fuente) { const a = llegadas.get(mint); const ahora = Date.now();
  if (!a) { llegadas.set(mint, { fuente, t: ahora }); MIGF[fuente]++; if (llegadas.size > 3000) llegadas.delete(llegadas.keys().next().value); return true; }
  if (a.fuente !== fuente && !a.segunda) { a.segunda = true; const ms = ahora - a.t; MIGF.adelanto.push(a.fuente === "helius" ? ms : -ms); if (MIGF.adelanto.length > 500) MIGF.adelanto.shift(); }
  return false; }
function heliusNueva() {
  const H = { ws: null, subs: new Map(), porSub: new Map(), pend: new Map(), nId: 0, ok: false, reconexiones: 0 };
  const abre = () => {
    const ws = new WebSocket(HELIUS_WS); H.ws = ws;
    ws.on("open", () => { H.ok = true; log(`🔌 Helius: conexión ${S.hel.indexOf(H) + 1} abierta`);
      if (MIG_DIRECTA && S.hel.indexOf(H) === 0) { const id = ++H.nId; H.pendMig = id; ws.send(JSON.stringify({ jsonrpc: "2.0", id, method: "transactionSubscribe", params: [{ accountInclude: [MIG_PROGRAM], failed: false, vote: false }, { commitment: "processed", encoding: "jsonParsed", transactionDetails: "accounts", maxSupportedTransactionVersion: TX_VERSION }] })); } for (const c of S.camaras.values()) if (c.hel === H && !c.fin) { H.subs.delete(c.mint); suscribe(H, c); } });   // al reconectar, las cámaras vivas se vuelven a suscribir
    ws.on("message", (raw) => { S.bytes += raw.length; let m; try { m = JSON.parse(raw); } catch { return; }
      { const tipo = m.method === "accountNotification" ? "cuentas" : m.method === "transactionNotification" ? (H.subMig != null && m.params?.subscription === H.subMig ? "migraciones" : H.porSub.get(m.params?.subscription)?.cual === "cart" ? "carteras" : "tx") : "otros"; S.wsPor[tipo] = (S.wsPor[tipo] || 0) + raw.length;
        if (tipo === "carteras") { const K = S.cart || (S.cart = { tokens: 0, ops: 0, bytes: 0, avisos: 0 }); K.bytes += raw.length; K.avisos++; const cc = S.camaras.get(H.porSub.get(m.params.subscription).mint); if (cc) cc.cartB = (cc.cartB || 0) + raw.length; } }   // [12-oct] para saber en qué se van los créditos (Helius cobra 2 por cada 0,1 MB)
      mensajeHelius(H, m); });
    ws.on("close", () => { H.ok = false; H.reconexiones++; H.subs.clear(); H.porSub.clear(); H.pend.clear(); setTimeout(abre, Math.min(30000, 2000 * H.reconexiones)); });
    ws.on("error", (e) => { S.errores++; log(`⚠️ Helius: ${e.message}`); });
  };
  abre(); S.hel.push(H); return H;
}
function heliusConHueco() { for (const H of S.hel) if (H.ok && H.subs.size < MAX_SUBS_WS) return H; if (S.hel.length < WS_MAX) return heliusNueva(); return S.hel.reduce((a, b) => (a.subs.size <= b.subs.size ? a : b)); }
function suscribe(H, c) { if (!H.ok || H.ws.readyState !== WebSocket.OPEN) return;
  if (c.vaults) {   // ligero: solo los saldos de las dos cuentas de la piscina
    for (const cual of ["base", "quote"]) { const id = ++H.nId; H.pend.set(id, { mint: c.mint, cual, tipo: "cuenta" });
      H.ws.send(JSON.stringify({ jsonrpc: "2.0", id, method: "accountSubscribe", params: [c.vaults[cual], { encoding: "jsonParsed", commitment: "processed" }] })); }
    if (c.conCartera && c.pool) { const id = ++H.nId; H.pend.set(id, { mint: c.mint, cual: "cart", tipo: "tx" });
      H.ws.send(JSON.stringify({ jsonrpc: "2.0", id, method: "transactionSubscribe", params: [{ accountInclude: [c.mint], accountRequired: [c.pool], failed: false, vote: false }, { commitment: "processed", encoding: "jsonParsed", transactionDetails: "accounts", maxSupportedTransactionVersion: TX_VERSION }] })); }
  } else {          // sin piscina aún: las transacciones del mint, solo hasta el 1er swap
    const id = ++H.nId; const excl = quitaRuido; const req = requierePiscina && c.pool ? c.pool : null; H.pend.set(id, { mint: c.mint, cual: "tx", tipo: "tx", excl, req });   // [28-oct] versión 1, sin el ruido y solo con su piscina
    H.ws.send(JSON.stringify({ jsonrpc: "2.0", id, method: "transactionSubscribe", params: [{ accountInclude: [c.mint], ...(req ? { accountRequired: [req] } : {}), ...(excl ? { accountExclude: RUIDO_PROGRAMAS } : {}), failed: false, vote: false }, { commitment: "processed", encoding: "jsonParsed", transactionDetails: "accounts", maxSupportedTransactionVersion: TX_VERSION }] })); } }
function desuscribe(H, c) { const L = H.subs.get(c.mint); if (!L) return; H.subs.delete(c.mint);
  for (const { id, tipo } of L) { H.porSub.delete(id); if (H.ok && H.ws.readyState === WebSocket.OPEN) H.ws.send(JSON.stringify({ jsonrpc: "2.0", id: ++H.nId, method: tipo === "cuenta" ? "accountUnsubscribe" : "transactionUnsubscribe", params: [id] })); } }

function mensajeHelius(H, m) {
  if (m.id && m.id === H.pendMig) { H.pendMig = null; if (m.error) log(`⚠️ Helius no deja escuchar las migraciones (${m.error.message || JSON.stringify(m.error)}): solo PumpPortal`); else { H.subMig = m.result; log(`📡 escuchando las migraciones directamente en la cadena (Helius) · PumpPortal de respaldo`); } return; }
  if (m.method === "transactionNotification" && H.subMig != null && m.params?.subscription === H.subMig) { migracionDirecta(m.params.result); return; }
  if (m.id && H.pend.has(m.id)) { const { mint, cual, tipo, excl, req } = H.pend.get(m.id); H.pend.delete(m.id);
    if (m.error) { S.errores++; log(`⚠️ Helius rechazó la suscripción de ${corto(mint)} (${cual}): ${m.error.message || JSON.stringify(m.error)}`);
      if (req && requierePiscina) { requierePiscina = false; log(`↩️ Helius no admite pedir la piscina (accountRequired): sigo sin pedirla`); }   // [28-oct] primero sin la piscina
      else if (excl && quitaRuido) { quitaRuido = false; log(`↩️ Helius no admite quitar el ruido (accountExclude): sigo sin quitarlo`); }   // [28-oct] y se vuelve a suscribir sin él
      if (excl || req) { const c = S.camaras.get(mint); if (c && !c.fin && !c.vaults && !H.subs.has(mint)) suscribe(H, c); }
      return; }
    const L = H.subs.get(mint) || []; L.push({ id: m.result, cual, tipo }); H.subs.set(mint, L); H.porSub.set(m.result, { mint, cual }); return; }
  if (m.method === "accountNotification") {   // un saldo de una de las dos cuentas de la piscina
    const q = H.porSub.get(m.params?.subscription); if (!q) return; const c = S.camaras.get(q.mint); if (!c || c.fin) return; const sl = m.params?.result?.context?.slot; if (sl > 0) c.ultSlot = sl;
    const amt = +(m.params?.result?.value?.data?.parsed?.info?.tokenAmount?.uiAmountString || m.params?.result?.value?.data?.parsed?.info?.tokenAmount?.uiAmount || 0); if (!(amt >= 0)) return;
    if (q.cual === "base") c.resBase = amt; else c.resQuote = amt;
    clearTimeout(c.timerPrecio); c.timerPrecio = setTimeout(() => precioDesdeReservas(c), 150);   // las dos cuentas cambian a la vez: se espera a tener las dos
    return; }
  if (m.method !== "transactionNotification") return;
  const q0 = H.porSub.get(m.params?.subscription); const mint = q0 && q0.mint; if (!mint) return; const c = S.camaras.get(mint); if (!c || c.fin) return; { const sl = m.params?.result?.context?.slot; if (sl > 0) c.ultSlot = sl; }
  const firma = m.params?.result?.signature; if (firma) { if (c.vistas.has(firma)) return; c.vistas.add(firma); if (c.vistas.size > 4000) c.vistas = new Set([...c.vistas].slice(-2000)); }
  if (q0.cual === "cart") { cartApunta(c, m.params.result); return; }   /* [29-dic] la prueba de las carteras: solo apunta quién compra o vende; el precio no se toca */
  const meta = m.params?.result?.transaction?.meta; const r = reservasDe(meta?.postTokenBalances, mint, c.pool || piscinaCanonica(mint)); if (!r) return;   // [20-oct] solo la de PumpSwap: los swaps en otras piscinas del token no cuentan
  if (!c.pool || !c.vaults) { const nueva = !c.pool; c.pool = r.pool; if (c.rec && !c.rec.pool) c.rec.pool = c.pool; const tx = m.params?.result?.transaction; const v = vaultsDe({ meta, transaction: tx?.transaction || tx }, mint, c.pool);
    if (v) c.vaults = v;
    if (nueva || v) { log(`🏊 ${c.sym}: piscina ${corto(c.pool)} ${nueva ? "descubierta" : "vista"} en el 1er swap${v ? " · paso a vigilar solo sus dos cuentas" : ""}`); if (v) { desuscribe(H, c); suscribe(H, c); } } }
  const clave = r.tok.toFixed(6) + "/" + r.sol.toFixed(9); if (c.ultReservas === clave) return; c.ultReservas = clave;
  const precio = r.sol / r.tok; if (!(precio > 0)) return;
  if (!c.precioIni) { c.precioIni = precio; c.ref = "1er swap"; }
  // dirección y cartera (para los primeros minutos)
  let compra = null; const pre = meta?.preTokenBalances; let solAntes = null; if (Array.isArray(pre)) for (const b of pre) if (b.mint === WSOL && b.owner === c.pool) solAntes = +(b.uiTokenAmount?.uiAmountString || b.uiTokenAmount?.uiAmount || 0);
  if (solAntes != null) compra = r.sol > solAntes; const tr = m.params?.result?.transaction?.transaction; const keys = tr?.accountKeys || tr?.message?.accountKeys;
  const firmante = Array.isArray(keys) ? (keys.find(k => k && typeof k === "object" && k.signer)?.pubkey || (typeof keys[0] === "string" ? keys[0] : keys[0]?.pubkey) || null) : null;
  c.swaps++; S.swaps++; c.ultSwap = Date.now();
  const t = (Date.now() - c.t0) / 1000;
  if (t <= 60 && firmante) { c.min1.swaps++; if (compra === true) { c.min1.compradores.add(firmante); c.min1.solIn += (r.sol - (solAntes ?? r.sol)); } else if (compra === false) { c.min1.vendedores.add(firmante); c.min1.solOut += ((solAntes ?? r.sol) - r.sol); } }
  flujoApunta(c, t, compra === true ? r.sol - (solAntes ?? r.sol) : 0, compra === false ? (solAntes ?? r.sol) - r.sol : 0);
  punto(c, t, precio, { s: compra === true ? r.sol - (solAntes ?? r.sol) : compra === false ? -((solAntes ?? r.sol) - r.sol) : 0 });
}
function cartApunta(c, res) { const meta = res?.transaction?.meta, r = reservasDe(meta?.postTokenBalances, c.mint, c.pool); if (!r) return;
  let solAntes = null; for (const b of meta?.preTokenBalances || []) if (b.mint === WSOL && b.owner === c.pool) solAntes = +(b.uiTokenAmount?.uiAmountString || b.uiTokenAmount?.uiAmount || 0);
  if (solAntes == null) return; const s = r.sol - solAntes; if (!(Math.abs(s) > 0)) return;
  const tr = res?.transaction?.transaction, keys = tr?.accountKeys || tr?.message?.accountKeys, w = Array.isArray(keys) ? (keys.find(k => k && typeof k === "object" && k.signer)?.pubkey || (typeof keys[0] === "string" ? keys[0] : keys[0]?.pubkey) || null) : null;
  const t = (Date.now() - c.t0) / 1000, p = c.precioIni && r.tok > 0 ? (r.sol / r.tok / c.precioIni - 1) * 100 : 0, o = c.cart || (c.cart = []), K = S.cart || (S.cart = { tokens: 0, ops: 0, bytes: 0, avisos: 0 });
  if (!c.nCart) K.tokens++; c.nCart = (c.nCart || 0) + 1; K.ops++; o.push([c.nCart, +t.toFixed(1), +s.toFixed(3), +p.toFixed(2), w, res.signature || null]); if (o.length > 3000) o.shift(); }
function cartResumen() { const K = S.cart || { tokens: 0, ops: 0, bytes: 0, avisos: 0 }; return { cada: CARTERAS_CADA, tokens: K.tokens, ops: K.ops, avisos: K.avisos, mb: +(K.bytes / 1e6).toFixed(2), kbOp: K.ops ? +(K.bytes / 1000 / K.ops).toFixed(2) : null }; }
function precioDesdeReservas(c) { if (c.fin || !(c.resBase > 0) || !(c.resQuote > 0)) return; const precio = c.resQuote / c.resBase; if (!(precio > 0)) return;
  // [8-oct] base × SOL de la piscina NO es fijo en PumpSwap: va bajando con las operaciones y salta cuando alguien pone o quita liquidez.
  //   El filtro del 5-oct (no usar el precio si base×SOL se alejaba más de ×0,5-×5 del de la migración) dejaba CONGELADA la curva de 8 de cada 10 tokens
  //   (581 de 718 del 7 al 8-oct): el server dejaba de ver el precio. Ahora solo se aparta una lectura que salta DE GOLPE (más de ×3 frente a la anterior)
  //   hasta que la siguiente la confirma: si era un cambio de liquidez de verdad, la siguiente sale parecida y se acepta; si era un error de lectura, se pierde solo esa.
  { const k = c.resBase * c.resQuote; if (!c.kUlt) { const r0 = c.reservasIni; c.kUlt = r0 && r0.tok > 0 && r0.sol > 0 ? r0.tok * r0.sol : k; }
    const salto = k / c.kUlt;
    if (salto > 3 || salto < 1 / 3) {
      if (c.kPend && Math.abs(k / c.kPend - 1) < 0.3) { c.kPend = null; c.liquidez = (c.liquidez || 0) + 1; if (c.liquidez <= 3) log(`💧 ${c.sym}: cambio de liquidez en la piscina (base×SOL ×${salto.toFixed(2)}) · confirmado, sigo con el precio nuevo`); }
      else { c.kPend = k; c.raros = (c.raros || 0) + 1; if (c.raros === 1 || c.raros % 50 === 0) log(`⚠️ ${c.sym}: lectura rara (base×SOL ×${salto.toFixed(2)} de golpe) · espero a la siguiente${c.raros === 1 ? ' · reviso las cuentas de la piscina' : ''}`);
        if (c.raros === 1 && c.pool && typeof vaultsPorDueno === 'function') vaultsPorDueno(c.pool, c.mint).then(v => { if (v && (v.base !== c.vaults?.base || v.quote !== c.vaults?.quote)) { log(`🔧 ${c.sym}: cuentas de la piscina corregidas`); c.vaults = v; c.resBase = 0; c.resQuote = 0; c.kUlt = 0; c.kPend = null; if (c.hel) { desuscribe(c.hel, c); suscribe(c.hel, c); } } }).catch(() => {});
        return; } }
    else c.kPend = null;
    c.kUlt = k; }
  const clave = c.resBase.toFixed(6) + "/" + c.resQuote.toFixed(9); if (c.ultReservas === clave) return;
  const subeSol = c.ultQuote != null ? c.resQuote > c.ultQuote : null; const dSol = c.ultQuote != null ? Math.abs(c.resQuote - c.ultQuote) : 0; c.ultQuote = c.resQuote; c.ultReservas = clave;
  if (!c.precioIni) { c.precioIni = precio; c.ref = "1er swap"; }
  c.swaps++; S.swaps++; c.ultSwap = Date.now(); const t = (Date.now() - c.t0) / 1000;
  if (t <= 60) { c.min1.swaps++; if (subeSol === true) c.min1.solIn += dSol; else if (subeSol === false) c.min1.solOut += dSol; }
  flujoApunta(c, t, subeSol === true ? dSol : 0, subeSol === false ? dSol : 0);
  punto(c, t, precio, { s: subeSol === true ? dSol : subeSol === false ? -dSol : 0 }); }
// [9-oct] EL FLUJO POR MINUTOS: cuántos swaps y cuánto SOL entra y sale de la piscina en cada minuto de la cámara (para ver si sigue entrando gente)
function flujoApunta(c, t, solIn, solOut) { if (!c.flujo || !(t >= 0)) return; const i = Math.min(1500, Math.floor(t / 60)); const f = c.flujo[i] || (c.flujo[i] = { s: 0, i: 0, o: 0 }); f.s++; if (solIn > 0) f.i += solIn; if (solOut > 0) f.o += solOut; }
// [11-oct] el detalle de cada punto, en el mismo orden que pts=: «n|s|h|l» (swaps en ese segundo | SOL neto, 2 decimales, vacío si 0 | máximo y mínimo del segundo, solo si hubo más de un swap)
function ptxTxt(c) { return c.puntos.map(q => { const n = q.n || 0; const s = q.s && Math.abs(q.s) >= 0.005 ? q.s.toFixed(2) : ""; if (n <= 1) return s ? `${n}|${s}` : String(n); return `${n}|${s}|${f2(q.h)}|${f2(q.l)}`; }).join(","); }
function flujoTxt(c) { if (!c.flujo || !c.flujo.length) return ""; const o = []; for (let i = 0; i < c.flujo.length; i++) { const f = c.flujo[i]; o.push(f ? `${f.s}/${f.i.toFixed(1)}/${f.o.toFixed(1)}` : "0/0/0"); } return o.join(","); }
function punto(c, t, precio, sw) { const p = (precio / c.precioIni - 1) * 100; const ult = c.puntos[c.puntos.length - 1];
  if (sw && sw.s) { const o = c.opsV || (c.opsV = []); c.nOps = (c.nOps || 0) + 1; o.push([c.nOps, +t.toFixed(1), +sw.s.toFixed(3), +p.toFixed(2)]); if (o.length > 300) o.shift(); }   /* [29-dic] las últimas 300 operaciones de la piscina (n.º, segundo, SOL que entra o sale, precio), solo para enseñarlas en la mesa del PC */
  // [11-oct] cada punto lleva también lo que pasó dentro de su segundo: n swaps, SOL neto (entra − sale), máximo y mínimo (sw = null en el latido)
  if (ult && t - ult.t < 1) { ult.p = p; if (sw) { ult.n = (ult.n || 0) + 1; ult.s = (ult.s || 0) + (sw.s || 0); if (p > (ult.h ?? -Infinity)) ult.h = p; if (p < (ult.l ?? Infinity)) ult.l = p; } lote2Mira(c, t, p); f1Mira(c, t, p); lote3Mira(c, t, p); cazaMira(c, t, p); estrMira(c, t, p); return; }            // como mucho un punto por segundo
  c.puntos.push({ t, p, n: sw ? 1 : 0, s: sw ? (sw.s || 0) : 0, h: p, l: p }); alMotor(c, c.puntos.length - 1); /* [5-oct] los anteriores ya no cambian: al motor */ if (p > c.max.p) c.max = { t, p }; if (p < c.min.p) c.min = { t, p }; c.ultPrecio = precio; lote2Mira(c, t, p); f1Mira(c, t, p); lote3Mira(c, t, p); cazaMira(c, t, p); estrMira(c, t, p); }

// ═══ [13-oct] LAS BALLENAS QUE SE COLABAN (Tony: «quitarnos las que podamos») ═══
//  La regla de siempre (migra en ≤5 s con los 5 mayores ≥80 %) necesitaba los segundos hasta migrar, y desde el 7-oct el nacimiento no los trae en ~30 %
//  de los tokens: justo los que se crean y migran de golpe. En los 6.694 grabados del 3 al 12-oct se colaron 1.063 ballenas y 713 bundles, y el server en
//  papel operó 139 de esas ballenas y 457 bundles. Con lo que el server ya sabe a los 3 s de migrar, fuera (herramientas/solana/nuevo/clasifica.py):
//   · la ballena de siempre: migra en ≤5 s con los 5 mayores ≥80 %
//   · salto al migrar: el precio de verdad ×VETO_SALTO (2) o más a los 3 s (alguien mete decenas de SOL al abrir la piscina)
//   · una cartera con toda la curva de bonos (el mayor ≥79 %) o ≤5 tenedores (si el nacimiento se leyó: 0 tenedores con 0 % = no se pudo leer)
//   · bundle (VETO_BUNDLE): migra en ≤5 s sin salto, o sin dato de cuándo se creó (de esos, Helius: 662 de 662 migraron en ≤5 s)
//  En lo grabado no quita ningún token limpio: todos tardan más de 5 s en migrar, no saltan y tienen más de 5 tenedores.
function precioA3s(c) { let v = null; for (const q of c.puntos) { if (Math.round(q.t) > 3) break; v = q.p; } return v; }
function x3De(c) { const p3 = precioA3s(c); return p3 != null ? 1 + p3 / 100 : null; }   // [13-oct, 15:40] el precio que graba a los 3 s / el de migrar (el del papel; ya no el de verdad)
function vetoBallena(c) { const n = c.nac || {}; const leido = !((n.compradores || 0) === 0 && (n.top5 || 0) === 0);
  if (n.seg != null && n.top5 != null && n.seg <= 5 && n.top5 >= 80) return { tipo: "ballena", txt: `ballena de siempre (${n.seg} s hasta migrar, los 5 mayores ${n.top5} %)` };
  const p3 = precioA3s(c), x3 = p3 != null && c.precioIni > 0 ? precioVerdad(1 + p3 / 100, c.precioIni).phi : null;
  if (x3 != null && x3 >= VETO_SALTO) return { tipo: "ballena", txt: `salto al migrar (×${x3.toFixed(1)} de verdad en los 3 primeros segundos)` };
  if (leido && n.top1 != null && n.top1 >= 79) return { tipo: "ballena", txt: `una cartera con toda la curva (el mayor ${n.top1} %)` };
  if (leido && n.compradores != null && n.compradores <= 5) return { tipo: "ballena", txt: `${n.compradores} tenedores al migrar` };
  if (n.seg == null) return { tipo: "bundle", txt: "bundle: no se sabe cuándo se creó (se crea y migra de golpe)" };
  if (n.seg <= 5) return { tipo: "bundle", txt: `bundle: migra ${n.seg} s después de crearse, sin salto` };
  return null; }
// [13-oct] la ballena o el bundle que no se graba: una línea corta con lo que se sabe (para contarlas y poder revisar el veto) y se cierra su cámara sin rescate
function vetoSinGrabar(c, vb) { const p3 = precioA3s(c), x3 = p3 != null && c.precioIni > 0 ? precioVerdad(1 + p3 / 100, c.precioIni).phi : null;
  S.sinGrabar = S.sinGrabar || {}; S.sinGrabar[vb.tipo] = (S.sinGrabar[vb.tipo] || 0) + 1;
  log(`[SOLVETO] sym=${c.sym} mint=${c.mint} pool=${c.pool || "-"} tipo=${vb.tipo} motivo=${vb.txt.replace(/\s+/g, "_")} precioIni=${c.precioIni ? c.precioIni.toExponential(4) : "-"} x3=${x3 != null ? x3.toFixed(3) : "-"} swaps=${c.swaps} ${c.nacTxt ? `nac=${c.nacTxt} ` : ""}pts=${c.puntos.map(q => `${Math.round(q.t)}:${f2(q.p)}`).join(",")}`);
  cierra(c, `${vb.tipo}: no se graba`); }
// el veto: las ballenas y los bundles no se operan; el resto, al motor
function decide(c) { if (c.fin || c.rec || c.veto) return; clearTimeout(c.timerNac); const n = c.nac || {};
  // [11-oct] solo PumpSwap: si la piscina es de otro programa (Meteora, Orca, o el «11111111» de una piscina que no supimos leer) no se opera. Tony: piscina
  //   «11111111», precio inicial 220 veces más bajo que el real → la curva salta a +21.900 % a los 49 s y el papel «ganó» 4,55 SOL de mentira
  if (SOLO_PUMPSWAP && c.esPumpSwap === false) { c.veto = "no es PumpSwap"; P.vetadas++; apunta(c, { nota: "no es PumpSwap", veto: `no es PumpSwap (${(c.programa || "?").slice(0, 8)})` }); log(`🚫 ${c.sym}: la piscina no es de PumpSwap (${(c.programa || "?").slice(0, 8)}) · no se opera`); return; }
  // [10-oct] la piscina rara: una migración de pump.fun vale ~325 SOL de MC; con menos de PISCINA_MIN SOL (de juguete: el lote sería toda la piscina y el
  //   precio es de mentira) o más de PISCINA_MAX (no es de pump.fun: EURC, TRX, QUBT…) no se opera (se graba)
  { const mcSol = c.precioIni > 0 ? c.precioIni * (c.supply || 1e9) : null; if (mcSol != null && (mcSol < PISCINA_MIN || mcSol > PISCINA_MAX)) { c.veto = "piscina rara"; P.vetadas++; apunta(c, { nota: "piscina rara", veto: `piscina rara (${mcSol < 1000 ? mcSol.toFixed(1) : Math.round(mcSol)} SOL de MC)` }); log(`🫧 ${c.sym}: piscina rara (${mcSol < 1000 ? mcSol.toFixed(2) : Math.round(mcSol)} SOL de MC al migrar; lo normal son ~325) · no se opera`); return; } }
  if (VETO_BALLENA || NO_COMPRA_SI_CAE != null || NO_COMPRA_SI_NO_SUBE != null) {   // [13-oct] se mira a los 3 s de migrar (el salto, y si ya cae); si el nacimiento llega antes, se espera
    const t = (Date.now() - c.t0) / 1000; if (t < 3.5 && !c.esperaSalto) { c.esperaSalto = true; setTimeout(() => decide(c), Math.ceil((3.5 - t) * 1000)); return; } }
  if (VETO_BALLENA) {
    const vb = vetoBallena(c); if (vb && (vb.tipo === "ballena" || VETO_BUNDLE)) { c.veto = vb.tipo; P.vetadas++; P.porVeto = P.porVeto || {}; P.porVeto[vb.tipo] = (P.porVeto[vb.tipo] || 0) + 1; apunta(c, { nota: vb.txt, veto: vb.txt, ballena: vb.tipo === "ballena" });
      // [13-oct] y no se graba (ahorra créditos de Helius); 1 de cada GRABA_MUESTRA sí, entera, para comprobar que el veto sigue acertando
      const graba = GRABA_VETADAS || (GRABA_MUESTRA > 0 && (S.vetadasVistas = (S.vetadasVistas || 0) + 1) % GRABA_MUESTRA === 0);
      log(`${vb.tipo === "bundle" ? "📦" : "🐋"} ${c.sym}: ${vb.txt} · no se opera${graba ? (GRABA_VETADAS ? "" : ` · se graba entera como muestra (1 de cada ${GRABA_MUESTRA})`) : " ni se graba"}`);
      if (!graba) vetoSinGrabar(c, vb); return; } }
  estrEmpieza(c);   // [7-dic] la estrategia «fino · medio · ancho», en papel
  // [13-oct] Tony: «si desde que migra hasta que lanza la compra ha bajado un X %, que cancele». No se compra, pero se graba (para comprobar que acierta).
  //   En papel (el limpio con el plan, en los 1.768 limpios que pasan el plan): con 2 % compra 1.021 y pasa de +42,1 a +45,5 SOL; con 10 %, 1.399 y +47,4.
//   [13-oct, 18:45] sin los vetos de hora y 6-60 s, en los 2.661 limpios: con 2 % compra 1.571 y pasa de +31,7 a +53,6 SOL.
  if (NO_COMPRA_SI_CAE != null) { const x3 = x3De(c); if (x3 != null && x3 < 1 - NO_COMPRA_SI_CAE / 100) {
    c.veto = "cae"; P.vetadas++; P.porVeto = P.porVeto || {}; P.porVeto.cae = (P.porVeto.cae || 0) + 1;
    const txt = `ya cae al ir a comprar (${((x3 - 1) * 100).toFixed(1)} % a los 3 s; el corte, −${NO_COMPRA_SI_CAE} %)`; apunta(c, { nota: txt, veto: txt });
    log(`📉 ${c.sym}: ${txt} · no se compra (se graba)`); return; } }
  // [16-oct] la criba 📈 de «Todas»: si a los 3 s no ha subido al menos NO_COMPRA_SI_NO_SUBE %, no se compra (se graba igual, para comprobarlo)
  if (NO_COMPRA_SI_NO_SUBE != null) { const x3 = x3De(c); if (x3 != null && x3 < 1 + NO_COMPRA_SI_NO_SUBE / 100) {
    c.veto = "nosube"; P.vetadas++; P.porVeto = P.porVeto || {}; P.porVeto.nosube = (P.porVeto.nosube || 0) + 1;
    const txt = `no ha subido lo bastante al ir a comprar (${x3 >= 1 ? "+" : ""}${((x3 - 1) * 100).toFixed(1)} % a los 3 s; hace falta +${NO_COMPRA_SI_NO_SUBE} %)`; apunta(c, { nota: txt, veto: txt });
    log(`📈 ${c.sym}: ${txt} · no se compra (se graba)`); return; } }
  const rg = reglaDe(c); if (rg && rg.r.acc < 0) { c.veto = "regla " + (rg.i + 1); c.regla = rg.i + 1; P.vetadas++; const esBallena = /ballena/i.test(rg.r.nota || ""); if (esBallena) { P.porVeto = P.porVeto || {}; P.porVeto.pocos = (P.porVeto.pocos || 0) + 1; } apunta(c, { regla: rg.i + 1, nota: rg.r.nota || "no entrar", veto: rg.r.nota || "no entrar", ballena: esBallena }); log(`⛔ ${c.sym}: regla ${rg.i + 1} (${rg.r.nota || "no entrar"}) · ${n.seg ?? "?"} s · ${n.compradores ?? "?"} tenedores · 5 mayores ${n.top5 ?? "?"} % · ${horaEsp(c.t0)}h · no se opera`); return; }
  c.motor = rg ? motorDe(rg.r.cfg) : MOTOR; c.regla = rg ? rg.i + 1 : 0; apunta(c, { regla: c.regla, nota: rg ? rg.r.nota || "" : "⭐⭐" });
  if (!VIEJA) return;   // [7-dic] el motor de antes ya no arranca: la estrategia nueva va por estrEmpieza (arriba)
  arrancaMotor(c); log(`🎛️ ${c.sym}: al motor (${rg ? "regla " + (rg.i + 1) + ": " + (rg.r.nota || "") : "⭐⭐"}) · ${n.seg != null ? n.seg + " s hasta migrar" : "?"} · ${n.compradores ?? "?"} tenedores · los 5 mayores ${n.top5 ?? "?"} % · ${horaEsp(c.t0)}h`); }
// [5-oct] lo de papel de un token que aún no se ha cuadrado con lo real (para el cuadre de real.js)
const CERRADAS = new Map();
// [24-oct] lo del 2º lote para el cuadre de la cartera de verdad: el papel (a LOTE2_SOL) y el modelo AL MISMO LOTE que el real (lote2Opera con ese lote)
function papel2De(mint, L) { const c = S.camaras.get(mint) || CERRADAS.get(mint); if (!c || !c.lote2) return null; const l = c.lote2;
  let est = null, pap = c.lote2Verdad ?? null; try { if (l.tx != null && c.puntos.length) { if (L > 0) est = lote2Opera(c.puntos, c.precioIni, l.te, l.tx, L).pnl; if (pap == null) pap = lote2Opera(c.puntos, c.precioIni, l.te, l.tx, LOTE2_SOL).pnl; } } catch {}   // [25-oct] el papel aún no está valorado cuando llega el cuadre (1 s después): se calcula igual
  return { papel: pap, estimado: est, lotePapel: LOTE2_SOL, motivo: l.por || null }; }
function papelDe(mint, L) { try { const pc = ANTES && ANTES.papelReal ? ANTES.papelReal(mint) : null; if (pc) return { papel: pc.pnl || 0, real: pc.pnl != null && pc.lote > 0 ? pc.pnl * L / pc.lote : 0, lotePapel: pc.lote, curva: true, nivel: pc.nivel, motivo: pc.por || null }; } catch {}   // [13-dic] compra de la curva (el modelo, escalado al lote)
  const c = S.camaras.get(mint) || CERRADAS.get(mint); if (!c) return null;
  // [8-dic] la estrategia nueva: el papel (a ESTR_SOL) y el MODELO al mismo lote que lo real, con las mismas cuentas de verdad (para ver cuánto se aparta lo real)
  const le = c.estr && c.estr.pos; if (le && le.real) { let pap = null, est = null; try { const tx = le.tx != null ? le.tx : (c.puntos.length ? c.puntos[c.puntos.length - 1].t : null); if (tx != null && c.puntos.length) { pap = le.pnl != null ? le.pnl : lote2Opera(c.puntos, c.precioIni, le.te, tx, le.x).pnl; if (L > 0) est = lote2Opera(c.puntos, c.precioIni, le.te, tx, L).pnl; } } catch {}
    return { papel: pap || 0, real: est || 0, lotePapel: le.x, estr: true, nivel: le.nivel, motivo: le.por || null }; }
  const d = { papel: (c.papel || 0) - (c.pC || 0), real: (c.real || 0) - (c.rC || 0) }; c.pC = c.papel || 0; c.rC = c.real || 0; return d; }
// ═══ [5-oct] EL MOTOR CON CADA TOKEN ═══
// c.rec = el token para el motor (como en el server de Pons) · c.mi = cuántos puntos ha visto · se le dan los puntos ya definitivos
function arrancaMotor(c) { if (c.rec || c.fin || c.veto) return;
  c.rec = { poolId: c.mint, token: c.mint, pool: c.pool, pumpswap: c.esPumpSwap, symbol: c.sym, feePct: 0.25, precioIni: 1, supply: c.supply || 1e9, puntos: [], est: null, desliz: 0.58, gradMs: c.t0, dsV3: 0.58, v3: null };
  c.motor = c.motor || MOTOR; c.mi = 0; P.entradas++; try { if (c.puntos.length) { c.rec.puntos.push({ t: 0, p: 0 }); c.motor.estrategiaInit(c.rec, 1); c.mi = 1; } } catch (e) { log(`⚠️ motor (inicio) ${c.sym}: ${e.message}`); }
  alMotor(c, c.puntos.length - 1); }
function alMotor(c, hasta) { if (!c.rec || c.fin && hasta < c.puntos.length) { if (!c.rec) return; }
  if (!c.mi && c.puntos.length) { c.rec.puntos.push({ t: 0, p: 0 }); try { (c.motor || MOTOR).estrategiaInit(c.rec, 1); } catch (e) {} c.mi = 1; }
  for (; c.mi < hasta; c.mi++) { const q = c.puntos[c.mi]; const pr = +q.p.toFixed(2), tr = Math.round(q.t); c.rec.puntos.push({ t: tr, p: pr });   // [5-oct] igual que en la línea [SOLREC]
    try { (c.motor || MOTOR).estrategiaTick(c.rec, 1 + pr / 100, pr, tr); } catch (e) { S.errores++; if (S.errores < 20) log(`⚠️ motor (tick) ${c.sym}: ${e.message}`); } }
  cuentas(c); }
// lo que ha cerrado el motor: papel (lo del motor) y real estimado (como el artefacto), en SOL
function cuentas(c) { const L = (c.motor || MOTOR).sb.state.posiciones; let abiertas = 0, expuesto = 0; for (const [, m] of MOTORES) if (m !== (c.motor || MOTOR)) for (const p of m.sb.state.posiciones) if (p.estado === "ABIERTA") { abiertas++; expuesto += p.tamaño * K; }
  for (const p of L) { if (p.estado === "ABIERTA") { abiertas++; expuesto += p.tamaño * K; continue; } if (p._contada || p.token !== c.mint && p.poolId !== c.mint && p.rec !== c.rec && !(p.poolId === undefined && p.token === undefined)) { if (p._contada) continue; }
    if (p._contada) continue; const suyo = (p.poolId === c.mint || p.token === c.mint); if (!suyo) continue; p._contada = true;
    if (p.motivo === "NEURONA" && (c.motor || MOTOR).reloj) p.motivo = "RELOJ";   // [14-oct] la venta del reloj (el motor la apunta como NEURONA)
    const papel = (p.neto || 0) * K, real = W.netoReal({ fee: p.feePct, tam: p.tamaño, compras: p.compras || [], entrada: p.entrada, cierre: p.precioCierre }, { _P: c.rec.puntos, _ds: 0.58 }) * K;
    { const P0 = c.rec.puntos; (c.pendVer = c.pendVer || []).push({ compras: (p.compras || []).map(q => ({ t: q.t, p: q.p, precio: q.precio })), entrada: p.entrada, tC: P0.length ? P0[P0.length - 1].t : 0, motivo: p.motivo }); }   // [12-oct] lo de verdad
    P.papel += papel; P.real += real; P.cerradas++; if (real > 0) P.ganadas++; P.porMotivo[p.motivo] = (P.porMotivo[p.motivo] || 0) + real;
    const lotes = (p.compras || []).length || 1; c.papel = (c.papel || 0) + papel; c.real = (c.real || 0) + real; c.ops = (c.ops || 0) + 1;
    log(`[SOLPOS] sym=${c.sym} mint=${c.mint} motivo=${p.motivo} lotes=${lotes} pnl=${(p.pnlPct ?? 0).toFixed(1)}% papel=${papel.toFixed(4)}SOL real=${real.toFixed(4)}SOL acum_real=${P.real.toFixed(3)}SOL`);
    { const comp = p.compras || []; apunta(c).ops.push({ entraT: comp.length ? Math.round(c.t0 + 1000 * comp[0].t) : null, entraPct: comp.length ? +((comp[0].precio - 1) * 100).toFixed(1) : null, saleT: Date.now(), salePct: +(((p.precioCierre || 1) - 1) * 100).toFixed(1), motivo: p.motivo, lotes, real: +real.toFixed(4) }); }
    P.ultimas.unshift({ sym: c.sym, mint: c.mint, motivo: p.motivo, lotes, pnl: +(p.pnlPct ?? 0).toFixed(1), papel: +papel.toFixed(4), real: +real.toFixed(4), t: Date.now() }); if (P.ultimas.length > 300) P.ultimas.length = 300; }
  valoraPendientes(c, false);
  P.abiertas = abiertas; if (expuesto > P.maxExpuesto) P.maxExpuesto = +expuesto.toFixed(3); P.expuesto = +expuesto.toFixed(3); }

// ── PumpPortal: las migraciones ──
function abrePumpPortal() {
  const ws = new WebSocket(PP_WS); S.pp.ws = ws;
  ws.on("open", () => { S.pp.ok = true; ws.send(JSON.stringify({ method: "subscribeMigration" })); if (CURVAS.activo) ws.send(JSON.stringify({ method: "subscribeNewToken" })); log(`🔌 PumpPortal: escuchando las migraciones${CURVAS.activo ? " y los tokens nuevos (para la muestra de curvas)" : ""}${PUMPPORTAL_API_KEY ? " (con clave)" : " (sin clave)"}`); });
  ws.on("message", (raw) => { let m; try { m = JSON.parse(raw); } catch { return; } if (m && m.txType === "create") { CURVAS.nueva(m); return; }   // [18-oct] un token nuevo en pump.fun: a la muestra de curvas, no es una migración
    if (m && m.mint && (m.txType === "migrate" || m.txType === "migration" || m.signature) && apuntaLlegada(m.mint, "pumpportal")) migracion({ ...m, fuente: "pumpportal" }).catch(e => { S.errores++; log(`⚠️ migración ${corto(m.mint)}: ${e.message}`); }); });
  ws.on("close", () => { S.pp.ok = false; S.pp.reconexiones++; setTimeout(abrePumpPortal, Math.min(30000, 2000 * S.pp.reconexiones)); });
  ws.on("error", (e) => { S.errores++; log(`⚠️ PumpPortal: ${e.message}`); });
}

// una migración vista en la cadena: la piscina, el token y las reservas salen de la propia transacción
function migracionDirecta(res) { try { const meta = res?.transaction?.meta; const firma = res?.signature; const post = meta?.postTokenBalances || [];
    const porOwner = new Map(); for (const b of post) { if (!b.owner) continue; const o = porOwner.get(b.owner) || { mint: null, tok: 0, sol: 0 }; const amt = +(b.uiTokenAmount?.uiAmountString || 0);
      if (b.mint === WSOL) { if (amt > o.sol) o.sol = amt; } else if (amt > o.tok) { o.tok = amt; o.mint = b.mint; } porOwner.set(b.owner, o); }
    let mejor = null; for (const [owner, o] of porOwner) if (o.mint && o.tok > 0 && o.sol > 0 && (!mejor || o.sol > mejor.sol)) mejor = { pool: owner, ...o };
    if (!mejor) return;   // no era una migración (o no trae la piscina)
    const tx = res?.transaction?.transaction; const vaults = vaultsDe({ meta, transaction: tx }, mejor.mint, mejor.pool);
    if (!apuntaLlegada(mejor.mint, "helius")) return;
    migracion({ mint: mejor.mint, signature: firma, fuente: "helius", reservas: { pool: mejor.pool, tok: mejor.tok, sol: mejor.sol, vaults } }).catch(e => { S.errores++; log(`⚠️ migración directa ${corto(mejor.mint)}: ${e.message}`); });
  } catch (e) { S.errores++; } }
async function migracion(m) {
  const mint = m.mint;
  if (S.vistas.has(mint)) {   // [15-oct] el visto antes del arranque (otro día): se cuenta una vez y no se opera ni se graba
    if (PREVIAS.has(mint)) { PREVIAS.delete(mint); repetidos.n++; const sym = String(m.symbol || m.name || corto(mint)).replace(/\s+/g, "_").slice(0, 20);
      repetidos.ultimos.unshift({ sym, mint, t: Date.now(), fuente: m.fuente || "pumpportal" }); repetidos.ultimos.length = Math.min(repetidos.ultimos.length, 30);
      log(`[SOLVETO] sym=${sym} mint=${mint} pool=${(m.reservas && m.reservas.pool) || "-"} tipo=repetido motivo=ya_visto_antes_del_arranque fuente=${m.fuente || "pumpportal"} swaps=0`); }
    return; }
  S.vistas.add(mint); if (S.vistas.size > 20000) S.vistas = new Set([...S.vistas].slice(-10000));
  S.migs++; S.ultimaMig = Date.now();
  const c = { mint, sym: m.symbol || m.name || corto(mint), firma: m.signature || null, t0: Date.now(), pool: null, precioIni: 0, ref: "migración", puntos: [], max: { t: 0, p: 0 }, min: { t: 0, p: 0 },
    swaps: 0, vistas: new Set(), ultReservas: null, ultSwap: 0, supply: null, mayhem: false, nac: null, nacTxt: null, fin: false, hel: null, min1: { swaps: 0, compradores: new Set(), vendedores: new Set(), solIn: 0, solOut: 0 }, flujo: [] };   // [9-oct] flujo: por minuto, swaps / SOL que entra / SOL que sale, toda la cámara
  if (CARTERAS_CADA > 0) { S.cartN = (S.cartN || 0) + 1; if (S.cartN % CARTERAS_CADA === 0) c.conCartera = true; }
  S.camaras.set(mint, c); try { REAL.prepara(); } catch {}   // [18-oct] la prioridad y el blockhash calientes para la orden real de los 4 s
  // 1) la piscina y el precio inicial, de la transacción de la migración
  c.fuente = m.fuente || "pumpportal";
  // [20-oct] LA PISCINA, SIEMPRE LA CANÓNICA DE PUMPSWAP (piscina.js: la que crea pump.fun al migrar, calculada sin llamar a nadie; cuadra con las
  //   5.567 piscinas de PumpSwap grabadas). Antes se cogía «el dueño con más tokens y WSOL» de la transacción y, si la migración llegaba sin reservas,
  //   la del 1er swap: en 327 de 9.803 tokens era otra (la autoridad de una piscina de Raydium o Meteora del mismo token, compartida por muchos tokens,
  //   o una cartera: HLnp…TLcC en 42 tokens) → la cámara grababa un precio que no era el de PumpSwap y la orden real salía «sin piscina» por Jupiter.
  const canon = piscinaCanonica(mint); c.canon = canon;
  if (m.reservas && m.reservas.tok > 0 && m.reservas.sol > 0 && (!canon || m.reservas.pool === canon)) { const r = m.reservas; c.pool = r.pool; c.precioIni = r.sol / r.tok; c.reservasIni = r; c.vaults = r.vaults || null; c.ultPrecio = c.precioIni; c.puntos.push({ t: 0, p: 0 }); }
  else {
    if (m.reservas && m.reservas.pool && canon && m.reservas.pool !== canon) { S.piscinasCambiadas = (S.piscinasCambiadas || 0) + 1; log(`⚠️ ${c.sym}: la migración trae la piscina ${corto(m.reservas.pool)}, que no es la de PumpSwap (${corto(canon)}): uso la de PumpSwap`); }
    if (c.firma) { try { const r = await leeMigracion(c.firma, mint, canon); if (r) { c.pool = r.pool; c.precioIni = r.sol / r.tok; c.reservasIni = r; c.ultPrecio = c.precioIni; c.puntos.push({ t: 0, p: 0 }); } } catch (e) { log(`⚠️ ${c.sym}: no pude leer la migración (${e.message}); el precio inicial será el del 1er swap`); } } }
  if (!c.pool && canon) c.pool = canon;   // sin reservas todavía: la canónica; el precio inicial será el del 1er swap EN ELLA
  if (c.fin) return;
  // [5-oct] ¿la piscina es de PumpSwap? (PumpPortal también manda migraciones de otras plataformas, p. ej. a Raydium)
  // [8-oct] la cuenta de la piscina recién creada muchas veces aún no se ve (salía «NO es de PumpSwap: ?» en el 96 %): se reintenta, y si no se sabe queda en null («sin saber»), nunca en false
  const miraPrograma = async () => { if (!c.pool) return; try { const ai = await rpc("getAccountInfo", [c.pool, { encoding: "base64", dataSlice: { offset: 0, length: 0 }, commitment: "confirmed" }]); const o = ai?.value?.owner || null;
    if (o) { c.programa = o; c.esPumpSwap = o === "pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA"; if (c.rec) c.rec.pumpswap = c.esPumpSwap; } } catch {} };
  c.esPumpSwap = null; await miraPrograma(); if (c.esPumpSwap == null) for (const ms of [3000, 10000, 30000]) setTimeout(() => { if (c.esPumpSwap == null && !c.fin) miraPrograma(); }, ms);
  // 2) a grabar: las dos cuentas de la piscina (si no salieron de la transacción, se piden por el dueño)
  if (c.pool && !c.vaults) { try { c.vaults = await vaultsPorDueno(c.pool, mint); } catch (e) { log(`⚠️ ${c.sym}: no encuentro las cuentas de la piscina (${e.message})`); } }
  if (c.fin) return;
  if (MODO_WS || !c.vaults) { c.hel = heliusConHueco(); suscribe(c.hel, c); S.porWs = (S.porWs || 0) + 1; } else S.porSondeo = (S.porSondeo || 0) + 1;
  c.timerFin = setTimeout(() => { const va = c.ultPrecio && c.precioIni ? (c.ultPrecio / c.precioIni - 1) * 100 : 0;
    // [1-ene] los tokens de una sola cartera (creados y migrados en ≤5 s con los 5 mayores ≥80 %) no pasan a cámara larga: su precio (×1.000, ×5.000) lo pone su dueño comprándose a sí mismo, y grabarlos 24 h solo gastaba WebSocket
    const unaCartera = !!(c.nac && c.nac.seg != null && c.nac.top5 != null && c.nac.seg <= 5 && c.nac.top5 >= 80);
    if (!c.fin && CAMARA_LARGA_MIN > CAMARA_MIN && va >= LARGA_SI && !unaCartera) { c.larga = true; log(`🔭 ${c.sym} sigue a +${va.toFixed(0)} % a los ${CAMARA_MIN} min: lo sigo grabando (y el bot llevándolo) hasta las ${(CAMARA_LARGA_MIN / 60).toFixed(0)} h`); c.timerFin = setTimeout(() => { const va2 = c.ultPrecio && c.precioIni ? (c.ultPrecio / c.precioIni - 1) * 100 : 0;
      if (!c.fin && CAMARA_MUY_LARGA_MIN > CAMARA_LARGA_MIN && va2 >= MUY_LARGA_SI) { c.muyLarga = true; log(`🔭🔭 ${c.sym} sigue a +${va2.toFixed(0)} % a las ${(CAMARA_LARGA_MIN / 60).toFixed(0)} h: lo sigo hasta las ${(CAMARA_MUY_LARGA_MIN / 60).toFixed(0)} h`); c.timerFin = setTimeout(() => cierra(c, "fin de la cámara muy larga"), (CAMARA_MUY_LARGA_MIN - CAMARA_LARGA_MIN) * 60e3); return; }
      cierra(c, "fin de la cámara larga"); }, (CAMARA_LARGA_MIN - CAMARA_MIN) * 60e3); return; }
    cierra(c, "fin de la cámara"); }, CAMARA_MIN * 60e3);
  log(`🐣 MIGRACIÓN${c.esPumpSwap === false ? " (NO es de PumpSwap: " + (c.programa || "?").slice(0, 8) + ")" : c.esPumpSwap == null ? " (piscina sin confirmar aún)" : ""} ${c.sym} (${corto(mint)})${c.pool ? ` · piscina ${corto(c.pool)}${c.precioIni ? ` · precio inicial ${c.precioIni.toExponential(3)} SOL` : " (la de PumpSwap, sin reservas aún: el precio inicial será el del 1er swap)"}` : " · piscina aún no (se verá en el 1er swap)"} · grabando ${CAMARA_MIN} min`);
  // 3) supply (¿Mayhem?) y el nacimiento, en paralelo
  try { const sp = await rpc("getTokenSupply", [mint]); const n = +sp?.value?.uiAmount; if (n > 0) { c.supply = n; c.mayhem = n > 1.5e9; } } catch {}
  if (c.mayhem && !GRABA_MAYHEM) { S.mayhemFuera = (S.mayhemFuera || 0) + 1; cierra(c, "Mayhem: no se graba"); return; }
  c.timerNac = setTimeout(() => { if (!c.nac && !c.fin && !c.rec) { c.veto = "sin nacimiento"; P.sinNac++; log(`⏱️ ${c.sym}: el nacimiento no llegó en ${NAC_ESPERA_S} s · no se opera (se graba)`); } }, NAC_ESPERA_S * 1000);
  nacimiento(c).then(() => decide(c)).catch(e => { S.nacFallos++; log(`⚠️ nacimiento de ${c.sym}: ${e.message}`); });
}

// ── el nacimiento: lo que pasó en la curva de bonos ANTES de migrar (API de pump.fun) ──
const CAB = { accept: "application/json", "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Safari/537.36", origin: "https://pump.fun", referer: "https://pump.fun/" };
async function pumpApi(ruta) { const r = await fetch(`https://frontend-api-v3.pump.fun${ruta}`, { headers: CAB, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`pump.fun ${r.status}`); return r.json(); }
let avisoPump = 0;
let CURVAS = CURVASM.nulo();   // [18-oct] la muestra de curvas de pump.fun (curvas.js): cuántas de las que llegan a X % migran; se crea en el arranque
// ── el nacimiento por Helius (cuando la API de pump.fun no contesta): símbolo (getAsset), tenedores y concentración (cuentas del token),
//    y edad (la firma más antigua que menciona el mint). "compradores" = tenedores al migrar (los que compraron y aún tienen).
const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
// [26-dic] de una página de firmas, las que leería la curva: sin error y entre 3 días antes de migrar y 2 s después (lo mismo que pide curva_migra.js)
const cuentaOk = (sigs, t0) => { const hasta = Math.ceil(Math.round(t0 / 1000) + 2), desde = Math.floor(Math.round(t0 / 1000) - 3 * 86400); let k = 0; for (const g of sigs) if (g && !g.err && g.blockTime != null && g.blockTime <= hasta && g.blockTime >= desde) k++; return k; };
async function nacimientoHelius(c) {
  const n = { seg: null, compradores: 0, compras: 0, ventas: 0, exentas: 0, top1: 0, top5: 0, top10: 0, mayorTxPct: 0, mayorTxDest: 1, prim3Pct: 0, creadorPct: 0, vendidoPct: 0, snipeSol: 0, tradesLeidos: 0, fuente: "helius" };
  try { const a = await rpc("getAsset", { id: c.mint }); const sym = a?.content?.metadata?.symbol; if (sym) c.sym = String(sym).slice(0, 14);
    c.asset = { nombre: a?.content?.metadata?.name ?? null, uri: a?.content?.json_uri ?? null, links: a?.content?.links || null, descripcion: (a?.content?.metadata?.description || "").slice(0, 300), mutable: a?.mutable ?? null, autoridades: (a?.authorities || []).map(x => x.address) }; } catch {}   // [12-oct] se guarda para el rescate (así no lo vuelve a pedir)
  try { let antes = undefined, viejo = null;
    const firmas = async () => { antes = undefined; viejo = null; n.txsCurva = 0; n.txsOk = 0; for (let i = 0; i < 5; i++) { const sigs = await rpc("getSignaturesForAddress", [c.mint, { limit: 1000, before: antes, commitment: "confirmed" }]); if (!sigs || !sigs.length) break; n.txsCurva += sigs.length; n.txsOk += cuentaOk(sigs, c.t0); viejo = sigs[sigs.length - 1]; if (sigs.length < 1000) break; antes = viejo.signature; } };
    await firmas();
    // [13-oct] el que se crea y migra de golpe: Helius aún no tiene sus firmas (o sin hora) cuando se le pregunta → se espera un poco y se vuelve a pedir
    if ((!viejo || !viejo.blockTime) && NAC_REINTENTO_MS > 0) { await new Promise(r => setTimeout(r, NAC_REINTENTO_MS)); await firmas(); n.reintento = 1; S.nacReintentos = (S.nacReintentos || 0) + 1; if (viejo && viejo.blockTime) S.nacReintentosOk = (S.nacReintentosOk || 0) + 1; }
    if (n.txsCurva >= 5000) { n.txsCurvaTope = true; c.firmaVieja = viejo ? viejo.signature : null; }   // [26-dic] firmaVieja: por dónde seguir contando (estrCuenta)
    else delete n.txsOk;   // [11-oct] txsCurva = transacciones que mencionan el mint antes de migrar ≈ swaps en la curva de bonos (+ crear, metadatos); tope 5.000
    if (viejo && viejo.blockTime) { n.seg = Math.max(0, Math.round(c.t0 / 1000 - viejo.blockTime)); c.creado = viejo.blockTime * 1000; }
    if (viejo && viejo.signature) { const tx = await rpc("getTransaction", [viejo.signature, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: TX_VERSION }]);   // [28-oct] versión 1: con 0, si la 1ª transacción era de versión 1, «el creador ?»
      const k0 = tx?.transaction?.message?.accountKeys?.[0]; const firmante = typeof k0 === "string" ? k0 : k0?.pubkey; if (firmante) c.creador = firmante; } } catch {}
  // el creador repetido (en lo que lleva encendido el grabador)
  if (c.creador) { const L = S.creadores.get(c.creador) || []; L.push(c.sym); S.creadores.set(c.creador, L); n.creadorTokens = L.length;
    if (L.length >= 2) log(`🔁 CREADOR REPETIDO ${corto(c.creador)}: ${L.length} tokens (${L.slice(-6).join(", ")})`); }
  try { const supply = c.supply || 1e9; const saldos = []; let cursor = null;
    for (let pag = 0; pag < 5; pag++) { const r = await rpc("getTokenAccounts", { mint: c.mint, limit: 1000, cursor: cursor || undefined, options: { showZeroBalance: false } }, 15000);
      for (const x of r?.token_accounts || []) { const amt = Number(x.amount || 0) / 1e6; if (amt > 0 && x.owner !== c.pool) saldos.push({ owner: x.owner, amt }); }
      cursor = r?.cursor; if (!cursor || !(r?.token_accounts || []).length) break; }
    if (!S.avisoTen) { S.avisoTen = true; log(`ℹ️ tenedores por Helius (getTokenAccounts): ${c.sym} → ${saldos.length} cuentas con saldo`); }
    saldos.sort((a, b) => b.amt - a.amt); const pct = (x) => f2(100 * x / supply);
    n.compradores = saldos.length; n.top1 = pct(saldos[0]?.amt || 0); n.top5 = pct(saldos.slice(0, 5).reduce((s, v) => s + v.amt, 0)); n.top10 = pct(saldos.slice(0, 10).reduce((s, v) => s + v.amt, 0));
    if (c.creador) { const cr = saldos.find(v => v.owner === c.creador); n.creadorPct = pct(cr ? cr.amt : 0); }
    if (n.txsCurvaTope) { const m = new Map(); for (const v of saldos) m.set(v.owner, (m.get(v.owner) || 0) + v.amt); c.saldosNac = { m, entero: !cursor, supply }; }   // [26-dic] con el tope de firmas, «el creador» de arriba no es el de verdad: se corrige al leer la curva (estrCreador)
  } catch (e) { log(`⚠️ ${c.sym}: tenedores por Helius: ${e.message}`); }
  return n;
}
// base58 sin librerías (para los owners de las cuentas)
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function bs58(buf) { const d = [0]; for (const b of buf) { let c = b; for (let j = 0; j < d.length; j++) { c += d[j] << 8; d[j] = c % 58; c = (c / 58) | 0; } while (c > 0) { d.push(c % 58); c = (c / 58) | 0; } }
  let s = ""; for (const b of buf) { if (b !== 0) break; s += "1"; } for (let j = d.length - 1; j >= 0; j--) s += B58[d[j]]; return s; }
const PUMP_API = process.env.PUMP_API === "1";   // [3-oct] de serie, el nacimiento lo hace HELIUS; PUMP_API=1 añade lo de pump.fun (compras/ventas/revendido) si contesta
async function nacimiento(c) {
  if (!PUMP_API) {   // ── de serie: todo por Helius ──
    c.nac = await nacimientoHelius(c); const n = c.nac;
    c.nacTxt = [n.seg ?? "-", n.compradores, 0, n.top5, n.top1, n.mayorTxPct, 1, n.prim3Pct, n.creadorPct, n.vendidoPct, c.creador || "-", n.creadorTokens || 1, n.txsCurva != null ? n.txsCurva + (n.txsCurvaTope ? "+" : "") : "-"].join("/"); S.nacHechos++;   // [11-oct] 13º campo: transacciones en la curva de bonos
    log(`👶 NACIMIENTO ${c.sym}: ${n.seg != null ? (n.seg < 120 ? n.seg + " s" : Math.round(n.seg / 60) + " min") : "?"} hasta migrar · ${n.txsCurva != null ? n.txsCurva + (n.txsCurvaTope ? "+" : "") + " tx en la curva · " : ""}${n.compradores} tenedores al migrar · los 5 mayores ${n.top5} % · el mayor ${n.top1} % · el creador ${corto(c.creador)} tiene ${n.creadorPct} %${(n.creadorTokens || 1) > 1 ? ` · 🔁 su token nº ${n.creadorTokens}` : ""}${c.mayhem ? " · ⚠️ MAYHEM" : ""}`); return; }
  let fallo = null; const coin = await pumpApi(`/coins/${c.mint}`).catch(e => { fallo = e.message; return null; });
  if (coin) { if (coin.symbol) c.sym = String(coin.symbol).slice(0, 14); c.creador = coin.creator || null; c.creado = coin.created_timestamp ? +coin.created_timestamp : null; c.redes = { tg: !!coin.telegram, tw: !!coin.twitter, web: !!coin.website };
    if (!c.supply && coin.total_supply) c.supply = +coin.total_supply / 1e6; }
  const trades = []; if (coin) for (let off = 0; off < 4000; off += 200) { const L = await pumpApi(`/trades/all/${c.mint}?limit=200&offset=${off}&minimumSize=0`).catch(e => { fallo = e.message; return null; }); if (!Array.isArray(L) || !L.length) break; trades.push(...L); if (L.length < 200) break; }
  if (!coin || !trades.length) {   // la API de pump.fun no contesta (o no da trades): lo mismo por Helius
    if (avisoPump < 3) { avisoPump++; log(`ℹ️ la API de pump.fun no contestó para ${c.sym} (${fallo || "sin trades"}) → nacimiento por Helius (tenedores al migrar y edad del mint)`); }
    c.nac = await nacimientoHelius(c); const n = c.nac;
    c.nacTxt = [n.seg ?? "-", n.compradores, 0, n.top5, n.top1, n.mayorTxPct, 1, n.prim3Pct, n.creadorPct, n.vendidoPct, (c.creador || "-").slice(0, 10), n.creadorTokens || 1, n.txsCurva != null ? n.txsCurva + (n.txsCurvaTope ? "+" : "") : "-"].join("/"); S.nacHechos++;
    log(`👶 NACIMIENTO ${c.sym} (por Helius): ${n.seg != null ? (n.seg < 120 ? n.seg + " s" : Math.round(n.seg / 60) + " min") : "?"} hasta migrar · ${n.compradores} tenedores · los 5 mayores ${n.top5} % · el mayor ${n.top1} % · el creador ${n.creadorPct} %${c.mayhem ? " · ⚠️ MAYHEM" : ""}`); return; }
  const antes = trades.filter(t => !t.timestamp || t.timestamp * 1000 <= c.t0 + 2000).sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0) || (a.slot || 0) - (b.slot || 0));
  const supply = c.supply || 1e9; const tok = (t) => (+t.token_amount || 0) / 1e6; const sol = (t) => (+t.sol_amount || 0) / 1e9;
  const compradores = new Set(), neto = new Map(); let compras = 0, ventas = 0, comprado = 0, vendido = 0, mayor = 0, solPrim3 = 0, tokPrim3 = 0;
  antes.forEach((t, i) => { const u = t.user || "?"; const k = tok(t); if (t.is_buy) { compras++; comprado += k; compradores.add(u); neto.set(u, (neto.get(u) || 0) + k); if (k > mayor) mayor = k; if (i < 3) { solPrim3 += sol(t); tokPrim3 += k; } } else { ventas++; vendido += k; neto.set(u, (neto.get(u) || 0) - k); } });
  const tenencias = [...neto.values()].filter(v => v > 0).sort((a, b) => b - a);
  const pct = (x) => f2(100 * x / supply);
  const seg = c.creado ? Math.max(0, Math.round((c.t0 - c.creado) / 1000)) : null;
  c.nac = { seg, compradores: compradores.size, compras, ventas, exentas: 0, top1: pct(tenencias[0] || 0), top5: pct(tenencias.slice(0, 5).reduce((s, v) => s + v, 0)), top10: pct(tenencias.slice(0, 10).reduce((s, v) => s + v, 0)),
    mayorTxPct: pct(mayor), mayorTxDest: 1, prim3Pct: pct(tokPrim3), creadorPct: pct(c.creador ? (neto.get(c.creador) || 0) : 0), vendidoPct: comprado > 0 ? f2(100 * vendido / comprado) : 0, snipeSol: f2(solPrim3), tradesLeidos: antes.length };
  // mismo orden que el nac= de Pons: seg/compradores/exentas/top5/top1/mayorTx/sus carteras/3 primeros/creador/revendido/creador(10)
  c.nacTxt = [seg ?? "-", c.nac.compradores, 0, c.nac.top5, c.nac.top1, c.nac.mayorTxPct, 1, c.nac.prim3Pct, c.nac.creadorPct, c.nac.vendidoPct, (c.creador || "-").slice(0, 10), 1, antes.length].join("/");   // [11-oct] 13º campo: trades de pump.fun antes de migrar
  S.nacHechos++;
  log(`👶 NACIMIENTO ${c.sym}: ${seg != null ? (seg < 120 ? seg + " s" : Math.round(seg / 60) + " min") : "?"} hasta migrar · ${c.nac.compradores} compradores (${compras} compras, ${ventas} ventas) · los 5 mayores ${c.nac.top5} % · la mayor compra ${c.nac.mayorTxPct} % · el creador ${c.nac.creadorPct} % · revendido ${c.nac.vendidoPct} %${c.mayhem ? " · ⚠️ MAYHEM" : ""}`);
}

// [12-oct] lo que necesita el rescate de cada token (rescate.js): todo sale de la cámara; si se cerró por apagar el server, se rehace la cámara entera
function infoRescate(c, motivo) { const n = c.nac || {}; const P0 = c.puntos || []; const pA = (s) => { let v = null; for (const q of P0) { if (q.t > s) break; v = q.p; } return v == null ? null : +(+v).toFixed(2); };
  const roto = /apagado/.test(motivo || ""); const ultT = P0.length ? Math.round(P0[P0.length - 1].t) : 0;
  const plan = c.muyLarga ? CAMARA_MUY_LARGA_MIN : c.larga ? CAMARA_LARGA_MIN : CAMARA_MIN; const minV = +(process.env.RESCATE_PISCINA_MIN || 10);
  let swV = 0; if (Array.isArray(c.flujo)) for (let i = 0; i < Math.min(c.flujo.length, Math.ceil(minV)); i++) if (c.flujo[i]) swV += c.flujo[i].s;
  return { mint: c.mint, sym: c.sym, pool: c.pool || null, firma: c.firma || null, t0: c.t0, seg: n.seg ?? null, txsCurva: n.txsCurva ?? null, txsCurvaTope: !!n.txsCurvaTope, creador: c.creador || null,
    precioIni: c.precioIni || null, supply: c.supply || 1e9, dur: roto ? Math.max(plan * 60, ultT) : ultT, swaps: c.swaps || 0, swapsVentana: swV, ops: c.ops || 0, motor: !!c.rec, veto: c.veto || null, regla: c.regla ?? null,
    p60: pA(60), p300: pA(300), roto, motivo: motivo || null, pumpswap: c.esPumpSwap ?? null, asset: c.asset || null }; }
// ── el cierre de una cámara: la línea [SOLREC] ──
function cierra(c, motivo) {
  if (c.fin) return;
  if (c.rec) { const m = c.motor || MOTOR; alMotor(c, c.puntos.length); try { m.estrategiaFin(c.rec); } catch (e) { log(`⚠️ motor (fin) ${c.sym}: ${e.message}`); } cuentas(c);
    valoraPendientes(c, true);
    m.sb.state.posiciones = m.sb.state.posiciones.filter(p => p.estado === "ABIERTA"); }   // lo cerrado ya está contado
  // [23-oct] el 2º lote, el 3er lote y el cazador se cierran fuera del «if (c.rec)»: el 2º lote y el cazador también operan en los que el 1er lote no compró
  if (c.lote2 && !c.lote2.hecho) { if (c.lote2.tx == null && c.puntos.length) { c.lote2.tx = Math.max(c.lote2.te + RETRASO_S, c.puntos[c.puntos.length - 1].t); c.lote2.por = "fin"; } lote2VendeReal(c); lote2Valora(c, true); }   // [18-oct] el 2º lote · [24-oct] y su venta de verdad si aún no se pidió
  f1Cierra(c);   // [25-oct] F1 + escalera
  lote3Cierra(c);   // [18-oct, noche] el 3er lote (al momentum)
  cazaCierra(c);   // [23-oct] el cazador
  try { estrCierra(c, motivo); } catch (e) { log(`⚠️ estrategia (cierre) ${c.sym}: ${e.message}`); }   // [7-dic]
  { const d = DIARIO.get(c.mint); if (d) { d.puntos = resumenCurva(c.puntos); d.max = c.max ? { t: Math.round(c.max.t), p: +c.max.p.toFixed(1) } : null; d.fin = c.puntos.length ? +c.puntos[c.puntos.length - 1].p.toFixed(1) : null; } }
  clearTimeout(c.timerNac); c.fin = true; if (c.rec) { CERRADAS.set(c.mint, c); setTimeout(() => CERRADAS.delete(c.mint), 30 * 60e3); } clearTimeout(c.timerFin); if (c.hel) desuscribe(c.hel, c); S.camaras.delete(c.mint);
  if (motivo.startsWith("Mayhem")) { if (!SOLO_LOG) log(`🚫 ${c.sym}: Mayhem (supply ${Math.round((c.supply || 0) / 1e6)}M) · no se graba`); return; }
  if (/: no se graba$/.test(motivo)) return;   // [13-oct] ballena o bundle vetados: ni [SOLREC] ni rescate (ya salió su [SOLVETO])
  if (c.puntos.length < 2 || !c.precioIni) { log(`🗑️ ${c.sym}: sin curva (${c.swaps} swaps, ${c.puntos.length} puntos) · ${motivo}`); return; }
  S.curvas++;
  const mc = c.precioIni * (c.supply || 1e9) * (S.solUsd || 0); const pts = c.puntos.map(q => `${Math.round(q.t)}:${f2(q.p)}`).join(",");
  const m1 = c.min1; const conducta = `60:${m1.compradores.size}/${m1.vendedores.size}/${f2(m1.solIn)}/${f2(m1.solOut)}/${m1.swaps}`;
  const linea = `[SOLREC] sym=${c.sym} mint=${c.mint} pool=${c.pool || "-"} firma=${c.firma || "-"} MC=$${(mc / 1000).toFixed(1)}K supply=${Math.round((c.supply || 1e9) / 1e6)}M MIN=${f2(c.min.p)}%@${Math.round(c.min.t)}s MAX=${f2(c.max.p)}%@${Math.round(c.max.t)}s par=SOL precioIni=${c.precioIni.toExponential(4)} ref=${c.ref} swaps=${c.swaps} puntos=${c.puntos.length} mayhem=${c.mayhem ? 1 : 0} prog=${c.esPumpSwap === true ? "pumpswap" : c.programa ? c.programa.slice(0, 8) : "-"} veto=${c.veto ? c.veto.replace(" ", "_") : "-"} regla=${c.regla ?? "-"} bot=${c.ops || 0}/${(c.papel || 0).toFixed(4)}/${(c.real || 0).toFixed(4)} verdad=${(c.verdad || 0).toFixed(4)} lote2=${c.lote2 ? `${c.lote2.por || "abierto"}/${(c.lote2Verdad || 0).toFixed(4)}` : c.lote2No ? "no" : "-"} liq=${c.liquidez || 0}/${c.raros || 0} conducta=${conducta} ${c.nacTxt ? `nac=${c.nacTxt} ` : ""}${c.flujo && c.flujo.length ? `flujo=${flujoTxt(c)} ` : ""}ptx=${ptxTxt(c)} pts=${pts}`;
  log(linea);
  if (c.conCartera) log(`[SOLCART] mint=${c.mint} sym=${c.sym} ops_con_cartera=${c.nCart || 0} swaps=${c.swaps} kb=${((c.cartB || 0) / 1000).toFixed(1)} kb_por_op=${c.nCart ? ((c.cartB || 0) / 1000 / c.nCart).toFixed(2) : "-"} carteras=${new Set((c.cart || []).map(x => x[4])).size}`);
  if (c.parado) { log(`[SOLPARADO] mint=${c.mint} sym=${c.sym} t=${Math.round((Date.now() - c.t0) / 1000)} · parado a mano desde la mesa: su curva queda grabada hasta aquí y NO va al rescate`); }
  else try { RESC.encola(infoRescate(c, motivo)); } catch (e) { log(`⚠️ rescate (cola) ${c.sym}: ${e.message}`); }   // [12-oct] la curva de bonos, la piscina con cartera y los extras, en cuanto la cadena lo dé por definitivo
  if (!SOLO_LOG) log(`📼 ${c.sym}: ${c.puntos.length} puntos en ${Math.round(c.puntos[c.puntos.length - 1].t / 60)} min · máx ${f1(c.max.p)} % a los ${Math.round(c.max.t)} s · mín ${f1(c.min.p)} % · ${c.swaps} swaps · ${motivo}`);
  S.ultimas.unshift({ sym: c.sym, mint: c.mint, max: f1(c.max.p), min: f1(c.min.p), puntos: c.puntos.length, swaps: c.swaps, nac: c.nac, t: Date.now() }); S.ultimas = S.ultimas.slice(0, 50);
}

// ── el sondeo: cada POLL_S s, los saldos de las cuentas de todas las piscinas vivas (getMultipleAccounts, de 100 en 100) ──
let sondeando = false;
setInterval(async () => { if (sondeando) return; sondeando = true;
  try { const vivas = [...S.camaras.values()].filter(c => !c.fin && c.vaults && !c.hel); const cuentas = []; for (const c of vivas) cuentas.push([c, "base", c.vaults.base], [c, "quote", c.vaults.quote]);
    for (let i = 0; i < cuentas.length; i += 100) { const lote = cuentas.slice(i, i + 100);
      let r; try { r = await rpc("getMultipleAccounts", [lote.map(x => x[2]), { encoding: "jsonParsed", commitment: "processed" }], 6000); } catch (e) { S.errores++; continue; }
      (r?.value || []).forEach((acc, j) => { const [c, cual] = lote[j]; const amt = +(acc?.data?.parsed?.info?.tokenAmount?.uiAmountString ?? NaN); if (!(amt >= 0)) return; if (cual === "base") c.resBase = amt; else c.resQuote = amt; });
      for (const c of new Set(lote.map(x => x[0]))) precioDesdeReservas(c); } } finally { sondeando = false; } }, POLL_S * 1000);

// ── el latido: un punto aunque no haya swaps, y cerrar a los muertos ──
setInterval(() => { const ahora = Date.now();
  for (const c of S.camaras.values()) { if (c.fin || !c.precioIni) continue; const t = (ahora - c.t0) / 1000; const ult = c.puntos[c.puntos.length - 1];
    if (!ult || t - ult.t >= LATIDO_S) punto(c, t, c.ultPrecio || c.precioIni);
    if (MUERTO_MIN > 0 && ult && ult.p <= -95 && c.ultSwap && ahora - c.ultSwap > MUERTO_MIN * 60e3) cierra(c, `muerto (${MUERTO_MIN} min a −95 % sin swaps)`); } }, LATIDO_S * 1000);

// [12-oct] lo que se gasta en Helius (estimado): WebSocket 2 créditos por cada 0,1 MB; llamadas 1 (getAsset y getTokenAccounts 10); y el rescate (contado de verdad)
function vivoDia() { const h = Math.max(0.05, (Date.now() - S.arranque) / 3600e3); const pm = S.porMetodo || {}; let rpcC = 0; for (const [k, v] of Object.entries(pm)) rpcC += v * (k === "getAsset" || k === "getTokenAccounts" ? 10 : 1); rpcC += CURVA2.resumen().creditos + CURVAE.resumen().creditos;   // [24-oct] + la curva al migrar (el rescate cuenta con ella)
  return { dia: Math.round((S.bytes / 1e5 * 2 + rpcC) / h * 24), horas: h }; }
function creditos() { const h = Math.max(0.05, (Date.now() - S.arranque) / 3600e3); const pm = S.porMetodo || {}; let rpcC = 0; for (const [k, v] of Object.entries(pm)) rpcC += v * (k === "getAsset" || k === "getTokenAccounts" ? 10 : 1); rpcC += CURVA2.resumen().creditos + CURVAE.resumen().creditos;   // [24-oct] + la curva al migrar (el rescate cuenta con ella)
  const ws = S.bytes / 1e5 * 2; const dia = (x) => Math.round(x / h * 24); const r = RESC.resumen(); const resc = r.ultimos7 && r.ultimos7.length ? Math.round(r.ultimos7.reduce((a, x) => a + (x.creditos || 0), 0) / r.ultimos7.length) : 0;
  const wsPor = Object.fromEntries(Object.entries(S.wsPor || {}).map(([k, v]) => [k, Math.round(v / 1e6)]));
  return { horas: +h.toFixed(1), wsDia: dia(ws), rpcDia: dia(rpcC), rescateDia: resc, rescateHoy: RESC.gastoHoy(), rescateTope: r.topeDia, mesSinRescate: Math.round((dia(ws) + dia(rpcC)) * 30.4), mes: Math.round((dia(ws) + dia(rpcC) + resc) * 30.4), wsMBPor: wsPor }; }
const kM = (x) => x >= 1e6 ? (x / 1e6).toFixed(1).replace(".", ",") + " M" : Math.round(x / 1e3) + " k";
function creditosTxt() { const c = creditos(); return `💳 Helius ≈ ${kM(c.wsDia + c.rpcDia)} créditos/día el server (WebSocket ${kM(c.wsDia)} · llamadas ${kM(c.rpcDia)}; MB: ${Object.entries(c.wsMBPor).map(([k, v]) => k + " " + v).join(", ") || "—"}) + rescate ${kM(c.rescateHoy)} hoy (tope ${kM(c.rescateTope)}) → ≈ ${kM(c.mes)} al mes`; }
// [24-oct] el 2º lote en [SALUD] (y en el arranque): la regla, lo que lleva y por qué no entraron los que no entraron, y la curva al migrar
function lote2Txt() { const V = P.lote2Vetos || {}; const k = CURVA2.resumen();
  return `2º lote (${LOTE2_SOL} SOL a los ${LOTE2_T} s si entran ≥ ${LOTE2_ENTRA} con ≤ ${LOTE2_SWAPS} swaps${LOTE2_P3_MIN != null ? `, a los 3 s ≥ ${LOTE2_P3_MIN} %` : ""}${LOTE2_TOP5_MAX > 0 ? `, los 5 mayores < ${LOTE2_TOP5_MAX} %` : ""}${LOTE2_CURVA ? `, sin 🏭${VETO_BOT ? " ni bots" : ""}${LOTE2_VELA_MAX > 0 ? ` ni malas (vela ≥ ${LOTE2_VELA_MAX})` : ""} y recompran ≤ ${LOTE2_RECOMPRA_MAX}` : ""}; sale al ×${LOTE2_OBJ} o a los ${LOTE2_RELOJ} s; de verdad: ${REAL_L2 ? "lo copia la cartera" : "NO lo copia la cartera"}): abiertas ${P.lote2Abiertas || 0} · cerradas ${P.lote2N || 0} (${P.lote2Gan || 0} ganadas) · de verdad ${(P.lote2 || 0) >= 0 ? "+" : ""}${(P.lote2 || 0).toFixed(3)} SOL · el 1º con el 2º ${(P.lote2Con1 || 0) >= 0 ? "+" : ""}${(P.lote2Con1 || 0).toFixed(3)} · no entraron por: 3 s ${V.p3 || 0}, 🎭 concentrados ${V.estafa || 0}${V.sinNac ? `, sin nacimiento ${V.sinNac}` : ""}, 🏭 ${V.fab || 0}, 🤖 bots ${V.bot || 0}, 🧨 malas ${V.mala || 0}, recompras ${V.recompras || 0}, sin curva ${V.sinCurva || 0}${LOTE2_CURVA ? ` · 🧬 curvas al migrar: ${k.ok}/${k.pedidas} leídas (${k.fallos} fallos, ${k.cortadas} cortadas), ${k.msMed ?? "-"} ms (p90 ${k.msP90 ?? "-"}), ${k.creditos} créditos${k.ultErr ? " · último error: " + k.ultErr : ""}` : ""}`; }
// ── la salud, cada 10 minutos ──
setInterval(() => { const h = ((Date.now() - S.arranque) / 3600e3).toFixed(1); const subs = S.hel.reduce((s, H) => s + H.subs.size, 0);
  log(`[SALUD] ${h}h · migraciones=${S.migs} (última hace ${S.ultimaMig ? Math.round((Date.now() - S.ultimaMig) / 60e3) + " min" : "—"}) · repetidos=${repetidos.n}${S.piscinasCambiadas ? ` · piscinas que no eran la de PumpSwap=${S.piscinasCambiadas}` : ""} · grabando=${S.camaras.size} · curvas=${S.curvas} · swaps=${S.swaps} · nacimientos=${S.nacHechos}/${S.nacHechos + S.nacFallos} · 📡 migraciones: Helius primero ${MIGF.helius} · PumpPortal primero ${MIGF.pumpportal}${MIGF.adelanto.length ? ` · Helius se adelanta ${Math.round(MIGF.adelanto.slice().sort((a, b) => a - b)[Math.floor(MIGF.adelanto.length / 2)])} ms (mediana)` : ""} · 💰 REAL: ${(() => { const r = REAL.resumen(); return !r.listo ? "sin cartera" : `${r.armado ? "ARMADO" : "desarmado"} · ${r.lote2 && r.lote2.modo ? `copia el 2º lote ${r.lote2.fijo > 0 ? "con " + r.lote2.fijo + " SOL fijos" : `reinvirtiendo (cartera ${r.lote2.capital} / ${r.lote2.div} = ${r.lote2.ahora} SOL)`}${r.lote2.totales ? ` · 2º lote de verdad: ${r.lote2.totales.n} cerrados (${r.lote2.totales.gan} ganados) ${r.lote2.totales.real >= 0 ? "+" : ""}${r.lote2.totales.real.toFixed(4)} SOL (el modelo al mismo lote ${r.lote2.totales.modelo >= 0 ? "+" : ""}${r.lote2.totales.modelo.toFixed(4)})` : ""} · tope del día ${r.topes.perdidaDiaAhora} SOL` : `lote ${REAL_ESTR && !VIEJA ? REAL_LOTE_ESTR + " al migrar y " + REAL_LOTE_CURVA + " en la curva" : r.lote + (r.sombra ? " (sombra del papel " + r.lotePapel + ")" : "")}`} · saldo ${r.saldo != null ? r.saldo.toFixed(3) : "?"} SOL · dentro ${r.dentro} · cuadres ${r.totales.cuadres} · REAL ${r.totales.real >= 0 ? "+" : ""}${r.totales.real.toFixed(4)} SOL (hoy ${r.hoy.real >= 0 ? "+" : ""}${(r.hoy.real || 0).toFixed(4)}) · fallos ${r.totales.fallos}${r.latencia && r.latencia.ordenes ? ` · ⏱️ latencia (${r.latencia.ok} órdenes, ${r.latencia.fallos} fallos, ${r.latencia.colgadas} colgadas): espera ${r.latencia.esperaMed ?? "-"} ms · envío ${r.latencia.envioMed ?? "-"} ms (p90 ${r.latencia.envioP90 ?? "-"}) · confirmación ${r.latencia.confMed ?? "-"} ms (p90 ${r.latencia.confP90 ?? "-"}) · total ${r.latencia.totalMed ?? "-"} ms (p90 ${r.latencia.totalP90 ?? "-"}) · ${r.latencia.slotsMed ?? "-"} slots tarde (p90 ${r.latencia.slotsP90 ?? "-"})` : ""}`; })()} · 📊 PAPEL (desde ${new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(P.desde))}): entradas ${P.entradas} · vetadas ${P.vetadas} (🐋 ballenas ${(P.porVeto || {}).ballena || 0} · 📦 bundles ${(P.porVeto || {}).bundle || 0} · 📉 ya caían ${(P.porVeto || {}).cae || 0}; sin grabar ${((S.sinGrabar || {}).ballena || 0) + ((S.sinGrabar || {}).bundle || 0)}) · sin nacimiento ${P.sinNac} · nacimientos reintentados ${S.nacReintentos || 0} (con hora a la 2ª ${S.nacReintentosOk || 0}) · cerradas ${P.cerradas} (${P.ganadas} ganadas) · abiertas ${P.abiertas} (${(P.expuesto || 0).toFixed(2)} SOL; máx ${P.maxExpuesto} SOL) · papel ${P.papel >= 0 ? "+" : ""}${P.papel.toFixed(3)} SOL · DE VERDAD ${(P.verdad || 0) >= 0 ? "+" : ""}${(P.verdad || 0).toFixed(3)} SOL (${P.verdadN || 0} valoradas) · real estimado viejo ${P.real >= 0 ? "+" : ""}${P.real.toFixed(3)} SOL ·${LOTE2_SOL > 0 ? ` ${lote2Txt()} ·` : ""}${F1_SOL > 0 ? ` 🧬 ${f1Txt()} ·` : ""} ${LOTE3_SOL > 0 ? ` 3er lote (${LOTE3_SOL} SOL al momentum, [${LOTE3_DESDE}-${LOTE3_HASTA}] s, ≥ umbral SOL netos en ${LOTE3_VENTANA} s, ×${LOTE3_OBJ} o ${LOTE3_RELOJ} s): abiertas ${P.lote3Abiertas || 0} · ${lote3Txt()} ·` : ""}${CAZA_SOL > 0 ? ` 🎯 cazador (${CAZA_SOL} SOL en ${CAZA_COMBOS.length} mini-lotes, con el 2º lote dentro): ${cazaTxt()} ·` : ""} Mayhem fuera=${S.mayhemFuera || 0} · creadores repetidos=${[...S.creadores.values()].filter(L => L.length >= 2).length} · por sondeo ${S.porSondeo || 0} / por WebSocket ${S.porWs || 0} · Helius: ${S.llamadas || 0} llamadas (${Math.round((S.llamadas || 0) / Math.max(0.01, +h) / 60)}/min; ${Object.entries(S.porMetodo || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + " " + v).join(", ")}) · WS ${S.hel.filter(H => H.ok).length}/${S.hel.length} con ${subs} tokens, ≈${(S.bytes / 1e6).toFixed(0)} MB · PumpPortal ${S.pp.ok ? "ok" : "CAÍDO"} · SOL $${S.solUsd.toFixed(0)} · errores ${S.errores} · ${RESC.saludTxt()} · ${creditosTxt()}`); }, 10 * 60e3);

// ── un HTTP mínimo para ver que vive ──
let ESTR_HTML = null; try { ESTR_HTML = fs.readFileSync(path.join(DIR, "estrategia.html"), "utf-8"); } catch { console.log("ℹ️ no hay estrategia.html junto al server: /estrategia sale con la página sencilla"); }   // [7-dic] la página en vivo
let PANEL_HTML = null; try { PANEL_HTML = fs.readFileSync(path.join(DIR, "panel.html"), "utf-8"); } catch { console.log("ℹ️ no hay panel.html junto al server: uso el panel sencillo"); }
// [8-oct] estado(): lo usaban /estado y el panel viejo, pero NO existía → «ReferenceError: estado is not defined» tumbaba el server
//   (pasaba con cualquier visita: el navegador pide /favicon.ico, que caía en el panel viejo). Ahora existe, y ningún error de una ruta tumba el server.
function estado() { return { arranque: S.arranque, migraciones: S.migs, grabando: S.camaras.size, curvas: S.curvas, swaps: S.swaps, errores: S.errores, nacimientos: S.nacHechos, nacFallos: S.nacFallos, solUsd: S.solUsd,
  plan: PLAN ? PLAN.nombre : null, papel: { desde: P.desde, real: P.real, verdad: P.verdad || 0, papel: P.papel, cerradas: P.cerradas, ganadas: P.ganadas, abiertas: P.abiertas, expuesto: P.expuesto || 0, entradas: P.entradas, vetadas: P.vetadas } }; }
const NO_GRABAR_DESDE_S = 330;   /* antes de eso el server aún puede estar decidiendo, dentro o valorando una compra en papel de ese token */
function noGrabar(mint) { const c = S.camaras.get(mint); if (!c || c.fin) return "Ese token ya no se está grabando";
  const t = (Date.now() - c.t0) / 1000, l = c.estr && c.estr.pos; if (t < NO_GRABAR_DESDE_S) return `Todavía no: espera a que lleve ${Math.ceil(NO_GRABAR_DESDE_S / 60 * 10) / 10} min grabando (lleva ${Math.round(t)} s)`;
  if (l && !l.hecho) return "Ahora no: el server tiene una compra en papel abierta en ese token";
  c.parado = true; cierra(c, "parado a mano desde la mesa"); return `${c.sym}: grabación parada a los ${Math.round(t / 60)} min`; }
const atiende = async (req, res) => {
  if (req.url.startsWith("/favicon")) { res.statusCode = 204; res.end(); return; }
  if (req.method === "GET" && req.url.startsWith("/rescate") && await RESC.atiende(req, res)) return;
  if (req.method === "GET" && req.url.startsWith("/curvas") && await CURVAS.atiende(req, res)) return;   // [18-oct] la muestra de curvas (JSON; /curvas/todo el fichero entero)   // [12-oct] lo del rescate y el registro, para bajarlo al PC
  if (req.method === "POST") { let cuerpo = ""; for await (const ch of req) { cuerpo += ch; if (cuerpo.length > 2000) break; } const q = new URLSearchParams(cuerpo); const u = req.url.split("?")[0];
    const ok = REAL.CLAVE && q.get("clave") === REAL.CLAVE; let msg = !REAL.CLAVE ? "Falta la variable PANEL_CLAVE en Railway: ponle la clave que quieras y vuelve a probar" : "Clave incorrecta: tiene que ser la misma que la variable PANEL_CLAVE de Railway";
    if (ok && u === "/papel-a-cero") { P.anterior = { plan: P.plan, desde: P.desde, hasta: Date.now(), cerradas: P.cerradas, real: P.real, verdad: P.verdad || 0, papel: P.papel };   // [8-oct] poner a cero las cuentas en papel desde el panel (lo de antes queda en P.anterior)
      Object.assign(P, { papel: 0, real: 0, verdad: 0, verdadN: 0, verdadGan: 0, ultVer: [], cerradas: 0, ganadas: 0, entradas: 0, vetadas: 0, sinNac: 0, porVeto: {}, ultimas: [], porMotivo: {}, maxExpuesto: 0, desde: Date.now(), lote2: 0, lote2N: 0, lote2Gan: 0, lote2Con1: 0, lote2Vetos: {}, f1: 0, f1N: 0, f1Gan: 0, f1Tokens: 0, f1Vetos: {}, lote3: {}, caza: { n: 0, gan: 0, pnl: 0 }, cazaTokens: 0 }); guardaP(); log("📊 cuentas en papel a cero desde el panel"); msg = "Cuentas en papel a cero: empiezan a contar desde ahora (las posiciones abiertas siguen y contarán al cerrar)"; }
    else if (ok && u === "/armar") msg = REAL.arma(); else if (ok && u === "/desarmar") msg = REAL.desarma("a mano desde el panel"); else if (ok && u === "/vender" && q.get("mint")) msg = await REAL.vendeAMano(q.get("mint"));
    else if (ok && u === "/no-grabar" && q.get("mint")) msg = noGrabar(q.get("mint"));   /* [29-dic] parar a mano la grabación de un token (desde la mesa del PC) */
    if (req.headers["x-panel"]) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ ok, msg })); return; }
    res.setHeader("content-type", "text/html; charset=utf-8"); res.end(`<meta http-equiv="refresh" content="2;url=/"><p style="font:16px system-ui;padding:20px">${msg}</p>`); return; }
  const json = (o) => { res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store"); res.end(JSON.stringify(o)); };
  if (req.url.startsWith("/datos")) { const r = REAL.resumen(); const serie = (P.ultVer && P.ultVer.length) ? P.ultVer.filter(o => o.t >= P.desde).slice().reverse().map(o => [o.t, o.v]) : P.ultimas.filter(o => o.t >= P.desde).slice().reverse().map(o => [o.t, o.real]);   // [12-oct] la gráfica, con lo de verdad
    const med = MIGF.adelanto.length ? Math.round(MIGF.adelanto.slice().sort((a, b) => a - b)[Math.floor(MIGF.adelanto.length / 2)]) : null;
    return json({ ahora: Date.now(), hora: horaEsp(Date.now()), plan: PLAN ? { nombre: PLAN.nombre, reglas: PLAN.reglas.length, vetos: PLAN.reglas.filter(x => x.acc < 0).length } : null, lote: LOTE_SOL, solUsd: S.solUsd || 0,
      papel: { desde: P.desde, real: +P.real.toFixed(4), verdad: +(P.verdad || 0).toFixed(4), verdadN: P.verdadN || 0, papel: +P.papel.toFixed(4), cerradas: P.cerradas, ganadas: P.ganadas, abiertas: P.abiertas, expuesto: P.expuesto || 0, entradas: P.entradas, vetadas: P.vetadas, porVeto: P.porVeto || {}, sinNac: P.sinNac, porMotivo: P.porMotivo,
        lote2: +(P.lote2 || 0).toFixed(4), lote2N: P.lote2N || 0, lote2Abiertas: P.lote2Abiertas || 0, lote3: +Object.values(P.lote3 || {}).reduce((s, a) => s + a.pnl, 0).toFixed(4), lote3N: Object.values(P.lote3 || {}).reduce((s, a) => s + a.n, 0), lote3Abiertas: P.lote3Abiertas || 0,
        caza: +((P.caza || {}).pnl || 0).toFixed(4), cazaN: (P.caza || {}).n || 0, cazaTokens: P.cazaTokens || 0, cazaAbiertas: P.cazaAbiertas || 0, lote2Sol: LOTE2_SOL, lote3Sol: LOTE3_SOL, cazaSol: CAZA_SOL,
        lote2Regla: { entra: LOTE2_ENTRA, swaps: LOTE2_SWAPS, obj: LOTE2_OBJ, reloj: LOTE2_RELOJ, p3: LOTE2_P3_MIN, curva: LOTE2_CURVA, recompraMax: LOTE2_RECOMPRA_MAX, top5Max: LOTE2_TOP5_MAX, velaMax: LOTE2_VELA_MAX, vetoBot: VETO_BOT ? { comp: VETO_BOT_COMP, b0: VETO_BOT_B0 } : null, copiaReal: REAL_L2, desde: P.lote2Desde || null },
        lote2Vetos: P.lote2Vetos || {}, lote2Anterior: P.lote2Anterior || null, curva2: CURVA2.resumen(),
        f1: +(P.f1 || 0).toFixed(4), f1N: P.f1N || 0, f1Gan: P.f1Gan || 0, f1Abiertas: P.f1Abiertas || 0, f1Tokens: P.f1Tokens || 0, f1Sol: F1_SOL, f1Vetos: P.f1Vetos || {} }, serie,
      real: { listo: r.listo, armado: r.armado, motivo: r.motivo, simulado: r.simulado, saldo: r.saldo, totales: r.totales, hoy: r.hoy, topes: r.topes, lote2: r.lote2, pendientes: r.pendientes, huerfanos: Object.entries(r.huerfanos || {}).map(([m, h]) => ({ mint: m, sym: h.sym })) },
      salud: { arranque: S.arranque || null, sinGrabar: S.sinGrabar || {}, migraciones: S.migs, grabando: S.camaras.size, curvas: S.curvas, nacimientos: S.nacHechos, nacFallos: S.nacFallos, errores: S.errores, heliusPrimero: MIGF.helius, pumpportalPrimero: MIGF.pumpportal, adelantoMs: med, rescate: RESC.resumen(), creditos: creditos() } }); }
  if (req.url.startsWith("/tokens")) { const out = []; for (const d of DIARIO.values()) { if (d.ballena) continue; const c = S.camaras.get(d.mint);   // [23-oct] sin las ballenas de siempre (Tony)
      const pts = c ? c.puntos : (d.puntos || []).map(([t, p]) => ({ t, p })); const ult = pts.length ? pts[pts.length - 1] : null;
      const abiertas = c && c.motor ? c.motor.sb.state.posiciones.filter(q => q.estado === "ABIERTA" && (q.token === d.mint || q.poolId === d.mint)) : [];
      let abierta = null; if (abiertas.length && ult) { const comp = abiertas.flatMap(q => q.compras || []); const media = comp.length ? comp.reduce((a, q) => a + q.precio, 0) / comp.length : 1; abierta = { lotes: comp.length, entraT: comp.length ? Math.round(d.t0 + 1000 * Math.min(...comp.map(q => q.t))) : null, va: +(((1 + ult.p / 100) / media - 1) * 100).toFixed(1) }; }
      const sale = d.ops.length ? d.ops[d.ops.length - 1].saleT : null; let despues = null; if (sale) for (const q of pts) if (d.t0 + q.t * 1000 > sale && (!despues || q.p > despues.p)) despues = { t: Math.round(q.t), p: +(+q.p).toFixed(1) };
      const mx = c ? c.max : d.max; out.push({ mint: d.mint, sym: d.sym, t0: d.t0, ten: d.ten, seg: d.seg, top5: d.top5, regla: d.regla, nota: d.nota, veto: d.veto, ops: d.ops, l1: d.l1 || null, l2: d.l2 || null, f1: d.f1 || null, l3: d.l3 || null, caza: d.caza || null, abierta, grabando: !!c, max: mx ? { t: Math.round(mx.t), p: +(+mx.p).toFixed(1) } : null, fin: ult ? +(+ult.p).toFixed(1) : d.fin, despues }); }
    out.sort((a, b) => b.t0 - a.t0); return json(out.slice(0, 500)); }
  if (req.url.startsWith("/curva")) { const m = new URL(req.url, "http://x").searchParams.get("mint"); const d = DIARIO.get(m); const c = S.camaras.get(m); if (!d) return json({ error: "no está en el diario" });
    return json({ t0: d.t0, puntos: c ? resumenCurva(c.puntos) : d.puntos || [], ops: d.ops }); }
  if (req.url.startsWith("/mapa")) { const GR = [["≤5", 3], ["6-25", 15], ["26-100", 60], ["101-150", 125], ["151-300", 225], ["301-500", 400], [">500", 750]]; const tH = {}; for (let k = 0; k < 48 && Object.keys(tH).length < 24; k++) { const t = Date.now() + k * 3.6e6, h = horaEsp(t); if (!(h in tH)) tH[h] = t; }   // [24-oct] con el cambio de hora (25-oct) en las 24 h siguientes faltaba una hora → horaEsp(undefined) → 500 y el panel «sin conexión»: ahora cada hora de 0 a 23 con su primer momento en las 48 h siguientes
    return json({ hora: horaEsp(Date.now()), grupos: GR.map(([n, ten]) => ({ n, horas: [...Array(24).keys()].map(h => { if (tH[h] == null) return 1; const rg = reglaDe({ nac: { compradores: ten, seg: 300, top5: 20 }, t0: tH[h] }); return rg ? (rg.r.acc < 0 ? 0 : 1) : 1; }) })) }); }
  if (req.url.startsWith("/real")) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(REAL.resumen())); return; }
  // [7-dic] la página en vivo (estrategia.html): la lista cada segundo y la curva del token elegido, solo los puntos nuevos. Todo sale de la memoria: ni Helius ni disco.
  if (req.url.startsWith("/estrategia/vivo")) { const ahora = Date.now(), E = P.estr, toks = [];
    for (const c of S.camaras.values()) { if (c.fin || !c.precioIni) continue; const e = c.estr || null, P0 = c.puntos, n = P0.length, ult = n ? P0[n - 1] : null, l = e && e.pos;
      const paso = Math.max(1, Math.ceil(n / 90)), sp = []; for (let i = (n - 1) % paso; i < n; i += paso) sp.push([Math.round(P0[i].t), +P0[i].p.toFixed(1)]);
      let va = null; if (l && !l.hecho && ult && ult.t > l.te + RETRASO_S + 1) { try { va = +lote2Opera(P0, c.precioIni, l.te, ult.t - RETRASO_S, l.x).pnl.toFixed(4); } catch {} }
      toks.push({ mint: c.mint, sym: c.sym, t0: c.t0, p: ult ? +ult.p.toFixed(2) : 0, estado: e ? e.estado : "grabando", no: e && e.no || null, veto: c.veto || null, creador: !!(e && e.creador), crePct: c.nac && c.nac.creadorPct != null ? c.nac.creadorPct : null,
        historia: !!(e && e.hist && e.hist.caliente), con: e && e.hist && e.hist.con || null, puesto: e && e.puesto != null ? Math.round(e.puesto * 100) : null, va,
        pos: l ? { te: +l.te.toFixed(1), tx: l.tx != null ? +l.tx.toFixed(1) : null, hecho: !!l.hecho, nivel: l.nivel, pnl: l.pnl ?? null } : null, sp, ...(c.conCartera ? { cart: c.nCart || 0 } : {}), img: (c.asset && c.asset.links && typeof c.asset.links.image === "string" && c.asset.links.image.startsWith("https://") && c.asset.links.image.length < 400 ? c.asset.links.image : null), nom: c.asset && c.asset.nombre ? String(c.asset.nombre).slice(0, 40) : null }); }   /* [29-dic] la imagen y el nombre largo que el server ya tiene del token, para la lista de la mesa (no gasta) */
    const td = E.tDec.slice().sort((a, b) => a - b), h = Math.max(0.05, (ahora - (E.desde || ahora)) / 3600e3);
    return json({ ahora, sol: ESTR_SOL, dentro: ESTR_DENTRO_S, horas: +h.toFixed(2), encendida: !!ESTR, niveles: E.niveles, vistos: E.vistos, leidas: E.leidas, pasan: E.pasan, abiertas: E.abiertas, tDecMed: td.length ? td[Math.floor(td.length / 2)] : null,
      creditos: E.creditos, creditosDia: Math.round(E.creditos / h * 24), leeTodas: estrTodas(), cart: cartResumen(), tokens: toks, ultimas: E.ultimas.slice(0, 250), real: estrRealVivo(), ref: estrRef(), r1: VIVO ? { ...estrR1(), unaMin: UNA_MIN, real: QUIETA_FUERA, loteX: VIVO_LOTE_X } : null, vivo: VIVO ? { ...estrVivo(), min: VIVO_MIN, cart: VIVO_CART, vc: VIVO_VC, top1: VIVO_TOP1, seg: VIVO_SEG, loteMin: Math.max(VIVO_MIN, VIVO_LOTE_MIN), loteX: VIVO_LOTE_X, gm: GM ? (P.estr.gm || null) : null, gmX: GM_X } : null, kol: E.kol || null, ctas: E.ctas || null, sal: E.sal || null, fam: E.fam || null, limpia: E.limpia || null, abc: N3 ? { ...estrN3(), ultimas: estrN3().ultimas.slice(0, 40), lotes: N3_LOTES, sale: N3_SALE, puesto: N3_PUESTO, puestoC: N3_C_PUESTO, trail: N3_TRAIL, trailDesde: N3_TRAIL_DESDE, dentro: E.dentro || null } : null, resc: { r15: RESC_15, r11: RESC_11, c60: C60_PCT, cal: CAL_B60, clon: CLON_MODAL, l2: L2_SUBE }, emp: E.emp ? { ...E.emp, vcMax: EMP_VC, cartMin: EMP_CART, seg: EMP_S } : null, nuevas: { normas: ESTR_NUEVAS ? [...ESTR_NUEVAS_SET].join("+") : null, cfg: ESTR_CFG, cfgs: (E.cfgs || []).slice(0, 4), simrep: ESTR_SIMREP, desde: E.normasDesde || null, antes: E.antesNormas || null, A: E.porNorma.A || 0, B: E.porNorma.B || 0, C: E.porNorma.C || 0, simNuevo: E.simNuevo || 0 }, antes: ANTES ? (() => { const r = ANTES.resumen(); return { ...r, ultimas: undefined, otras: (r.otras || []).map(o => ({ ...o, ultimas: undefined })) }; })() : null }); }
  if (req.url.startsWith("/estrategia/premig/vivo")) { let v = []; try { v = ANTES && ANTES.vivo ? ANTES.vivo() : []; } catch (e) {} return json({ ahora: Date.now(), curvas: v }); }   /* [29-dic] las curvas que han cruzado el punto de compra en la última hora: si entra o no y por qué, a cuánto va ahora y lo que hay abierto (sale de la memoria: no gasta) */
  if (req.url.startsWith("/estrategia/premig/curva")) { let v = null; try { v = ANTES && ANTES.curvaVivo ? ANTES.curvaVivo(new URL(req.url, "http://x").searchParams.get("pda")) : null; } catch (e) {} return json(v || { nada: true }); }
  if (req.url.startsWith("/estrategia/premig")) { let u = []; try { u = ANTES ? (ANTES.resumen().ultimas || []) : []; } catch (e) {} return json({ ahora: Date.now(), ultimas: u }); }   // [16-dic] las últimas compras de la curva, con su trazo, para la pestaña Premigración (se pide cada 30 s, no cada segundo)
  if (req.url.startsWith("/estrategia/curva")) { const q = new URL(req.url, "http://x").searchParams, m = q.get("mint"), desde = +(q.get("desde") ?? -1), c = S.camaras.get(m), masDatos = q.get("x") === "1";   /* [29-dic] con x=1 cada punto lleva además máximo, mínimo, n.º de swaps y SOL neto de su segundo (para las velas de la mesa del PC); sin x=1, igual que siempre */
    if (c && !c.fin) { const l = c.estr && c.estr.pos, out = []; for (const p of c.puntos) { const t = Math.round(p.t); if (t >= desde) out.push(masDatos ? [t, +p.p.toFixed(2), +(p.h ?? p.p).toFixed(2), +(p.l ?? p.p).toFixed(2), p.n || 0, +(p.s || 0).toFixed(2)] : [t, +p.p.toFixed(2)]); }
      const dOp = +(q.get("o") ?? -1), ops = masDatos && dOp >= 0 ? (c.opsV || []).filter(x => x[0] > dOp) : undefined;
      const dW = +(q.get("w") ?? -1), cart = masDatos && dW >= 0 && c.conCartera ? (c.cart || []).filter(x => x[0] > dW) : undefined;
      return json({ t0: c.t0, cerrada: false, puntos: out, pos: l ? { te: +l.te.toFixed(1), tx: l.tx != null ? +l.tx.toFixed(1) : null } : null, ...(ops ? { ops, nOps: c.nOps || 0 } : {}), ...(cart ? { cart, nCart: c.nCart || 0 } : {}) }); }
    const d = DIARIO.get(m), o = P.estr.ultimas.find(x => x.mint === m && x.entra != null);
    return json({ t0: d ? d.t0 : null, cerrada: true, puntos: d && d.puntos ? d.puntos : [], pos: o ? { te: o.entra, tx: o.entra + o.dentro } : null }); }
  if (req.url.startsWith("/estrategia.json")) return json({ ahora: Date.now(), nivel: ESTR_NIVEL, sol: ESTR_SOL, dentro: ESTR_DENTRO_S, leeTodas: estrTodas(), todasHasta: (P.estr.todasDesde || 0) + ESTR_TODAS_H * 3600e3, estr: { ...P.estr, tDec: undefined }, curvas: CURVAE.resumen(), tabla: ESTR ? ESTR.resumen() : null, antes: ANTES ? ANTES.resumen() : null, viejaEncendida: VIEJA });
  if (req.url.startsWith("/estrategia") && ESTR_HTML && !req.url.startsWith("/estrategia/sencilla")) { res.setHeader("content-type", "text/html; charset=utf-8"); res.setHeader("cache-control", "no-store"); res.end(ESTR_HTML); return; }
  if (req.url.startsWith("/estrategia")) { const E = P.estr; const sg = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(3); const hh = Math.max(0.05, (Date.now() - (E.desde || Date.now())) / 3600e3);
    const filas = E.ultimas.slice(0, 150).map(o => `<tr><td>${new Date(o.t).toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td><td><a href="https://gmgn.ai/sol/token/${o.mint}" target="_blank">${String(o.sym).replace(/[<>&]/g, "")}</a></td><td>${o.nivel || "–"}</td><td>${o.creador ? "C" : "·"}${o.historia ? "H" : "·"}${o.puesto != null && o.puesto >= 80 ? "W" : "·"} ${o.puesto ?? "–"}</td><td>${o.pnl != null ? `<b class="${o.pnl >= 0 ? "v" : "r"}">${sg(o.pnl)}</b>` : `<small>${String(o.no || "").replace(/_/g, " ")}</small>`}</td><td>${o.tDec ?? "–"}</td></tr>`).join("");
    const caja = (k, n) => { const a = E.niveles[k]; return `<div><small>${n}</small><b class="${a.pnl >= 0 ? "v" : "r"}">${sg(a.pnl)} SOL</b><small>${a.n} compras · ${a.n ? Math.round(100 * a.gan / a.n) : 0} % ganadas · ${a.n ? (100 * a.pnl / (a.n * ESTR_SOL)).toFixed(1) : "0"} % por compra</small></div>`; };
    res.setHeader("content-type", "text/html; charset=utf-8"); res.setHeader("cache-control", "no-store");
    res.end(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="30"><title>Estrategia · papel</title>
<style>body{font:15px -apple-system,system-ui,sans-serif;margin:0;padding:12px;background:#f7f6f2;color:#1d1d1b}@media (prefers-color-scheme:dark){body{background:#161615;color:#ecebe6}.c{background:#1f1f1d!important;border-color:#34332f!important}td,th{border-color:#34332f!important}}
.c{background:#fff;border:1px solid #e6e3da;border-radius:14px;padding:12px;margin:10px 0}.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.k b{display:block;font-size:20px}.k small{display:block}.v{color:#1f7a4b}.r{color:#b3322e}
table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:5px 4px;border-bottom:1px solid #e6e3da;text-align:left}small{color:#888}a{color:inherit}</style></head><body>
<h2 style="margin:4px 0">Estrategia fino · medio · ancho</h2><small>EN PAPEL: no manda órdenes. ${ESTR_SOL} SOL por compra, vende a los ${ESTR_DENTRO_S} s. Lleva ${hh.toFixed(1)} h. ${ESTR ? "" : "<b>APAGADA</b>"}</small>
<div class="c k">${caja("fino", "Fino")}${caja("medio", "Medio")}${caja("ancho", "Ancho")}</div>
<div class="c"><small>Tokens vistos ${E.vistos} · curvas leídas ${E.leidas} · pasan las normas ${E.pasan} · con creador ${E.senales.creador}, historia ${E.senales.historia}, buena cartera ${E.senales.cartera} · abiertas ahora ${E.abiertas}<br>Lee ${estrTodas() ? "todas las curvas" : "solo las de señal"} · Helius: ${E.creditos} créditos en curvas (≈ ${kM(E.creditos / hh * 24)} al día) · decide a los ${E.tDec.length ? E.tDec.slice().sort((a, b) => a - b)[Math.floor(E.tDec.length / 2)] : "–"} s de migrar (mediana)</small></div>
<div class="c"><b>Los últimos</b> <small>(C creador · H historia · W buena cartera, y su puesto de 100)</small><div style="overflow-x:auto"><table><tr><th>hora</th><th>token</th><th>nivel</th><th>señales</th><th>resultado (SOL)</th><th>decide (s)</th></tr>${filas || "<tr><td colspan=6>aún ninguno</td></tr>"}</table></div></div>
<div class="c"><small><a href="/estrategia.json">/estrategia.json</a> · <a href="/">panel</a></small></div></body></html>`); return; }
  if (req.url.startsWith("/estado")) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(estado())); return; }
  if (req.url.startsWith("/ultimas")) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(P.ultimas.slice(0, 100))); return; }
  if ((req.url === "/" || req.url.startsWith("/?")) && PANEL_HTML) { res.setHeader("content-type", "text/html; charset=utf-8"); res.setHeader("cache-control", "no-store"); res.end(VIEJA ? PANEL_HTML : PANEL_HTML.replace(/<body[^>]*>/i, (m) => m + `<div style="font:15px system-ui;padding:10px 14px;margin:8px;border:1px solid #c9c4b4;border-radius:12px">Estrategia nueva «fino · medio · ancho», en papel: <a href="/estrategia"><b>ver cómo va</b></a>. La de antes está apagada: lo de abajo ya no se mueve.</div>`)); return; }
  // el panel viejo (se refresca solo cada 15 s): en "/viejo", o en "/" si falta panel.html
  const e = estado(), u = S.solUsd || 0, d = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(3) + " SOL" + (u ? ` <small>(${x >= 0 ? "+" : "−"}$${Math.abs(x * u).toFixed(0)})</small>` : "");
  const filas = P.ultimas.slice(0, 40).map(o => `<tr><td>${new Date(o.t).toLocaleTimeString("es-ES", { timeZone: "Europe/Madrid" })}</td><td><a href="https://dexscreener.com/solana/${o.mint}" target="_blank">${o.sym}</a></td><td>${o.motivo}</td><td>${o.lotes}</td><td>${o.pnl}%</td><td class="${o.real >= 0 ? "v" : "r"}">${o.real >= 0 ? "+" : ""}${o.real.toFixed(4)}</td></tr>`).join("");
  res.setHeader("content-type", "text/html; charset=utf-8");
  res.end(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="15"><title>🟣 Solana · papel</title>
<style>body{font:15px -apple-system,system-ui,sans-serif;margin:0;padding:12px;background:#f7f6f2;color:#1d1d1b}@media (prefers-color-scheme:dark){body{background:#161615;color:#ecebe6}.c{background:#1f1f1d!important;border-color:#34332f!important}}
.c{background:#fff;border:1px solid #e6e3da;border-radius:14px;padding:12px;margin:10px 0}.k{display:grid;grid-template-columns:1fr 1fr;gap:8px}.k div{padding:6px 0}.k b{display:block;font-size:20px}.v{color:#1f7a4b}.r{color:#b3322e}
table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:4px;border-bottom:1px solid #e6e3da;text-align:right}td:nth-child(2),td:nth-child(3),th:nth-child(2),th:nth-child(3){text-align:left}small{color:#888}</style></head><body>
<h2 style="margin:4px 0">🟣 Solana · papel ${REAL.resumen().listo ? "y REAL" : ""}</h2><div><small>motor de Pons · ${JSON.stringify(ESTRATEGIA) === JSON.stringify(ESTRELLA2) ? "⭐⭐" : "estrategia propia"} · veto de ballenas ${VETO_BALLENA ? "sí" : "no"} · lote ${LOTE_SOL} SOL · lleva ${e.horas} h · no opera: son cuentas</small></div>
<div class="c k"><div>DE VERDAD<b class="${(P.verdad || 0) >= 0 ? "v" : "r"}">${d(P.verdad || 0)}</b></div><div>real estimado (viejo)<b>${d(P.real)}</b></div><div>papel<b>${d(P.papel)}</b></div>
<div>operaciones<b>${P.cerradas}</b><small>${P.ganadas} ganadas (${P.cerradas ? Math.round(100 * P.ganadas / P.cerradas) : 0} %)</small></div><div>abiertas ahora<b>${P.abiertas}</b><small>${(P.expuesto || 0).toFixed(2)} SOL · máx ${P.maxExpuesto} SOL</small></div>
<div>tokens al motor<b>${P.entradas}</b></div><div>vetados<b>${P.vetadas}</b><small>🐋 ${(P.porVeto || {}).ballena || 0} ballenas · 📦 ${(P.porVeto || {}).bundle || 0} bundles (${((S.sinGrabar || {}).ballena || 0) + ((S.sinGrabar || {}).bundle || 0)} sin grabar) · 📉 ${(P.porVeto || {}).cae || 0} ya caían · 📈 ${(P.porVeto || {}).nosube || 0} no subían · ${P.sinNac} sin nacimiento</small></div></div>
${(() => { const r = REAL.resumen(); if (!r.listo) return `<div class="c"><b>💰 Real</b><br><small>sin cartera: el server solo hace papel. Para operar de verdad, pon SOLANA_PRIVATE_KEY y PANEL_CLAVE en Railway.</small></div>`;
  const cu = r.cuadres.slice(0, 15).map(c => `<tr><td>${new Date(c.t).toLocaleTimeString("es-ES", { timeZone: "Europe/Madrid" })}</td><td>${c.sym}</td><td>${c.compras}</td><td class="${c.real >= 0 ? "v" : "r"}">${c.real >= 0 ? "+" : ""}${c.real.toFixed(4)}</td><td>${c.papel >= 0 ? "+" : ""}${c.papel.toFixed(4)}</td><td>${c.estimado >= 0 ? "+" : ""}${c.estimado.toFixed(4)}</td></tr>`).join("");
  const hu = Object.entries(r.huerfanos).map(([m, h]) => `<form method="post" action="/vender" style="margin:4px 0"><input type="hidden" name="mint" value="${m}"><input name="clave" type="password" placeholder="clave" style="width:90px"> <button>vender ${h.sym}</button> <small>${h.motivo}</small></form>`).join("");
  return `<div class="c" style="border:2px solid ${r.armado ? "#1f7a4b" : "#b3322e"}"><b>💰 Real ${r.simulado ? "(SIMULADO)" : ""}: ${r.armado ? "🟢 ARMADO" : "🔴 desarmado"}</b>${r.motivo ? ` <small>(${r.motivo})</small>` : ""}<br><small>cartera ${String(r.cartera).slice(0, 4)}…${String(r.cartera).slice(-4)} · saldo ${r.saldo != null ? r.saldo.toFixed(4) : "?"} SOL · lote ${r.lote} SOL${r.sombra ? ` (sombra: el papel va con ${r.lotePapel})` : ""} · dentro ${r.dentro} · en cola ${r.cola}${r.latencia && r.latencia.ordenes ? ` · ⏱️ ${r.latencia.ok} órdenes: envío ${r.latencia.envioMed ?? "-"} ms, confirmación ${r.latencia.confMed ?? "-"} ms, total ${r.latencia.totalMed ?? "-"} ms (p90 ${r.latencia.totalP90 ?? "-"}), ${r.latencia.slotsMed ?? "-"} slots · fallos ${r.latencia.fallos} · colgadas ${r.latencia.colgadas}` : ""}</small>
  <div class="k"><div>REAL de verdad<b class="${r.totales.real >= 0 ? "v" : "r"}">${d(r.totales.real)}</b><small>hoy ${r.hoy.real >= 0 ? "+" : ""}${(r.hoy.real || 0).toFixed(4)} SOL</small></div><div>cuadres<b>${r.totales.cuadres}</b><small>papel ${r.totales.papel >= 0 ? "+" : ""}${r.totales.papel.toFixed(3)} · estimado ${r.totales.estimado >= 0 ? "+" : ""}${r.totales.estimado.toFixed(3)}</small></div></div>
  <form method="post" action="/armar" style="display:inline"><input name="clave" type="password" placeholder="clave" style="width:110px"> <button>🟢 armar</button></form> <form method="post" action="/desarmar" style="display:inline"><input name="clave" type="password" placeholder="clave" style="width:110px"> <button>🔴 desarmar</button></form>
  ${r.pendientes.length ? `<p><b>⏳ ventas pendientes:</b> ${r.pendientes.map(p => `${p.sym} (${p.error})`).join(" · ")}</p>` : ""}${hu ? `<p><b>👻 huérfanos</b> (tokens en la cartera sin operación)</p>${hu}` : ""}
  <div style="overflow-x:auto"><table><tr><th>hora</th><th>token</th><th>compras</th><th>REAL</th><th>papel</th><th>estimado</th></tr>${cu || "<tr><td colspan=6>aún ningún cuadre</td></tr>"}</table></div>
  <p><small>rutas: ${Object.entries(r.rutas).map(([k, v]) => `${k} ${v.ordenes} órdenes${v.msMedio != null ? " (" + v.msMedio + " ms de media)" : ""}${v.fallos ? " · " + v.fallos + " fallos" : ""}`).join(" · ") || "aún ninguna orden"} · envío ${r.envio.RUTAS.join(" → ")} por ${r.envio.SENDER === "no" ? "RPC" : "Sender " + r.envio.SENDER}</small></p>
  <small>topes: ${r.topes.MAX_ABIERTAS} tokens · ${r.topes.MAX_EXPUESTO} SOL dentro · pérdida máx del día ${r.topes.PERDIDA_DIA} SOL · reserva ${r.topes.RESERVA} SOL · prioridad ${r.topes.PRIO_ENTRADA}/${r.topes.PRIO_SALIDA} SOL</small></div>`; })()}
<div class="c"><b>Las últimas</b> <small>(papel: real estimado, SOL)</small><div style="overflow-x:auto"><table><tr><th>hora</th><th>token</th><th>salida</th><th>lotes</th><th>%</th><th>real</th></tr>${filas || "<tr><td colspan=6>aún ninguna</td></tr>"}</table></div></div>
<div class="c"><small>grabador: ${S.migs} migraciones · grabando ${S.camaras.size} · ${S.curvas} curvas · nacimientos ${S.nacHechos}/${S.nacHechos + S.nacFallos} · SOL $${u.toFixed(0)} · errores ${S.errores} · <a href="/estado">/estado</a> · <a href="/ultimas">/ultimas</a></small></div></body></html>`);
};
http.createServer((req, res) => { atiende(req, res).catch((e) => { S.errores++; log(`⚠️ error en el panel (${req.url}): ${e && e.message} · el server sigue`); try { if (!res.headersSent) res.statusCode = 500; res.end("error"); } catch {} }); })
  .listen(PORT, () => log(`🌐 panel en :${PORT} (/ , /viejo , /datos , /tokens , /estado , /rescate)`));
// [8-oct] y por si acaso: un error suelto en una promesa se apunta, no tumba el server (perdería las cámaras y las posiciones en papel en curso)
process.on("unhandledRejection", (e) => { S.errores++; log(`⚠️ error sin atrapar: ${e && (e.stack || e.message || e)}`.slice(0, 400)); });

// ── arranque ──
log(`🟣 SOLANA EN PAPEL · ${PLAN ? "PLAN «" + PLAN.nombre + "»: " + PLAN.reglas.length + " reglas (" + PLAN.reglas.filter(r => r.acc < 0).length + " de no entrar) · si ninguna encaja" : "sin plan"}, motor de Pons con ${JSON.stringify(ESTRATEGIA) === JSON.stringify(ESTRELLA2) ? "⭐⭐" : "ESTRATEGIA " + JSON.stringify(ESTRATEGIA)} · veto de ballenas ${VETO_BALLENA ? `sí (la de siempre, sin segundos, salto ×${VETO_SALTO} a los 3 s, una cartera con todo o ≤5 tenedores${VETO_BUNDLE ? "; y los bundles" : "; los bundles NO"}; ${GRABA_VETADAS ? "se graban igual" : `no se graban, salvo 1 de cada ${GRABA_MUESTRA}`})` : "NO"} · no compra si a los 3 s ya cae ${NO_COMPRA_SI_CAE != null ? `un ${NO_COMPRA_SI_CAE} % o más (de verdad, desde el precio de migrar; se graba igual)` : "NO (compra siempre)"} · ${NO_COMPRA_SI_NO_SUBE != null ? `no compra si a los 3 s no ha subido al menos un ${NO_COMPRA_SI_NO_SUBE} % (se graba igual)` : "compra aunque no suba a los 3 s"} · lote ${LOTE_SOL} SOL · 2º lote ${LOTE2_SOL > 0 ? `${LOTE2_SOL} SOL a los ${LOTE2_T} s si entran ≥ ${LOTE2_ENTRA} SOL con ≤ ${LOTE2_SWAPS} swaps, sale al ×${LOTE2_OBJ} o a los ${LOTE2_RELOJ} s (papel)${LOTES_SIN_CORTE ? "; también en los que no compra el 1er lote por el precio a los 3 s" : ""}` : "apagado"} · 3er lote ${LOTE3_SOL > 0 ? `${LOTE3_SOL} SOL al momentum: en [${LOTE3_DESDE}-${LOTE3_HASTA}] s cuando entran ≥ ${LOTE3_UMBRALES.join("/")} SOL netos en ${LOTE3_VENTANA} s (un lote por umbral), sale al ×${LOTE3_OBJ} o a los ${LOTE3_RELOJ} s (papel)` : "apagado"} · 🎯 cazador ${CAZA_SOL > 0 ? `${CAZA_SOL} SOL en ${CAZA_COMBOS.length} mini-lotes de ${+(CAZA_SOL / CAZA_COMBOS.length).toFixed(4)}, solo con el 2º lote ya dentro: ×${CAZA_COMBOS[0].X} y SOL netos entrando (${[...new Set(CAZA_COMBOS.map(k => k.F + " en " + k.W + " s"))].join(" / ")}), sale con −${Math.round(CAZA_COMBOS[0].trail * 100)} % desde el máximo, ventas de ${CAZA_COMBOS[0].G} SOL en 30 s o a los ${[...new Set(CAZA_COMBOS.map(k => k.H / 60))].join("/")} min (papel)` : "apagado"} · espera del nacimiento ${NAC_ESPERA_S} s · cuentas DE VERDAD: precio con ${RESERVA_OCULTA} SOL apartados, comisión de PumpSwap por tramo, orden ${RETRASO_S} s tarde, ${TX_SOL} SOL por transacción · cuentas en ${ESTADO_FILE}${P.cerradas ? ` (sigue: ${P.cerradas} cerradas, real ${P.real.toFixed(3)} SOL)` : ""}`);
log(`🟣 GRABADOR DE SOLANA · solo graba (no opera) · cámara ${CAMARA_MIN} min · latido ${LATIDO_S} s · muerto a los ${MUERTO_MIN} min · hasta ${WS_MAX} conexiones de Helius con ${MAX_SUBS_WS} suscripciones cada una · nacimiento por ${PUMP_API ? "pump.fun (y Helius si falla)" : "HELIUS (tenedores al migrar, concentración y edad)"} · precio ${MODO_WS ? "por WebSocket, swap a swap" : `leyendo la piscina cada ${POLL_S} s (getMultipleAccounts)`}`);
log(RESC.arranqueTxt());
await REAL.init({ log, papelDe, papel2De, lote2: VIEJA && REAL_L2 && LOTE2_SOL > 0 });
log(`🎯 ESTRATEGIA «fino · medio · ancho»: ${estrTxt()}`);   // [7-dic]
if (!VIEJA) log(REAL_ESTR ? `💰 la cartera de verdad sigue a la estrategia nueva (${ESTR_CFG}), nivel «${REAL_ESTR}» (REAL_ESTR), con ${REAL_LOTE_ESTR} SOL por compra · y en la curva, nivel «${ANTES && ANTES.realNivel ? ANTES.realNivel : "no"}» con ${REAL_LOTE_CURVA} SOL (rutas ${REAL_RUTA_CURVA.join(",")}) · compra cuando el papel abre y vende todo cuando cierra · con sus seguros · solo si se ARMA desde el panel` : "💰 la cartera de verdad NO sigue a la estrategia nueva (REAL_ESTR=no)");
log(VIEJA ? "⚠️ ESTRATEGIA_VIEJA=1: el motor de antes, el 2º lote, F1, el 3er lote y el cazador están ENCENDIDOS" : "🧹 la estrategia de antes (motor del 1er lote, 2º lote, F1, 3er lote y cazador) está APAGADA: ni papel ni órdenes");
if (VIEJA && LOTE2_SOL > 0) log(`🥈 ${lote2Txt()}`);   // [24-oct]
if (VIEJA && F1_SOL > 0) log(`🧬 ${f1Txt()}`);   // [25-oct]
if (REAL_COPIA.includes("lote1") && REAL_L2) log(`⚠️ REAL_COPIA=${REAL_COPIA.join(",")}: la cartera de verdad copia solo el 2º lote (los dos a la vez se pisarían: la venta vende todo el token)`);
// [19-oct] UNA VEZ: las líneas que Railway cortó (más de 81.920 caracteres: [SOLREC] de los tokens más movidos) se vuelven a sacar por la consola, en
//   trozos [PARTE … ts=<hora original>], leyéndolas del registro del disco (rescate/registro/AAAA-MM-DD.log[.gz]). Se hace una vez (marca
//   rescate/reemitidas_v2.txt) desde el 1-oct; REEMITE_DESDE=AAAA-MM-DD lo repite desde ese día. Solo consola: el disco no se toca.
//   DESPACIO (REEMITE_PAUSA_MS 400 entre trozos, REEMITE_PAUSA_LINEA_MS 1500 entre líneas, esperando a que la consola saque cada trozo): la 1ª vez
//   salieron 132 trozos de 75.000 de golpe y Railway solo guardó los últimos 22.
async function reemiteLargas() {
  const base = process.env.RESCATE_DIR || path.join(fs.existsSync("/data") ? "/data" : "/tmp", "rescate"); const dir = path.join(base, "registro"), marca = path.join(base, "reemitidas_v2.txt");   // v2: la v1 salió de golpe y Railway se quedó solo con el final
  const PAUSA_TROZO = +(process.env.REEMITE_PAUSA_MS ?? 400), PAUSA_LINEA = +(process.env.REEMITE_PAUSA_LINEA_MS ?? 1500); const duerme = (ms) => ms > 0 ? new Promise(r => setTimeout(r, ms)) : Promise.resolve();
  const escribe = (t) => new Promise(r => { try { if (process.stdout.write(t + "\n")) r(); else process.stdout.once("drain", r); } catch { r(); } });   // espera a que la consola lo haya sacado
  const pedido = String(process.env.REEMITE_DESDE || "").trim(); if (!pedido && fs.existsSync(marca)) return; const d0 = /^\d{4}-\d{2}-\d{2}$/.test(pedido) ? pedido : "2026-10-01"; const CORTE = 81900;
  let L = []; try { L = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.log(\.gz)?$/.test(f) && f.slice(0, 10) >= d0).sort(); } catch { return; }
  let n = 0, trozos = 0, leidas = 0;
  for (const f of L) { try { const st = fs.createReadStream(path.join(dir, f)); const ent = f.endsWith(".gz") ? st.pipe(zlib.createGunzip()) : st; const rl = readline.createInterface({ input: ent, crlfDelay: Infinity });
      for await (const l of rl) { leidas++; if (l.length < CORTE) continue; let x; try { x = JSON.parse(l); } catch { continue; } const m = x && x.message; if (typeof m !== "string" || m.length < CORTE) continue;
        const T = trozosDe(m, x.timestamp); for (const t of T) { await escribe(t); await duerme(PAUSA_TROZO); } trozos += T.length; n++; await duerme(PAUSA_LINEA); } }
    catch (e) { log(`⚠️ re-emitir ${f}: ${(e && e.message || "").slice(0, 80)}`); } }
  try { fs.writeFileSync(marca, `${new Date().toISOString()} · ${n} líneas desde ${d0}\n`); } catch {}
  log(`[REEMITE] ${n} líneas largas (las que Railway cortó) vueltas a sacar en ${trozos} trozos desde ${d0} · ${L.length} días del registro, ${leidas} líneas leídas`); }
setTimeout(() => reemiteLargas().catch(e => log(`⚠️ re-emitir: ${e && e.message}`)), +(process.env.REEMITE_ESPERA_S || 90) * 1000);
await precioSol(); setInterval(precioSol, 5 * 60e3); log(`💱 SOL a $${S.solUsd.toFixed(2)}`);
try { CURVAS = CURVASM.crea({ log, pumpApi, solUsd: () => S.solUsd, clave: REAL.CLAVE || "" }); } catch (e) { log(`⚠️ la muestra de curvas no arranca (${e && e.message}): el server sigue sin ella`); }   // [18-oct]
log(CURVAS.arranqueTxt());
if ((process.env.MIRA_CARTERA || "").trim()) { const A = process.env.MIRA_CARTERA.trim(); log(`🔎 MIRA_CARTERA: a los 45 s leo las últimas ${+(process.env.MIRA_N || 300)} transacciones de ${A} (Helius, ~${Math.ceil(+(process.env.MIRA_N || 300) / 100) * 10} créditos) → líneas [CARTERA]`);   // [18-oct] de dónde le llegan los tokens a una cartera (una vez por arranque)
  setTimeout(() => MIRA.mira(A, { rpc, log, n: Math.min(1000, +(process.env.MIRA_N || 300)) }).catch(e => log(`⚠️ MIRA_CARTERA: ${e && e.message}`)), 45e3); }
if ((process.env.MIRA_CARTERAS || "").trim()) { const L = process.env.MIRA_CARTERAS.split(/[,\s]+/).map(x => x.trim()).filter(Boolean); log(`🔎 MIRA_CARTERAS: a los 60 s miro ${L.length} carteras (${+(process.env.MIRA_N2 || 100)} tx cada una, ~${L.length * 10} créditos) → líneas [CARTERA62]`);   // [18-oct] el repaso de las 62 «bots»: ¿bot de verdad o app que firma por otros?
  setTimeout(() => MIRA.miraVarias(L, { rpc, log, n: +(process.env.MIRA_N2 || 100) }).catch(e => log(`⚠️ MIRA_CARTERAS: ${e && e.message}`)), 60e3); }
if ((process.env.MIRA_BOTS || "").trim()) { const L = process.env.MIRA_BOTS.split(/[,\s]+/).map(x => x.trim()).filter(Boolean); const nB = +(process.env.MIRA_BOTS_TX || 2000); log(`🔎 MIRA_BOTS: a los 90 s leo lo que compraron ${L.length} bots de la curva hace ${+(process.env.MIRA_BOTS_DESDE_H || 30)}-${+(process.env.MIRA_BOTS_HASTA_H || 24)} h (hasta ${nB} tx cada uno, ~${Math.ceil(nB / 100) * 10 * L.length} créditos) → líneas [BOT]`);   // [18-oct] ¿qué parte de lo que compran migra?
  setTimeout(() => MIRA.miraBots(L, { rpc, log, n: nB, vistas: S.vistas, desdeH: +(process.env.MIRA_BOTS_DESDE_H || 30), hastaH: +(process.env.MIRA_BOTS_HASTA_H || 24) }).catch(e => log(`⚠️ MIRA_BOTS: ${e && e.message}`)), 90e3); }
if (MODO_WS) heliusNueva(); abrePumpPortal();
// [19-oct] APAGAR DE VERDAD: con «npm start» la señal no le llegaba al server y Railway lo mataba sin esperar (0 s): cada despliegue o cambio de
//   variable perdía TODAS las cámaras abiertas (sin [SOLREC], sin rescate, sin cuentas: 37 tokens el 18-oct). Ahora railway.toml arranca con
//   «node server.js» y da 20 s (drainingSeconds): se cierran las cámaras (y sus lotes de papel), se guarda todo y, si hay órdenes reales en marcha
//   (ventas del cierre), se esperan hasta 15 s.
let APAGANDO = false;
process.on("SIGTERM", () => { if (APAGANDO) return; APAGANDO = true; const n = S.camaras.size;
  for (const c of [...S.camaras.values()]) { try { cierra(c, "apagado"); } catch (e) {} } try { if (ANTES) ANTES.cierra(); } catch (e) {} try { guardaP(); } catch (e) {} try { CURVAS.cierra(); } catch (e) {} let estrOk = !ESTR; if (ESTR) ESTR.guarda().catch(() => {}).then(() => { estrOk = true; });   // [7-dic] la tabla de carteras, al disco
  log(`🛑 apagando (SIGTERM): ${n} cámaras cerradas y guardadas${REAL.ocupado() ? " · espero a las órdenes reales en marcha (máx 15 s)" : ""}`);
  const hasta = Date.now() + 15000; const sal = () => { if ((!REAL.ocupado() && estrOk) || Date.now() > hasta) { try { RESC.cierra(); } catch (e) {} setTimeout(() => process.exit(0), 300); } else setTimeout(sal, 250); }; setTimeout(sal, 500); });   // [12-oct] la cola del rescate se guarda: al volver, los cortados se rehacen
