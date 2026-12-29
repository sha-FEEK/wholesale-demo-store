import { register, field, seg, two, w } from '@waio/core';
import { VOLUME, kit, readTiers, tierProblem, tierText, volumeChange, volumeDisplay, volumeFields } from '@waio/volume';

const feature = {
  id: 'volume', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/volume-pricing/first-volume-pricing', rule: s => 'Buy ' + (s.o ? readTiers(s)[0][0] : 5) + ' of the ' + w(s.lv === 'product' ? 'mug, any color' : s.c && s.c + ' mug') + ' and get ' + w(s.o && tierText(s.m,readTiers(s)[0][1])), init: { lv: '', c: '', o: '', m:'pct',lastKind:'pct',rows:3,custom:false,live: {}, vc: 'red', q: 1, mix: 0 }, show: { q: 5 },
  steps: s => [['lv', 'Pick a product or variant'], ...(s.lv === 'variant' ? [['c', 'Select a color']] : []), ['m', 'Choose a discount'], ['o', 'Set a minimum quantity and discount'], ['save', 'Click Save']], win: s => s.lv === 'variant' ? 'The ' + s.c + ' mug has its own offer. Pick another color and add one more!' : 'Great offer! Now change the quantity and watch the price.',
  on:volumeChange,
  tiers:readTiers,
  validate:tierProblem,
  apply(s) { const v = { m:s.m, custom:s.custom, o: s.o, t: this.tiers(s) }; s.live = s.lv === 'variant' ? { ...Object.fromEntries(Object.entries(s.live).filter(([k])=>k!=="all")), [s.c]: v } : { all: v }; },
  view(s) { const C=VOLUME.colors;
    return two(field('Apply to', seg('lv', [['product', 'Full product'], ['variant', 'One variant']], s.lv)) + (s.lv === 'variant' ? field('Color', seg('c', C, s.c)) : '') +
      volumeFields(s),
      '<div class="vb-live">'+volumeDisplay(s,false)+'</div>'); },

  workspace: ['#11624e','Quantity pricing','Store preview'],
  kit,
  motion() {
    /* The price breaks are redrawn on every change, so there is nothing extra to animate. */
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Volume Pricing lowers the price per item as your customer buys more."],
    ["setup", "lv:product", {"lv": "product"}, "Watch the unit price as we add more mugs. We'll count all colors together."],
    ["setup", "o:a", {"o": "a", "m": "pct"}, "Here's the offer. Buy five mugs and get ten percent off."],
    ["setup", "save", {"q": 5}, "Save the rule. Five mugs come to ninety dollars."],
    ["result", "add:q:1", {"q": 10}, "How about ten? That's sixteen dollars each!"],
    ["result", "add:q:1", {"q": 15}, "At fifteen, you're paying just fourteen a mug."],
    ["setup", "lv:variant", {"lv": "variant", "o": "", "live": {}, "q": 1}, "Maybe it's only the blue mugs you want to move. Switch to one variant."],
    ["setup", "c:blue", {"c": "blue", "vc": "blue"}, "Choose blue"],
    ["setup", "o:b", {"o": "b", "m": "pct"}, "and pick the bigger discount."],
    ["setup", "save", {"q": 5}, "Save that and take a look at the total."],
    ["result", "vc:red", {"vc": "red"}, "Now try red."],
    ["result", "-", {}, "Back to full price, because this offer is for blue."],
    ["setup", "lv:product", {"lv": "product", "c": "", "vc": "red", "o": "a", "q": 1, "m": "pct"}, "Let's bring all the colors back."],
    ["setup", "m:off", {"m": "off"}, "You can also take a set amount off every mug with Price Off."],
    ["setup", "save", {"q": 10}, "Save and compare the total for ten."],
    ["setup", "m:fix", {"m": "fix"}, "Or set the price itself. I'll enter fifteen dollars."],
    ["setup", "save", {"q": 5, "p1": 15}, "One more save,"],
    ["result", "-", {}, "and a set of five comes to seventy-five dollars."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 5]. */
  at: [0, 3.89, 8.119, 12.082, 14.694, 17.233, 20.137, 24.95, 25.89, 27.68, 30.338, 31.616, 34.137, 36.776, 41.215, 43.598, 46.475, 47.543, 50.749],
  range: [0, 5]
};

export default register(feature);
