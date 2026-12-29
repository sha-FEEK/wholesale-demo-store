import { register, $$$, SAVED, amt, field, line, note, pic, seg, step, two, w } from '@waio/core';

const feature = {
  id: 'order', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/pricing/order-level-discount', show: { n: 5 }, steps: () => [['by', 'Choose what to count'], ['lim', 'Choose when it starts'], ['o', 'Choose the discount'], ['save', 'Click Save']], win: 'Nice one! Change the quantity and watch the total.', rule: s => 'Carts with ' + w(s.lim && (s.by === 'qty' ? s.lim + ' items' : '$' + s.lim)) + ' or more get ' + w(s.o && s.o + '% off'), init: { by: '', lim: '', o: '', n: 1 }, on(s, k) { if (k === 'by') s.lim = ''; },
  view(s) { const t = s.n * 120, q = s.by === 'qty', miss = s.lim - (q ? s.n : t), d = SAVED && miss <= 0 ? s.o : 0;
    return two(field('Count the', seg('by', [['amt', 'Cart total'], ['qty', 'Number of items']], s.by)) + field('Start from', q ? amt('lim', [3, 5], s.lim, 'items', 1, 50) : amt('lim', [250, 500], s.lim, '$', 1, 5000)) + field('Discount', amt('o', [5, 10], s.o, '%', 1, 90)),
      '<div class="cartbox"><div class="qrow">' + pic('vase') + '<span><b>Stoneware Vase</b><small>$120.00</small></span>' + step('n', s.n) + '</div>' + line('Subtotal', $$$(t)) + line('Order discount', d ? '−' + $$$(t * d / 100) : '$0.00', d ? 'good' : '') + line('Total', $$$(t * (1 - d / 100)), 'tot') + '</div>' + (SAVED ? note(d ? 'ok' : 'info', d ? d + '% off the whole order.' : 'Add ' + (q ? miss + ' more' : '$' + miss + ' more') + ' to get ' + s.o + '% off.') : '')); },

  workspace: ['#225546','Order discount','Order summary'],
  hints: {'by:amt':'Reach a basket value','by:qty':'Reach an item count'},
  motion({ s, saved, store, flash, Motion }) {
    if (!saved) return;
    const current = s.by === 'qty' ? s.n : s.n * 120, target = Number(s.lim);
    Motion.gate(store, { current, target, ok: current >= target, offer: true, desc: s.by === 'qty' ? current + ' / ' + target + ' items' : $$$(current) + ' / ' + $$$(target), flash });
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Order Level Discounts give buyers a reason to add more to their cart by rewarding the whole order."],
    ["setup", "by:amt", {"by": "amt"}, "Watch what happens when this cart crosses a spending target."],
    ["setup", "lim:500", {"lim": 500}, "We'll put the line at five hundred dollars"],
    ["setup", "o:5", {"o": 5}, "and offer five percent off."],
    ["setup", "save", {"n": 5}, "Save the offer. Six hundred dollars in the cart means thirty dollars in savings."],
    ["result", "add:n:-1", {"n": 3}, "Take two vases out. Now the discount falls away."],
    ["result", "-", {}, "Where would you set the target for your store?"]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 5]. */
  at: [0, 5.68, 8.858, 11.644, 13.306, 17.909, 21.169, 24.74],
  range: [0, 5]
};

export default register(feature);
