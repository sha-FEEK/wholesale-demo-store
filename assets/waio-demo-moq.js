import { register, SAVED, act, field, note, num, pic, seg, step, two, w } from '@waio/core';

const feature = {
  id: 'moq', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/orders/min-max-order-quantity', show: { S: 2, M: 1 }, steps: () => [['lv', 'Choose how the rule works'], ['min', 'Choose the minimum'], ['save', 'Click Save'], ['M', 'Add more mugs']], win: 'Perfect! The minimum is reached and the order can go.', rule: s => s.lv === 'pack' ? 'Each size is sold in packs of ' + w(s.min) : 'Customers must buy ' + w(s.min && s.min + ' pieces') + ' or more' + (s.lv === 'variant' ? ' of each size' : ''), init: { lv: '', min: '', max: 60, S: 2, M: 1 },
  validate(s) { return s.min>s.max ? 'Maximum cannot be below the minimum.' : ''; },
  judge(s) { if (!SAVED) return [s.S + s.M > 0, s.S + s.M ? 'No minimum yet.' : 'Choose a quantity.']; const t = s.S + s.M; if (t > s.max) return [false, 'The maximum is ' + s.max + ' pieces.']; const a = [['Small', s.S], ['Large', s.M]].filter(x => x[1] > 0); if (!t) return [false, 'Choose a quantity.'];
    if (s.lv === 'product') return t < s.min ? [false, 'Add ' + (s.min - t) + ' more. You can mix sizes.'] : [true, 'Minimum reached.'];
    if (s.lv === 'variant') { const x = a.find(y => y[1] < s.min); return x ? [false, x[0] + ' needs ' + (s.min - x[1]) + ' more.'] : [true, 'Minimum reached for each size.']; }
    const x = a.find(y => y[1] % s.min); return x ? [false, x[0] + ' is sold in packs of ' + s.min + '.'] : [true, 'Full packs only. Ready to order.']; },
  view(s) { const [ok, m] = this.judge(s), t = s.S + s.M;
    return two(field('Rule type', seg('lv', [['product', 'Product level'], ['variant', 'Variant level'], ['pack', 'In packs']], s.lv)) + field(s.lv === 'pack' ? 'Pack size' : 'Minimum quantity', seg('min', [[4, '4 pieces'], [6, '6 pieces'], [12, '12 pieces']], s.min) + (s.min ? '<div class="val"><label class="each"><span>Your own number</span>' + num('min', s.min, 1, 60, '').replace(/label/g, 'span') + '</label><label class="each"><span>Maximum</span>' + num('max', s.max, s.min, 500, '').replace(/label/g, 'span') + '</label></div>' : '')),
      '<div class="pdp">' + pic('mug') + '<div><h5>Glazed Mug</h5>' + [['S', 'Small'], ['M', 'Large']].map(v => '<div class="vrow"><span>' + v[1] + '</span>' + step(v[0], s[v[0]]) + '</div>').join('') + '</div></div>' + note(ok ? 'ok' : 'bad', m) + act('data-cart="Glazed Mug|15.00|' + t + '"', 'Add to cart', !ok)); },

  workspace: ['#90501c','Quantity requirements','Product availability'],
  motion({ s, saved, store, flash, Motion }) {
    if (!saved) return;
    const target = Number(s.min);
    let current = s.S + s.M;
    if (s.lv === 'variant') current = Math.min(...[s.S, s.M].filter(x => x > 0));
    if (!Number.isFinite(current)) current = 0;
    Motion.gate(store, { current, target, ok: this.judge(s)[0], desc: s.lv === 'pack' ? 'Pack size ' + target : s.lv === 'variant' ? 'Minimum per size' : 'Minimum per product', flash });
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Advanced MOQ helps you sell in minimum quantities or full packs."],
    ["setup", "lv:product", {"lv": "product"}, "Let's pack a box of mugs. I'll combine the sizes"],
    ["setup", "min:6", {"min": 6}, "and ask for at least six."],
    ["setup", "save", {}, "Save. We have two small mugs and one large. We're three short."],
    ["result", "add:M:1", {"S": 2, "M": 4}, "Add three more. That's a full box, and checkout opens!"],
    ["setup", "lv:variant", {"lv": "variant"}, "What if each size comes in its own box? Pick individual variants."],
    ["setup", "save", {}, "After you save, each size needs six."],
    ["setup", "lv:pack", {"lv": "pack", "S": 6, "M": 7}, "For sealed cartons, choose packs of six."],
    ["setup", "save", {}, "Save the rule. Here's an order for seven."],
    ["result", "-", {}, "See the reminder? The buyer needs a full pack."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 4.612, 8.073, 10.046, 13.443, 17.05, 21.352, 23.543, 25.872, 28.822, 31.918],
  range: [0, 4]
};

export default register(feature);
