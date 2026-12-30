import { register, P, card, field, ico, note, price, say, trio, two } from '@waio/core';

const feature = {
  id: 'csv', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/add-ons/bulk-import-export', steps: () => [['imp', 'Import the file'], ['pub', 'Publish the prices']], win: 'Your sample prices are published. Try another CSV.', init: { imp: false, pub: false, vase: '25%', mug: '15', candle: '-4' }, on(s, k) { if (P[k]) s.imp = s.pub = false; },
  read(v, r) { v = String(v).trim(); if (!/^(?:[0-9]+(?:\.[0-9]{1,2})?%?|-[0-9]+(?:\.[0-9]{1,2})?)$/.test(v)) return null; const n = Number(v.replace('%','')); if (v.endsWith('%')) return n<=100 ? r*(1-n/100):null; if(n<0) return -n<=r?r+n:null; return n<=r?n:null; },
  valid(s) { return ['vase','mug','candle'].every(id=>this.read(s[id],P[id].p)!==null); },
  view(s) { const R = ['vase', 'mug', 'candle'], valid=this.valid(s);
    return two(field('Sample CSV', '<div class="csv-scroll"><table class="csv"><thead><tr><th>Variant SKU</th><th>Variant Price</th><th>wholesale</th></tr></thead><tbody>' + R.map(id => '<tr><td>' + id.toUpperCase() + '-01</td><td>' + P[id].p + '</td><td>' + say(id, s[id], P[id].n + ' wholesale price') + '</td></tr>').join('') + '</tbody></table></div><small class="hint">SKUs are required. 25% = percent off. 15 = fixed price. -4 = $4 off. Use a customer tag as the price column. Import creates a new unpublished rule.</small><button type="button" class="link" data-download>Download sample CSV</button>'+(!valid?note('bad','Enter a valid price or discount for each product.') : '')) +
      field('Import the file', '<button type="button" class="btn' + (s.imp ? '' : ' red') + '" data-set="imp:true"'+(valid?'':' disabled')+'>' + (s.imp ? 'Unpublished rule imported' : 'Import sample file') + '</button>') + field('Go live', '<button type="button" class="btn red" data-set="pub:true"' + (s.imp && valid ? '' : ' disabled') + '>' + (s.pub ? 'Published' : 'Publish') + '</button>'),
      trio(id => card(id, price(s.pub ? this.read(s[id], P[id].p) : P[id].p, P[id].p))) + (s.pub ? note('ok', 'Sample prices published.') : s.imp ? note('info','Imported as a draft. Prices will change after Publish.') : ''), false); },

  workspace: ['#1d6a49','Import worksheet','Preview before publishing'],
  motion({ s, store, flash, Motion }) {
    Motion.add(store,'<div class="ml-file'+flash+'"><div class="ml-filepiece">'+ico('table')+'<strong>CSV</strong></div><div class="ml-fileflow"><i class="'+(s.imp?'done':'')+'"></i><span>Import</span><i class="'+(s.pub?'done':'')+'"></i><span>Publish</span></div><div class="ml-filepiece '+(s.pub?'published':'')+'">'+ico('store')+'<strong>'+(s.pub?'Live sample':'Store')+'</strong></div></div>');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "Bulk Import and Export moves your wholesale price list between your store and a spreadsheet. Let's bring in three prices."],
    ["setup", "imp:true", {"imp": true}, "Start with Import. Use each variant code to check the price in the draft."],
    ["setup", "pub:true", {"pub": true}, "Ready? Publish the list. All three prices are now active."],
    ["result", "-", {}, "The article shows you how to prepare the file and export your prices."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 2]. */
  at: [0, 6.932, 11.096, 15.032, 19.863],
  range: [0, 2]
};

export default register(feature);
