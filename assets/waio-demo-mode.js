import { register, as, field, pic, price, seg, two } from '@waio/core';

const feature = {
  id: 'mode', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/getting-started/test-mode', steps: () => [['live', 'Start in Test Mode'], ['view', 'Check your own preview'], ['go', 'Go live']], win: 'You are live! Your customers see the new prices.', init: { live: '', view: 'shop' },
  view(s) { const on = s.live === true || s.view === 'you';
    return two(field('Choose the mode', seg('live', [['false', 'Test Mode'], ['true', 'Live Mode']], s.live).replace('data-set="live:true"', 'data-set="live:true" data-k="go"')),
      as([['you', 'Your preview'], ['shop', 'Your customers']], s.view) + '<div class="pdp">' + pic('vase') + '<div><h5>Stoneware Vase</h5>' + (on ? price(90, 120) : price(120, 120)) + '<small>' + (on ? 'Wholesale price' : 'Retail price') + '</small></div></div>'); },

  workspace: ['#1d5c44','App visibility','Storefront preview'],
  hints: {'live:false':'Preview changes in your own session','live:true':'Show eligible buyers their prices'},
  motion({ s, store, flash, Motion }) {
    Motion.add(store,'<div class="ml-mode '+(s.live?'live':'test')+flash+'"><i></i><strong>'+(s.live?'Live mode':'Test mode')+'</strong><span>'+(s.live?'Customers can see the pricing':'Preview before going live')+'</span></div>');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "App Mode gives you a private preview of new prices before you go live."],
    ["setup", "live:false", {"live": false}, "Want to test a discount without changing what shoppers see? Start in Test Mode."],
    ["result", "view:you", {"view": "you"}, "Open your own preview. There's the ninety dollar wholesale price!"],
    ["setup", "live:true", {"live": true, "view": "shop"}, "Ready to share it? Switch to Live Mode and eligible buyers get that price."],
    ["result", "-", {}, "You can go back to testing when you work on your next change."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 3]. */
  at: [0, 4.986, 9.452, 12.868, 17.644, 22.457],
  range: [0, 3]
};

export default register(feature);
