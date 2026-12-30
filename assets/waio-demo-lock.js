import { register, $$, IDS, P, SAVED, as, card, field, ico, note, price, seg, two, w } from '@waio/core';

const feature = {
  id: 'lock', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/add-ons/manage-lock', rule: s => 'Only ' + w(s.who === 'in' ? 'logged-in customers' : s.who && 'tagged wholesale') + ' can see the ' + w(s.it === 'coll' ? 'Home collection' : s.it === 'store' ? 'whole store' : s.it && P[s.it].n), init: { it: '', who: '', view: 'guest' }, show: { view: 'guest' },
  steps: () => [['it', 'Choose what to lock'], ['who', 'Choose who can see it'], ['save', 'Click Save']], win: s => 'Locked! Now switch to ' + (s.who === 'in' ? 'Logged-in customer' : 'Tagged wholesale') + ' and see the difference.',
  view(s) { const lk = SAVED && s.it, L = !lk ? [] : s.it === 'coll' ? ['towel', 'candle'] : s.it === 'store' ? IDS : [s.it], ids = IDS.filter(id => !(L.includes(id) && s.view === 'guest')), w = s.who === 'in' ? 'Logged-in customer' : 'Tagged wholesale';
    return two(field('What to lock', seg('it', [['candle', 'Soy Candle'], ['vase', 'Stoneware Vase'], ['coll', 'Home collection'], ['store', 'Whole store']], s.it)) + field('Who can see it?', seg('who', [['tag', 'Tagged wholesale'], ['in', 'All logged-in']], s.who)),
      as([['guest', 'Regular customer'], ['tag', w]], s.view) + (ids.length ? '<div class="grid four">' + ids.map(id => card(id, price(P[id].p, 0), L.includes(id) ? 'Only for ' + (s.who === 'in' ? 'members' : 'wholesale') : '')).join('') + '</div>' : '<div class="cartbox shutstore">' + ico('lock') + '<h5>This store is for approved customers</h5><small>Please log in or request an account.</small></div>') + (lk && ids.length ? note(s.view === 'tag' ? 'ok' : 'info', s.view === 'tag' ? 'This customer sees all 4 products.' : 'This customer sees only ' + ids.length + ' products.') : '')); },

  workspace: ['#6b4b89','Access rules','Catalog visibility'],
  hints: {'it:candle':'One product','it:vase':'One product','it:collection':'All items in a collection','it:store':'Every product and page'},
  motion({ saved, store, flash, Motion }) {
    const hidden = saved && $$('.prod', store).length < 4;
    Motion.add(store, '<div class="ml-access ' + (hidden ? 'locked' : 'unlocked') + flash + '"><div class="ml-lock-orb">' + ico(hidden ? 'lock' : 'eye') + '</div><div><strong>' + (hidden ? 'Restricted storefront' : 'Storefront is visible') + '</strong><small>' + (hidden ? 'Restricted products are removed from this view' : 'This buyer can browse available products') + '</small></div><div class="ml-aperture"><i></i><i></i><i></i></div></div>', '.as, .yr, .hd');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Manage Lock lets you reserve products for a particular group of buyers."],
    ["setup", "it:candle", {"it": "candle"}, "Let's try it with this candle."],
    ["setup", "who:tag", {"who": "tag"}, "I'll give access to buyers tagged wholesale"],
    ["setup", "save", {"view": "guest"}, "and save. Guests can see three products."],
    ["result", "view:tag", {"view": "tag"}, "Now switch to Wholesale. There's the candle!"],
    ["setup", "it:store", {"it": "store"}, "You can use the same rule for your whole store."],
    ["setup", "save", {"view": "guest"}, "Save it and check the guest view."],
    ["result", "-", {}, "You can also lock a collection."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 4.32, 6.429, 8.968, 10.822, 13.653, 17.242, 19.132, 21.982],
  range: [0, 4]
};

export default register(feature);
