import { register, $$$, IMG, P, SAVED, act, as, field, ico, line, note, pic, seg, step, two, w } from '@waio/core';

const feature = {
  id: 'quick', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/add-ons/setup-quick-order-form', show: { view: 'tag' }, steps: () => [['who', 'Choose who can use it'], ['ty', 'Choose the button'], ['save', 'Click Save'], ['q0', 'Add a mug'], ['q1', 'Add a vase'], ['up', 'Send it to the cart']], win: 'That was fast! Many products, one page.', rule: s => w({ tag: 'Tagged wholesale customers', in: 'Logged-in customers', allc: 'All customers' }[s.who]) + ' can order from one page', init: { who: '', ty: '', q0: 0, q1: 0, q2: 0, up: false, view: 'tag' },
  rows: [['mug', 15], ['vase', 90], ['towel', 4.5]],
  view(s) { const n = s.q0 + s.q1 + s.q2, sum = this.rows.reduce((a, r, i) => a + s['q' + i] * r[1], 0), out = SAVED && s.view === 'guest' && s.who !== 'allc';
    return two(field('Who can use the form?', seg('who', [['tag', 'Tagged wholesale'], ['in', 'All logged-in'], ['allc', 'All customers']], s.who)) + field('Button', seg('ty', [['one', 'One button for all'], ['row', 'A button on each product']], s.ty)),
      as([['guest', 'Guest'], ['tag', s.who === 'in' ? 'Logged-in customer' : 'Wholesale buyer']], s.view) + (out ? note('info', 'You must be logged in to access the Quick Order Form.') : '<div class="qtable">' + this.rows.map((r, i) => '<div class="qrow">' + pic(r[0]) + '<span><b>' + P[r[0]].n + '</b><small>' + $$$(s.view === 'guest' ? P[r[0]].p : r[1]) + '</small></span>' + step('q' + i, s['q' + i]) + (s.ty === 'row' ? '<button type="button" class="btn red tiny' + (s['q' + i] ? ' glow' : '') + '" data-cart="' + P[r[0]].n + '|' + r[1].toFixed(2) + '|' + s['q' + i] + '" data-k="up"' + (s['q' + i] ? '' : ' disabled') + '>Add to cart</button>' : '') + '</div>').join('') + '</div>' +
      line(n + (n === 1 ? ' item' : ' items'), $$$(s.view === 'guest' ? this.rows.reduce((a, r, i) => a + s['q' + i] * P[r[0]].p, 0) : sum), 'tot') + (s.ty === 'one' ? s.up ? note('ok', n + ' items are in the cart.') : act('data-set="up:true"', 'Update cart', !n) : ''))); },

  workspace: ['#155e6c','Order form settings','Live order form'],
  hints: {'ty:one':'Add the whole order together','ty:row':'Add products one at a time'},
  motion({ s, saved, store, flash, Motion }) {
    const out=saved&&s.view==='guest'&&s.who!=='allc';
      if(!out){
        const n=s.q0+s.q1+s.q2, total=this.rows.reduce((a,r,i)=>a+s['q'+i]*(s.view==='guest'?P[r[0]].p:r[1]),0);
        Motion.add(store,'<div class="ml-receipt'+flash+'"><div class="ml-bag">'+ico('cart')+'<b>'+n+'</b></div><div class="ml-receipt-items">'+this.rows.map((r,i)=>s['q'+i]>0?'<div title="'+P[r[0]].n+'"><img src="'+IMG[r[0]]+'" alt="'+P[r[0]].n+'"><b>×'+s['q'+i]+'</b></div>':'').join('')+(n?'':'<span>Add products to build your order</span>')+'</div>'+Motion.metric(s.up?'In sample cart':'Order total',$$$(total))+'</div>','.as, .yr, .hd');
      }
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "The Quick Order Form puts multiple products on one page so buyers can order them together."],
    ["setup", "who:tag", {"who": "tag"}, "Let's fill a fourteen-item order from one page. I'll allow wholesale buyers,"],
    ["setup", "ty:one", {"ty": "one"}, "use a single button for the whole form,"],
    ["setup", "save", {"view": "tag"}, "and save. Here's what they see."],
    ["result", "add:q0:1", {"q0": 12}, "Twelve mugs,"],
    ["result", "add:q1:1", {"q1": 2}, "two vases,"],
    ["result", "up:true", {"up": true}, "and one click on Update Cart. All fourteen items are in!"],
    ["result", "view:guest", {"view": "guest"}, "Switch to Guest to check who can use the form."],
    ["result", "-", {}, "Prefer to add items separately? Give each row its own button."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 6]. */
  at: [0, 5.616, 9.489, 12.658, 14.091, 15.205, 16.219, 19.982, 23.16, 27.525],
  range: [0, 6]
};

export default register(feature);
