import { register, $$$, SAVED, amt, field, ico, line, pic, step, two, w } from '@waio/core';

const feature = {
  id: 'shipping', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/shipping/shipping-rules', show: { n: 2 }, steps: () => [['min', 'Choose when it starts'], ['r', 'Choose the rate'], ['save', 'Click Save']], win: 'Your wholesale rate is ready. Change the quantity and compare!', rule: s => 'Orders from ' + w(s.min && '$' + s.min) + ' pay ' + w(s.r === 'free' || s.r === 0 ? 'nothing for shipping' : s.r && '$' + s.r + ' for shipping'), init: { min: '', r: '', n: 1 },
  view(s) { const t = s.n * 120, ok = SAVED && t >= s.min, r = ok ? (s.r === 'free' ? 0 : s.r) : 18;
    return two(field('Wholesale orders from', amt('min', [200, 400], s.min, '$', 1, 5000)) + field('Shipping rate', amt('r', [[10, '$10 shipping'], ['free', 'Free shipping']], s.r, '$', 1, 200)),
      '<div class="cartbox"><div class="qrow">' + pic('vase') + '<span><b>Stoneware Vase</b><small>$120.00</small></span>' + step('n', s.n) + '</div>' + line('Subtotal', $$$(t)) + line(ok ? 'Wholesale shipping' : 'Standard shipping', r ? $$$(r) : 'Free', ok ? 'good' : '') + line('Total', $$$(t + r), 'tot') + '</div>'); },

  workspace: ['#185d75','Shipping rates','Delivery estimate'],
  motion({ s, saved, store, flash, Motion }) {
    const active=saved&&s.n*120>=s.min;Motion.add(store,'<div class="ml-shipping'+flash+'"><div>'+ico('box')+'<small>Order</small></div><i></i><div class="'+(active?'active':'')+'">'+ico('truck')+'<small>'+(active?'Wholesale rate':'Standard rate')+'</small></div><i></i><div>'+ico('store')+'<small>Delivery</small></div></div>');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Manage Shipping lets you offer a special delivery rate on orders that qualify."],
    ["setup", "min:200", {"min": 200}, "Follow the shipping charge while I set a two hundred dollar minimum."],
    ["setup", "r:10", {"r": 10}, "We'll offer a flat rate of ten dollars."],
    ["setup", "save", {"n": 2}, "Once I save, these two vases ship for ten."],
    ["result", "add:n:-1", {"n": 1}, "Take a vase out. Now the standard eighteen dollar rate is back."],
    ["setup", "r:free", {"r": "free"}, "Want to waive the charge altogether? Choose free shipping."],
    ["setup", "save", {"n": 2}, "Save and put the second vase back. Shipping drops to zero."],
    ["result", "-", {}, "Try moving the minimum above that cart total."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 4.731, 8.603, 11.187, 13.936, 18.247, 21.735, 25.361, 28.228],
  range: [0, 4]
};

export default register(feature);
