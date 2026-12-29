import { register, $, $$, SAVED, act, as, field, line, note, num, pic, seg, two, w } from '@waio/core';

function payPosition(box,n) {
  if(!box)return;
  const u=Math.min(3,Math.max(0,(n-1)/179*3)),i=Math.min(2,Math.floor(u)),t=u-i;
  const ys=[134,64,140,62],y=ys[i]+(ys[i+1]-ys[i])*(3*t*t-2*t*t*t),x=12+192*u;
  const track=$('.pay-journey',box);track.style.setProperty('--pay-x',(x/6)+'%');track.style.setProperty('--pay-y',(y/1.6)+'%');
  const dot=$('.pay-marker',box);if(dot){dot.setAttribute('cx',x);dot.setAttribute('cy',y);}
  $$('[data-pay-preset]',box).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.payPreset===n)));
}

const feature = {
  id: 'net', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/add-ons/net-terms', rule: s => w(s.who === 'in' ? 'Logged-in customers' : s.who && 'Tagged wholesale') + ' can order now and pay in ' + w(s.d && (s.d === 'custom' ? s.cus : s.d) + ' days'), init: { d: '', cus: 75, who: '', view: 'guest', done: false }, show: { view: 'tag', done: false },
  steps: () => [['d', 'Choose the payment days'], ['who', 'Choose who gets it'], ['save', 'Click Save'], ['done', 'Place the order']], win: 'Sample order created. Your buyer would pay later.',
  view(s) { const eligible=SAVED&&s.view==='tag', D=Number(s.d==='custom'?s.cus:s.d)||30, date=new Date(Date.now()+D*864e5), due=date.toLocaleDateString('en-US',{month:'long',day:'numeric'}), month=date.toLocaleDateString('en-US',{month:'short'});
    return two(field('Payment days',seg('d',[[15,'Net 15'],[30,'Net 30'],[60,'Net 60'],['custom','Custom']],s.d)+(s.d==='custom'?'<div class="val">'+num('cus',s.cus,1,180,'days')+'</div>':''))+field('Who gets it?',seg('who',[['tag','Tagged wholesale'],['in','All logged-in']],s.who)),
      '<div class="payment-lab"><div class="pay-head"><span>Payment journey</span><span class="pay-status">'+(eligible?'Net terms available':'Preview only')+'</span></div><div class="pay-date"><div><small>Pay after the order is placed</small><h5>Net <span data-pay-days>'+D+'</span> days</h5></div></div><div class="pay-journey"><svg class="pay-curve" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="payGlow"><stop offset="0%" stop-color="#f6af84"/><stop offset="100%" stop-color="#ff634d"/></linearGradient></defs><path d="M12 134 C76 134 140 64 204 64 C268 64 332 140 396 140 C460 140 524 62 588 62" class="pay-bg-path"/><path d="M12 134 C76 134 140 64 204 64 C268 64 332 140 396 140 C460 140 524 62 588 62" class="pay-bright-path" stroke="url(#payGlow)"/><circle class="pay-marker" r="7" cx="108" cy="99"/></svg><div class="pay-calendar"><b data-pay-month>'+month+'</b><strong data-pay-date>'+date.getDate()+'</strong></div><input type="range" min="1" max="180" value="'+D+'" data-pay-range aria-label="Drag the calendar to choose payment days"></div><div class="pay-axis"><span>Order today</span><span>180 days</span></div><div class="pay-presets" role="group" aria-label="Payment days">'+[15,30,60,90].map(n=>'<button type="button" data-pay-preset="'+n+'" aria-pressed="'+(n===D)+'">Net '+n+'</button>').join('')+'</div><div class="pay-caption">Payment due <b data-pay-due>'+due+'</b></div></div>'+
      as([['guest','Regular customer'],['tag',s.who==='in'?'Logged-in customer':'Tagged wholesale']],s.view)+'<div class="cartbox net-invoice"><div class="invoice-heading"><b>'+(s.done&&eligible?'Sample order confirmed':'Sample order summary')+'</b><span>'+(eligible?'Pay later':'Pay at checkout')+'</span></div><div class="qrow">'+pic('mug')+'<span><b>Glazed Mug × 24</b></span><b>$480.00</b></div>'+line('Total','$480.00','tot')+(eligible?s.done?note('ok','Sample order created. Payment would be due by '+due+'.'):act('data-set="done:true"','Sample order, pay in '+D+' days'):'<button type="button" class="btn dark wide" data-toast="Demo only. No real checkout or order.">Checkout</button>')+'</div>'); },

  workspace: ['#654385','Payment terms','Invoice and due date'],
  hints: {'d:15':'15 days to pay','d:30':'30 days to pay','d:60':'60 days to pay','d:custom':'Enter your own term'},
  payPosition,
  motion({ store, changed }) {
    if(changed) $('.payment-lab',store)?.classList.add('pay-react');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Net Terms gives approved customers a way to place an order now and pay later."],
    ["setup", "d:30", {"d": 30}, "Let's put a due date on an invoice. Here's thirty days."],
    ["setup", "d:custom", {"d": "custom", "cus": 75}, "I'll use Custom and give this buyer seventy-five days instead."],
    ["setup", "who:tag", {"who": "tag"}, "Select customers with the wholesale tag."],
    ["setup", "save", {"view": "tag"}, "Save it. Here's the new pay later option."],
    ["result", "done:true", {"done": true}, "Place our sample order. The invoice gives Avery seventy-five days to pay."],
    ["result", "view:guest", {"view": "guest"}, "Now check out as a guest. That payment option is gone."],
    ["result", "-", {}, "Pick another term to see when the invoice comes due."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 5]. */
  at: [0, 4.502, 8.32, 11.598, 13.288, 16.027, 20.502, 24.447, 28.018],
  range: [0, 5]
};

export default register(feature);
