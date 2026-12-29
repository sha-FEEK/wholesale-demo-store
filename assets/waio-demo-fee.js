import { register, $$$, SAVED, as, esc, field, line, num, say, seg, two, w } from '@waio/core';

const feature = {
  id: 'fee', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/orders/order-processing-fee', show: { view: 'tag' }, steps: () => [['l', 'Name the fee'], ['t', 'Choose the fee type'], ['save', 'Click Save']], win: 'Done! The fee shows only on wholesale orders.', rule: s => 'Wholesale orders pay ' + w(s.t && (s.t === 'fix' ? '$' + s.amt : s.amt + '%')) + ' as ' + w(s.l && '“' + esc(feature.lb(s)) + '”'), init: { l: '', own: 'Packing fee', t: '', amt: 5, view: 'guest' }, lb: s => ({ hf: 'Handling fee', pf: 'Processing fee' })[s.l] || s.own,
  view(s) { const f = SAVED && s.view === 'tag' ? (s.t === 'fix' ? s.amt : 2.4 * s.amt) : 0;
    return two(field('Name of the fee', seg('l', [['hf', 'Handling fee'], ['pf', 'Processing fee'], ['my', 'Write your own']], s.l) + (s.l === 'my' ? '<div class="val">' + say('own', s.own, 'Fee name') + '</div>' : '')) + field('Fee type', '<div class="' + (s.t ? 'slim s2' : '') + '">' + seg('t', [['fix', 'Fixed amount'], ['pct', 'Percentage']], s.t) + '</div>' + (s.t ? '<div class="val">' + num('amt', s.amt, 1, s.t === 'fix' ? 200 : 50, s.t === 'fix' ? '$' : '%') + '</div>' : '')),
      as([['guest', 'Regular customer'], ['tag', 'Wholesale buyer']], s.view) + '<div class="cartbox">' + line('Subtotal', '$240.00') + (f ? line(esc(this.lb(s)), $$$(f)) : '') + line('Total', $$$(240 + f), 'tot') + '</div>'); },

  workspace: ['#80416a','Fee details','Invoice charges'],
  hints: {'t:fix':'One amount per order','t:pct':'Based on the order subtotal'},

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Order Fee puts costs like packing on a separate line in the cart."],
    ["setup", "l:hf", {"l": "hf"}, "Here's how I'd cover a packing charge. I'll name it Handling Fee"],
    ["setup", "t:fix", {"t": "fix", "amt": 5}, "and enter a flat five dollars."],
    ["setup", "save", {"view": "tag"}, "Save it. You can see exactly where the five dollars went."],
    ["setup", "t:pct", {"t": "pct", "amt": 5}, "If larger orders take more work, use five percent instead."],
    ["setup", "save", {"view": "tag"}, "Once you save, that fee comes to twelve dollars on a two hundred and forty dollar cart."],
    ["result", "view:guest", {"view": "guest"}, "Take a look as a guest. The extra charge is gone."],
    ["result", "-", {}, "Change the fee and watch the total adjust."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 3]. */
  at: [0, 4.658, 8.731, 10.648, 14.374, 18.457, 23.489, 26.895, 30.027],
  range: [0, 3]
};

export default register(feature);
