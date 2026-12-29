import { register, SAVED, as, field, pic, price, seg, two, w } from '@waio/core';

const feature = {
  id: 'vat', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/taxes/vat-excluded-prices', show: { view: 'tag' }, steps: () => [['ex', 'Choose the wholesale price'], ['save', 'Click Save']], win: 'Good job! Compare both customers now.', rule: s => 'Wholesale customers see prices ' + w(s.ex === '' ? '' : s.ex ? 'without VAT' : 'with VAT'), init: { ex: '', view: 'guest' },
  view(s) { const w = s.view === 'tag';
    return two(field('Wholesale prices', seg('ex', [['true', 'Without VAT'], ['false', 'With VAT']], s.ex)),
      as([['guest', 'Regular customer'], ['tag', 'Wholesale buyer']], s.view) + '<div class="pdp">' + pic('vase') + '<div><h5>Stoneware Vase</h5>' + (w ? price(SAVED && s.ex ? 75 : 90, 0) : price(120, 0)) + '<small>' + (w && SAVED && s.ex ? 'Without VAT' : 'VAT included') + '</small></div></div>'); },

  workspace: ['#3a6267','Tax display','Product price'],
  hints: {'ex:true':'Remove included tax for this buyer','ex:false':'Keep tax in the price'},

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "VAT display settings control whether buyers see tax included in the price or listed separately."],
    ["setup", "ex:true", {"ex": true}, "Compare the same item with me. I'll show wholesale buyers the price before tax."],
    ["setup", "save", {"view": "tag"}, "Once I save, that's seventy-five dollars before tax."],
    ["result", "view:guest", {"view": "guest"}, "Here's the guest view. The retail price includes tax at a hundred and twenty dollars."],
    ["setup", "ex:false", {"ex": false, "view": "tag"}, "Now let's include tax for wholesale buyers too."],
    ["setup", "save", {"view": "tag"}, "Save the setting. See the updated amount?"],
    ["result", "-", {}, "Choose the display that fits the way your customers shop."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 3]. */
  at: [0, 6, 10.192, 13.37, 18.247, 21.279, 24.009, 27.187],
  range: [0, 3]
};

export default register(feature);
