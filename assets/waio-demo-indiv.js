import { register, $$$, P, amt, as, card, field, price, seg, trio, two, w } from '@waio/core';

const feature = {
  id: 'indiv', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/pricing/individual-products-and-variants', show: { view: 'tag' }, steps: () => [['it', 'Choose the product'], ['a', 'Set the wholesale price'], ['v', 'Set the VIP price'], ['save', 'Click Save']], win: s => 'Great! Now pick another product and give it its own price.', rule: s => 'For the ' + w(s.it && P[s.it].n) + ', wholesale pays ' + w(s.a && '$' + s.a) + ' and VIP pays ' + w(s.v && '$' + s.v), init: { it: '', a: '', v: '', live: {}, view: 'guest' },
  CH: { vase: [[90, 85], [80, 75]], mug: [[15, 12], [10, 8]], candle: [[12, 11], [9, 8]] },
  on(s, k) { if (k === 'it') { const o = s.live[s.it]; s.a = o ? o.a : ''; s.v = o ? o.v : ''; } }, apply(s) { s.live = { ...s.live, [s.it]: { a: s.a, v: s.v } }; },
  view(s) { const C = this.CH[s.it || 'vase'], top = P[s.it || 'vase'].p - 1;
    return two(field('Product', seg('it', [['vase', 'Stoneware Vase'], ['mug', 'Glazed Mug'], ['candle', 'Soy Candle']], s.it)) + field('Price for wholesale customers', amt('a', C[0], s.a, '$', 1, top)) + field('Price for VIP customers', amt('v', C[1], s.v, '$', 1, top)),
      as([['guest', 'Guest'], ['tag', 'Wholesale buyer'], ['vip', 'VIP buyer']], s.view) + trio(id => { const o = s.live[id], r = P[id].p, n = !o ? r : s.view === 'tag' ? o.a : s.view === 'vip' ? o.v : r; return card(id, price(n, r), n < r ? 'Save ' + $$$(r - n) : ''); })); },

  workspace: ['#315a85','Customer prices','Product prices'],

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Individual Wholesale Pricing gives each buyer group its own price for the same item."],
    ["setup", "it:vase", {"it": "vase"}, "Let's compare three buyers looking at one vase."],
    ["setup", "a:85", {"a": 85}, "Wholesale gets it for eighty-five dollars."],
    ["setup", "v:75", {"v": 75}, "For VIP, I'll enter seventy-five."],
    ["setup", "save", {"view": "tag"}, "Save the prices. Our wholesale buyer sees eighty-five."],
    ["result", "view:vip", {"view": "vip"}, "Now click VIP. See the ten dollar difference?"],
    ["result", "view:guest", {"view": "guest"}, "For a guest it's a hundred and twenty."],
    ["setup", "it:mug", {"it": "mug", "a": "", "v": ""}, "How about another product? Here's the glazed mug."],
    ["setup", "a:12", {"a": 12}, "Let's price it at twelve dollars for wholesale"],
    ["setup", "v:8", {"v": 8}, "and eight for VIP."],
    ["setup", "save", {"view": "vip"}, "I'll save both prices together."],
    ["result", "-", {}, "Switch accounts to check your new price list."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 6]. */
  at: [0, 5.078, 7.717, 9.991, 12.174, 14.584, 18.11, 20.822, 23.826, 26.311, 28, 30.073, 32.813],
  range: [0, 6]
};

export default register(feature);
