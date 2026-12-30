import { register, field, seg, two } from '@waio/core';

const feature = {
  id: 'stats', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/getting-started/subscription-plans#:~:text=Analytics', steps: () => [['d','Choose 30 or 60 days']], win: 'Compare wholesale sales across the two date ranges.', init: { d: 30 },
  view(s) { const k = { 30: [24, 11520, 7], 60: [46, 21160, 13] }[s.d], f = v => '$' + v.toLocaleString('en-US');
    return two(field('Show the last', seg('d', [[30, '30 days'], [60, '60 days']], s.d)), '<div class="stats">' + [['Wholesale orders', k[0]], ['Order amount', f(k[1])], ['Average order', f(Math.round(k[1] / k[0]))], ['Approved customers', k[2]]].map(x => '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>').join('') + '</div><small>Sample numbers.</small>', false); },

  workspace: ['#275a91','Reporting period','Wholesale performance'],
  motion({ s, store, flash, Motion }) {
    const vals=s.d===60?[46,13]:[24,7];Motion.add(store,'<div class="ml-chart'+flash+'"><div><span>Wholesale orders</span><i style="--value:'+vals[0]/46*100+'%"></i><b>'+vals[0]+'</b></div><div><span>Approved buyers</span><i style="--value:'+vals[1]/46*100+'%"></i><b>'+vals[1]+'</b></div></div>');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Analytics shows you what your wholesale buyers spend and how often they order."],
    ["setup", "d:30", {"d": 30}, "Let's take a look. I'll select thirty days to see order count, sales and average order value."],
    ["setup", "d:60", {"d": 60}, "Switch to sixty days and watch all three figures update."],
    ["result", "-", {}, "These are sample figures. Try comparing the two periods."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 2]. */
  at: [0, 4.712, 10.201, 13.753, 17.315],
  range: [0, 2]
};

export default register(feature);
