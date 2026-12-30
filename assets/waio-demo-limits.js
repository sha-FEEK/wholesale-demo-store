import { register, $$$, SAVED, amt, as, field, line, note, pic, seg, step, two, w } from '@waio/core';

const feature = {
  id: 'limits', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/orders/order-limit-vs-quantity-limit', show: { n: 1 }, steps: () => [['by', 'Choose what to check'], ['min', 'Choose the minimum'], ['save', 'Click Save'], ['n', 'Add more until checkout opens']], win: 'It works! Small orders wait, bigger orders check out.', rule: s => 'Eligible customer orders need at least ' + w(s.min && (s.by === 'qty' ? s.min + ' items' : '$' + s.min)), init: { by: '', min: '', n: 1, who:'tag', view:'tag' }, on(s, k) { if (k === 'by') s.min = ''; },
  judge(s) { return [!SAVED || (s.view==='guest' && s.who!=='allc') || (s.by === 'qty' ? s.n : s.n * 120) >= s.min]; },
  view(s) { const t = s.n * 120, q = s.by === 'qty', v = q ? s.n : t, [ok] = this.judge(s);
    return two(field('Customers', seg('who',[['tag','Tagged wholesale'],['in','All logged-in'],['allc','All customers · Business']],s.who) + '<small>Professional: tagged or logged-in customers. Business: all customers, including guests.</small>') + field('Check the', seg('by', [['amt', 'Cart total'], ['qty', 'Number of items']], s.by)) + field('Minimum', q ? amt('min', [3, 5], s.min, 'items', 1, 50) : amt('min', [300, 1000], s.min, '$', 1, 5000)),
      as([['guest','Guest'],['tag','Eligible buyer']],s.view) + '<div class="cartbox"><div class="qrow">' + pic('vase') + '<span><b>Stoneware Vase</b><small>$120.00</small></span>' + step('n', s.n) + '</div>' + line('Cart total', $$$(t), 'tot') + (SAVED && !(s.view==='guest' && s.who!=='allc') ? '<div class="bar"><i style="width:' + Math.min(100, v / s.min * 100) + '%"></i></div>' + note(ok ? 'ok' : 'bad', ok ? 'Minimum reached.' : 'Add ' + (q ? s.min - v : '$' + (s.min - v)) + ' more to check out.') : '') + '<button type="button" class="btn dark wide" data-toast="Demo only. No real checkout or order."' + (ok ? '' : ' disabled') + '>Checkout</button><small>Illustrative storefront validation. This demo does not enforce rules inside a real checkout.</small></div>'); },

  workspace: ['#995215','Order limits','Checkout eligibility'],
  hints: {'by:amt':'Require a minimum spend','by:qty':'Require a minimum item count'},
  motion({ s, saved, store, flash, Motion }) {
    if (!saved || (s.view === 'guest' && s.who !== 'allc')) return;
    const current = s.by === 'qty' ? s.n : s.n * 120, target = Number(s.min);
    Motion.gate(store, { current, target, ok: this.judge(s)[0], desc: s.by === 'qty' ? current + ' / ' + target + ' items' : $$$(current) + ' / ' + $$$(target), flash });
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Order Limit checks the entire cart before a buyer can check out."],
    ["setup", "by:amt", {"by": "amt"}, "Can a single vase qualify? We'll base the rule on order value,"],
    ["setup", "min:300", {"min": 300}, "with a minimum of three hundred dollars."],
    ["setup", "save", {"n": 1}, "Save it. With just one vase, checkout stays locked."],
    ["result", "add:n:1", {"n": 3}, "Add two more and we've got three hundred and sixty dollars. Checkout opens!"],
    ["result", "-", {}, "The same settings let you cap the order or set a different limit for a first purchase."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 4.256, 8.256, 10.146, 13.918, 18.137, 24.292],
  range: [0, 4]
};

export default register(feature);
