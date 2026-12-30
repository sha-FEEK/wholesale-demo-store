import { register, $, P, SAVED, as, calm, card, esc, field, ico, price, say, seg, trio, two, w } from '@waio/core';

const feature = {
  id: 'login', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/add-ons/login-to-view-price', rule: s => 'Only ' + w(s.on === 'in' ? 'logged-in customers' : s.on && 'customers tagged wholesale') + ' see prices, and guests see ' + w(s.tx && '“' + esc(feature.text(s)) + '”'), init: { on: '', tx: '', own: 'Log in to view price', view: 'guest' }, show: { view: 'guest' },
  steps: () => [['on', 'Choose who can see prices'], ['tx', 'Choose the text'], ['save', 'Click Save']], win: 'Nice! Prices are private. Click Logged in to see them again.', text: s => s.tx === 'c' ? 'Contact us for price' : s.tx === 'my' ? s.own : 'Log in to view price',
  view(s) { const t = !SAVED || s.view === 'tag' || (s.view === 'in' && s.on === 'in') ? '' : s.view === 'guest' ? this.text(s) : 'Contact us to view price';
    const left=SAVED?this.text(s):'', pos=s.compare??(s.view==='guest'?100:s.view==='tag'||(s.view==='in'&&s.on==='in')?0:100);
    const guestLayer=trio(id=>card(id,left?'<span class="hidden">'+esc(left)+'</span>':price(P[id].p,0)));
    const memberLayer=trio(id=>card(id,price(P[id].p,0)));
    return two(field('Who can see prices?',seg('on',[['in','All logged-in'],['tag','Tagged wholesale']],s.on))+field('Text guests will see',seg('tx',[['l','Log in to view price'],['c','Contact us for price'],['my','Write your own']],s.tx)+(s.tx==='my'?'<div class="val">'+say('own',s.own,'Your text')+'</div>':'')),
      '<div class="access-compare" style="--reveal:'+pos+'%"><div class="compare-layer compare-member"><div class="compare-label">'+ico('user')+' Eligible buyer</div>'+memberLayer+'</div><div class="compare-layer compare-guest"><div class="compare-label">'+ico('lock')+' Guest</div>'+guestLayer+'</div><span class="compare-seam"></span><input class="compare-range" type="range" min="0" max="100" value="'+pos+'" data-compare aria-label="Drag to compare guest and eligible buyer views"></div><div class="compare-help"><span>Guest</span><b>Drag to reveal prices</b><span>Eligible buyer</span></div>'+as([['guest','Guest'],['in','Logged in'],...(s.on==='tag'?[['tag','Wholesale tag']]:[])],s.view)+'<div class="access-current '+(t?'locked':'unlocked')+'">'+ico(t?'lock':'eye')+'<span>'+ (t?esc(t):'Prices visible to this customer')+'</span></div>'); },

  workspace: ['#3c5689','Price visibility','Guest and buyer comparison'],
  hints: {'on:in':'Any signed-in account','on:tag':'Approved accounts with this tag'},
  motion({ s, store, prev, changed }) {
    const comp=$('.access-compare',store);if(comp&&changed&&!calm){comp.style.setProperty('--before-reveal',(prev.s.compare??(prev.s.view==='guest'?100:0))+'%');comp.classList.add('compare-moving');}
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Login to View Prices keeps your catalog open to everyone and your prices private."],
    ["setup", "on:in", {"on": "in"}, "Let's look at the store from both sides. I'll allow signed-in customers to see prices"],
    ["setup", "tx:l", {"tx": "l"}, "and choose a login message for everyone else."],
    ["setup", "save", {"view": "guest"}, "Save that. Right under the vase, guests now have a link to sign in."],
    ["result", "view:in", {"view": "in"}, "Click Logged in. There's the price!"],
    ["setup", "on:tag", {"on": "tag", "view": "in"}, "Suppose signing in is only the first step. Choose the wholesale tag."],
    ["setup", "save", {"view": "in"}, "Save again. This customer has an account and still can't see the price."],
    ["result", "view:tag", {"view": "tag"}, "Give them the wholesale tag, and there it is."],
    ["result", "-", {}, "Move the divider to compare the same product side by side."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 5.068, 9.58, 12.575, 16.977, 19.233, 23.489, 27.881, 30.904, 34.63],
  range: [0, 4]
};

export default register(feature);
