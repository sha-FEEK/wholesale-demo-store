import { register, field, line, note, pic, price, seg, two } from '@waio/core';

const feature = {
  id: 'pos', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/getting-started/subscription-plans#:~:text=Shopify%20POS', steps: () => [['c', 'Add the customer'], ['ap', 'Apply the discount']], win: s => s.c === 'sam' ? 'Sam has no wholesale tag, so the price stays the same.' : 'Wholesale price at the counter, done!', init: { c: '', ap: false }, on(s, k) { if (k === 'c') s.ap = false; },
  view(s) { const on = s.ap && s.c === 'avery';
    return two(field('Add the customer', seg('c', [['avery', 'Avery, tagged wholesale'], ['sam', 'Sam, no tag']], s.c)) + field('Apply the wholesale price', '<button type="button" class="btn red' + (s.c && !s.ap ? ' glow' : '') + '" data-set="ap:true"' + (s.c ? '' : ' disabled') + '>Apply Discount</button>'),
      '<div class="cartbox"><div class="qrow">' + pic('vase') + '<span><b>Stoneware Vase × 2</b></span>' + price(on ? 180 : 240, 240) + '</div>' + line('Total', on ? '$180.00' : '$240.00', 'tot') + '</div>' + (on ? note('ok', 'Cart prices updated successfully.') : s.ap ? note('info', 'Not eligible. This customer has no wholesale tag.') : ''), false); },

  workspace: ['#303952','Point of sale','Register receipt'],
  hints: {'c:avery':'Wholesale account','c:sam':'Retail account'},

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Shopify POS lets you apply a customer's wholesale discount at the register."],
    ["setup", "c:avery", {"c": "avery"}, "Let's try a sale. I'll select Avery so we can check the customer tag."],
    ["setup", "ap:true", {"ap": true}, "Click Apply. Two hundred and forty dollars just dropped to a hundred and eighty!"],
    ["setup", "c:sam", {"c": "sam", "ap": false}, "What if we pick Sam instead?"],
    ["setup", "ap:true", {"ap": true}, "Click Apply again. Sam pays full price."],
    ["result", "-", {}, "Now try another customer at the register."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 5.041, 9.297, 14.082, 16.219, 18.658, 21.68],
  range: [0, 4]
};

export default register(feature);
