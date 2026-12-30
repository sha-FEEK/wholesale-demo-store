/*
 * Wholesale demo: shared data and markup helpers used by every feature module.
 */
const config = JSON.parse(document.getElementById('waio-config')?.textContent || '{}');
const IMG = config.images || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', BARS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>';
const X = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const cast = v => v === 'true' ? true : v === 'false' ? false : v !== '' && !/%$/.test(v) && !isNaN(v) && !/^-/.test(v) ? +v : v;
let toastT; function toast(t) { const e = $('#toast'); if (!e) return; e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 2200); }

/* Features register here when their module is imported, so only the demos on the page are downloaded. */
const registry = new Map();
const by = id => registry.get(id);
const register = feature => (registry.set(feature.id, feature), feature);

const IC = {tag:'M3 12V4h8l10 10-8 8zM8 8h.01',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',user:'M4 21c0-4 4-6 8-6s8 2 8 6M12 11a4 4 0 100-8 4 4 0 000 8',list:'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01',calendar:'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',box:'M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8',gauge:'M4 18a9 9 0 1116 0M12 15l4-5',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6',lock:'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',truck:'M2 6h12v10H2zM14 10h4l4 3v3h-8M6 19a2 2 0 100-4 2 2 0 000 4M18 19a2 2 0 100-4 2 2 0 000 4',percent:'M5 19L19 5M7 9a2 2 0 100-4 2 2 0 000 4M17 19a2 2 0 100-4 2 2 0 000 4',table:'M3 4h18v16H3zM3 10h18M9 4v16',plus:'M4 4h16v16H4zM12 8v8M8 12h8',coin:'M12 21a9 9 0 100-18 9 9 0 000 18M12 7v10M9 9h5a2 2 0 010 3h-4a2 2 0 000 3h5',receipt:'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',switch:'M8 6h8a6 6 0 010 12H8A6 6 0 018 6M16 14a2 2 0 100-4 2 2 0 000 4'};
Object.assign(IC, { star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z', minus: 'M5 12h14', dollar: 'M12 3v18M16.5 7.5C16 6 14.5 5.3 12 5.3c-2.700 0-4.500 1.200-4.500 3.200 0 4.500 9.300 2.200 9.300 7 0 2-1.900 3.200-4.800 3.200-2.700 0-4.400-1-4.800-2.700', bolt: 'M13 3L5 13.500h6L10.500 21 19 10h-6.200z', eyeoff: 'M4 4l16 16M9.500 5.500C15.500 4 20 8 21.500 12a13 13 0 01-2.700 4M6 7.500A13 13 0 002.500 12c2 5 7 8 12 6.200', chat: 'M4 5h16v11H10l-5 4v-4H4z', cart: 'M3 4h3l2.500 11h10L21 7H7M9.500 19.500h.01M17 19.500h.01', pen: 'M4 20l1-4L16 5l3 3L8 19z' });
IC.store = 'M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6';
const ico = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[n] + '"/></svg>';

/* Every feature: its state, its real settings (names as in the help center), what the buyer sees, and its live demo. */
const P = {
  vase: { n: 'Stoneware Vase', p: 120, c: 'Ceramics' },
  mug: { n: 'Glazed Mug', p: 20, c: 'Ceramics' },
  towel: { n: 'Linen Tea Towel', p: 6, c: 'Home' },
  candle: { n: 'Soy Candle', p: 16, c: 'Home' }
};
const IDS = Object.keys(P);
const $$$ = v => '$' + v.toFixed(2);
const pic = id => '<img src="' + IMG[id] + '" alt="' + P[id].n + '">';
/* an option: a small picture, its name and a tick when chosen */
const PICT = { mug: 'mug', candle: 'candle', towel: 'towel', vase: 'vase' }, DOT = { red: '#c9301c', blue: '#1f4a9c', green: '#2b7a50', black: '#262627' };
const MARKS = { tag: 'tag', in: 'user', all: 'layers', wholesale: 'tag', vip: 'star', pct: 'percent', off: 'minus', fix: 'dollar', product: 'box', variant: 'layers', pack: 'box', manual: 'eye', auto: 'bolt', guests: 'eyeoff', none: 'eye', l: 'lock', c: 'chat', one: 'cart', row: 'list', custom: 'pen', allc: 'layers', coll: 'layers', ceramics: 'layers', store: 'store', amt: 'dollar', qty: 'box', avery: 'tag', sam: 'user', hf: 'tag', pf: 'tag', my: 'pen', true: 'bolt', false: 'eye', free: 'truck' };
const optic = (k, v) => k === 'c' && DOT[v] ? '<span class="od" style="background:' + DOT[v] + '"></span>' : PICT[v] ? '<img class="op" src="' + IMG[v] + '" alt="">' : k === 'ex' ? ico('percent') : MARKS[v] ? ico(MARKS[v]) : ico({ d: 'calendar', min: 'box', a: 'dollar', v: 'dollar', o: 'percent', r: 'truck', pct: 'percent', off: 'minus', lim: 'gauge', fee: 'dollar' }[k] || 'tag');
const seg = (k, opts, cur) => '<div class="seg' + (opts.every(o => o[1].length < 8) ? ' c2' : '') + '">' + opts.map(([v, l]) => '<button type="button" data-set="' + k + ':' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + optic(k, v) + '<span class="l">' + l + '</span></button>').join('') + '</div>';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* a few ready amounts, and a box to type your own */
const amt = (k, opts, v, unit, min, max) => { const f = x => unit === '%' ? x + '% off' : unit === '$' ? '$' + x : x + ' ' + unit; return seg(k, opts.map(x => Array.isArray(x) ? x : [x, f(x)]), v) + (v === '' || isNaN(v) ? '' : '<div class="val own"><small class="vl">Or type your own</small>' + num(k, v, min, max, unit) + '</div>'); };
const say = (k, v, l) => '<input class="inp" type="text" maxlength="28" data-text="' + k + '" value="' + esc(v) + '" aria-label="' + l + '">';
const trio = f => '<div class="grid g3">' + ['vase', 'mug', 'candle'].map(f).join('') + '</div>';
const field = (label, body) => '<div class="field"><b>' + label + '</b>' + body + '</div>';
const num = (k, v, min, max, unit) => '<label class="num">' + (/^\$/.test(unit) ? '<i class="pre">$</i>' : '') + '<input data-u="' + (unit || '') + '" type="number" step="any" data-num="' + k + '" value="' + v + '" min="' + min + '" max="' + max + '" aria-label="' + k + '">' + (/^\$/.test(unit) ? '' : '<i>' + (unit || '') + '</i>') + '</label>';
const check = (k, on, l) => '<button type="button" class="check" data-set="' + k + ':' + !on + '" aria-pressed="' + on + '"><i></i>' + l + '</button>';
const note = (kind, t) => '<p class="note ' + kind + '">' + t + '</p>';
/* The feature being drawn, whether its rule was saved, and its settings. Importers read these as live bindings. */
let CUR = null, SAVED = false, ST = {};
export function setContext(feature, saved, state) { CUR = feature; SAVED = saved; ST = state; }
const NAMES = { signup:['Form settings','Customer experience'], login:['Visibility settings','Compare storefront views'], net:['Payment policy','Payment preview'],quick:['Order form settings','Live order form'],lock:['Access rules','Storefront preview'],moq:['Quantity settings','Quantity calculator'],limits:['Order requirements','Checkout eligibility'],shipping:['Shipping policy','Delivery estimate'],csv:['Import settings','Price spreadsheet'],order:['Cart offer','Cart discount'],fee:['Fee settings','Order summary'],vat:['Tax display','Product price'],mode:['App settings','Store preview'],indiv:['Product price settings','Price list preview'],ivolume:['Product tiers','Customer pricing preview'], create: ['Setup in the app', 'Draft order'], pos: ['Setup in the app', 'Shopify POS cart'], stats: ['Choose a period', 'Your numbers'] };
const w = v => v ? '<mark>' + v + '</mark>' : '<i class="bl"></i>'; // a word of the rule, or a blank to fill
const two = (rule, store, save) => { const isVolume=CUR.id==='volume'||CUR.id==='ivolume';const n = isVolume?['Set up your rule','Store preview']:NAMES[CUR.id]||['Setup in the app', 'Result in your store'];
  return '<div class="two"><section class="rule" aria-label="' + n[0] + '"><div class="hd"><h4>' + n[0] + '</h4><button type="button" class="reset" data-reset>Reset</button><button type="button" class="customize" data-customize>Customize rule</button></div><div class="rule-content">' + rule +
  (save === false ? '' : '<div class="field saverow"><button type="button" class="btn dark' + (SAVED ? '' : ' glow') + '" data-save>' + (SAVED ? 'Rule saved' : 'Save rule') + '</button></div>') + '</div></section>' +
  '<section class="store" aria-label="' + n[1] + '"><div class="hd"><h4>' + n[1] + '</h4>'+(isVolume?'<span class="vb-rule-state">'+(SAVED?'Saved':'Live preview')+'</span>':'')+'</div>' + (CUR.rule ? '<p class="yr' + (SAVED ? ' live' : '') + '"><b>' + (CUR.id==='pricing'?(SAVED?'Active rule':'Editing rule'):'Your rule') + '</b><span>' + (SAVED || Object.keys(ST).some(k=>typeof ST[k]!=='object' && ST[k]!==CUR.init[k]) ? CUR.rule(ST) : 'Choose your settings to build a rule') + '.</span></p>' : '') + store + '</section></div>'; };
const step = (k, v) => '<span class="stepper"><button type="button" data-add="' + k + ':-1" aria-label="Less">−</button><b>' + v + '</b><button type="button" data-add="' + k + ':1" aria-label="More">+</button></span>';
const price = (now, was) => '<span class="price' + (was > now ? ' off' : '') + '">' + $$$(now) + (was > now ? ' <s>' + $$$(was) + '</s>' : '') + '</span>';
const line = (a, b, c) => '<div class="line ' + (c || '') + '"><span>' + a + '</span><b>' + b + '</b></div>';
const act = (d, l, off, c) => '<button type="button" class="btn red wide ' + (c || '') + (off ? '' : ' glow') + '" ' + d + (off ? ' disabled' : '') + '>' + l + '</button>';
const as = (o, v) => '<div class="as">' + seg('view', o, v) + '</div>';
const card = (id, body, tag) => '<article class="prod">' + pic(id) + (tag ? '<em>' + tag + '</em>' : '') + '<h5>' + P[id].n + '</h5>' + body + '</article>';


export { CUR, SAVED, ST, $, $$, $$$, BARS, IC, IDS, IMG, P, TRI, X, act, amt, as, by, calm, card, cast, check, esc, field, ico, line, note, num, pic, price, register, say, seg, step, toast, trio, two, w };
