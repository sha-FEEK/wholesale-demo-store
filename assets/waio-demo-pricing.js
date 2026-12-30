import { register, $, $$, $$$, P, as, card, esc, field, num, price, seg, trio, two, w } from '@waio/core';

const feature = {
  id: 'pricing', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/getting-started/first-wholesale-pricing', rule: s => w({ in: 'Logged-in customers', guests: 'Guests', allc: 'All customers' }[s.who] || s.tag && 'Customers tagged ' + s.tag) + ' get ' + w(s.m === 'pct' ? s.pct + '% off' : s.m === 'off' ? '$' + s.off + ' off' : s.m === 'fix' && 'a $' + s.fix + ' price') + ' on ' + w(s.pr === 'all' ? 'all products' : s.pr === 'ceramics' ? 'the Ceramics collection' : s.pr && 'the ' + P[s.pr].n), init: { who: '', tag: '', pr: '', m: '', pct: 25, off: 5, fix: 5, view: 'guest', rules: {} }, show: s => ({ view: s.who === 'guests' ? 'guest' : s.who === 'in' ? 'in' : 'tag' }),
  steps: s => [['who', 'Choose the customers'], ...(s.who && s.who !== 'tag' ? [] : [['tag', 'Select the tag']]), ['pr', 'Select the products'], ['m', 'Choose the discount'], ['save', 'Click Save']], win: 'Well done! Your first wholesale price is live.',
  on(s, k) { if (s.m === 'fix') { if (!P[s.pr]) s.pr = 'mug'; if (k === 'm' || k === 'pr') s.fix = { mug: 5, vase: 90, candle: 10 }[s.pr]; } if (s.m === 'off') s.off = Math.min(s.off, this.top(s)); },
  top: s => (P[s.pr] ? P[s.pr].p : s.pr === 'ceramics' ? 20 : 6) - .01,
  apply(s) { const key = s.who === 'tag' ? s.tag : s.who; s.rules = {...s.rules, [key]: {who:s.who, tag:s.tag, pr:s.pr, m:s.m, pct:s.pct, off:s.off, fix:s.fix}}; },
  now(s, id) { const r = P[id].p, key = s.view === 'tag' ? 'wholesale' : s.view, matches = [s.rules[key === 'guest' ? 'guests' : key], key !== 'guest' && s.rules.in, s.rules.allc].filter(Boolean), x = matches.find(x=> x.pr === 'all' || x.pr === id || (x.pr === 'ceramics' && P[id].c === 'Ceramics')); if (!x) return r; return x.m === 'pct' ? r * (1 - x.pct / 100) : x.m === 'off' ? Math.max(0,r - x.off) : Math.min(r, x.fix); },
  view(s) { const ONE = [['mug', 'Glazed Mug'], ['vase', 'Stoneware Vase'], ['candle', 'Soy Candle']];
    return two(field('Customers', seg('who', [['tag', 'Customers with a tag'], ['in', 'All logged-in'], ['guests', 'Guests · Business'], ['allc', 'Everyone · Business']], s.who)) + (s.who && s.who !== 'tag' ? '' : field('Tag', seg('tag', [['wholesale', 'wholesale']], s.tag))) +
      field('Products', seg('pr', [['all', 'All products'], ['ceramics', 'One collection'], ...ONE], s.pr)) +
      field('Discount', '<div class="' + (s.m ? 'slim' : '') + '">' + seg('m', [['pct', 'Percent off'], ['off', 'Price off'], ['fix', 'Fixed price']], s.m) + '</div>' + (s.m ? '<div class="val">' + (s.m === 'pct' ? num('pct', s.pct, 1, 90, '%') : s.m === 'off' ? num('off', s.off, 1, this.top(s), '$ off') : '<small class="vl">Which product?</small><div class="duo">' + seg('pr', ONE, s.pr).replace(/data-set/g, 'data-k="m" data-set') + '</div><label class="each"><span>Price for each ' + P[s.pr].n + '<small>Regular price ' + $$$(P[s.pr].p) + '</small></span>' + num('fix', s.fix, 1, P[s.pr].p - 1, '$').replace(/label/g, 'span') + '</label>') + '</div>' : '')),
      as([['guest','Guest'],['tag','Logged in<span class="buyer-tag-label">Wholesale tag</span>'], ...((s.who === 'in' || s.rules.in || s.view === 'in') ? [['in', 'Logged in<span class="buyer-tag-label">No tag</span>']] : [])], s.view) + (Object.keys(s.rules).length ? '<div class="saved-rules">' + Object.entries(s.rules).map(([k,r])=>'<span class="chip okc">'+esc(({allc:'Everyone',guests:'Guests',in:'Logged-in'})[k]||k)+': '+(r.m==='pct'?r.pct+'% off':r.m==='off'?'$'+r.off+' off':'$'+r.fix+' fixed')+'</span>').join(' ')+'<button type="button" class="link" data-newrule>+ Add another customer rule</button></div>' : '') + trio(id => { const n = this.now(s, id), r = P[id].p; return card(id, price(n, r), n < r ? 'Save ' + $$$(r - n) : ''); })); },

  workspace: ['#ab361e','Customer pricing','Shopper view'],
  motion({ s, store, prev, changed, flash, Motion }) {
    const note = (text, tone='') => '<span class="ml-status '+tone+'">'+text+'</span>';
    const selected = {guest:'Retail',tag:'Wholesale',in:'Logged-in'}[s.view] || 'Retail';
      const base = ['vase','mug','candle'].reduce((n,k)=>n+P[k].p,0);
      const now = ['vase','mug','candle'].reduce((n,k)=>n+this.now(s,k),0);
      const saving = base-now;
      const a = $('.as',store);
      a?.insertAdjacentHTML('afterend','<div class="ml-pricebar'+flash+'">'+Motion.badge('user','Viewing as '+selected, saving>0)+'<div><small>Basket of 3 products</small><strong>'+$$$(now)+'</strong>'+(saving>0?'<s>'+$$$(base)+'</s>':'')+'</div>'+note(saving>0?'Save '+$$$(saving):'Regular prices',saving>0?'good':'')+'</div>');
      $$('.prod',store).forEach((el,i)=>{const k=['vase','mug','candle'][i];if(!k)return;el.style.setProperty('--ix',i);if(changed&&prev&&this.now(prev.s,k)!==this.now(s,k))el.classList.add('ml-reprice');});
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Wholesale Pricing gives your trade customers a discount as soon as they sign in."],
    ["setup", "who:tag", {"who": "tag"}, "Let's see it in action."],
    ["setup", "tag:wholesale", {"tag": "wholesale"}, "I'll pick buyers tagged wholesale,"],
    ["setup", "pr:all", {"pr": "all"}, "include every product,"],
    ["setup", "m:pct", {"m": "pct"}, "and take twenty-five percent off."],
    ["setup", "save", {"view": "tag"}, "Now I'll save it. Watch the vase."],
    ["result", "-", {}, "A hundred and twenty dollars just became ninety."],
    ["result", "view:guest", {"view": "guest"}, "The guest still sees the regular price."],
    ["setup", "m:off", {"m": "off", "off": 5, "view": "tag"}, "What if you want a dollar discount? Take five dollars off instead."],
    ["setup", "m:fix", {"m": "fix", "pr": "mug", "fix": 5}, "Or choose the mug and give it a fixed price."],
    ["setup", "save", {"view": "tag"}, "I'll save that."],
    ["result", "-", {}, "Now compare what each buyer pays for that mug."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 7]. */
  at: [0, 4.429, 6.128, 7.854, 8.731, 10.913, 13.196, 15.689, 18.128, 22.228, 25.589, 26.566, 29.982],
  range: [0, 7]
};

export default register(feature);
