import { register, field, line, note, seg, two } from '@waio/core';

const feature = {
  id: 'create', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/orders/manual-and-draft-orders', steps: () => [['who', 'Add the customer'], ['done', 'Apply the discount']], win: s => s.who === 'sam' ? 'Sam has no wholesale tag, so the price stays the same.' : '$120 saved for your customer in two clicks!', init: { who: '', done: false }, on(s, k) { if (k === 'who') s.done = false; },
  view(s) { const on = s.done && s.who === 'avery';
    return two(field('Add the customer', seg('who', [['avery', 'Avery, tagged wholesale'], ['sam', 'Sam, no tag']], s.who)) + field('Apply the wholesale price', '<button type="button" class="btn red' + (s.who && !s.done ? ' glow' : '') + '" data-set="done:true"' + (s.who ? '' : ' disabled') + '>Apply Discount</button>'),
      '<div class="cartbox">' + line('Customer', s.who ? (s.who === 'sam' ? 'Sam Lee' : 'Avery Morgan') : 'Not added') + line('Stoneware Vase × 4', '$480.00') + line('Wholesale discount', on ? '−$120.00' : '$0.00', on ? 'good' : '') + line('Total', on ? '$360.00' : '$480.00', 'tot') + '</div>' + (on ? note('ok', 'Wholesale prices are applied.') : s.done ? note('info', 'Not eligible. This customer has no wholesale tag.') : ''), false); },

  workspace: ['#405891','Create a draft order','Draft order preview'],
  hints: {'who:avery':'Wholesale customer','who:sam':'Regular customer'},

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Create Wholesale Order brings a customer's wholesale discount into a draft order."],
    ["setup", "who:avery", {"who": "avery"}, "Imagine Avery calls to place an order. I'll pull up Avery's account,"],
    ["setup", "done:true", {"done": true}, "apply the discount, and check the total. Four hundred and eighty dollars drops to three sixty."],
    ["setup", "who:sam", {"who": "sam", "done": false}, "Here's Sam with exactly the same order."],
    ["setup", "done:true", {"done": true}, "Apply the rule. Sam pays full price."],
    ["result", "-", {}, "You can check the amount before sending the invoice."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 3.845, 7.845, 12.694, 15.205, 17.826, 21.461],
  range: [0, 4]
};

export default register(feature);
