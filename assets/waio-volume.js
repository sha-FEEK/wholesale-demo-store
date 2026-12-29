/* Price breaks, shared by the volume and individual volume pricing demos. */
import { $$$, IMG, P, esc, field, price } from '@waio/core';
const VOLUME = {
  colors: [['red','Red'],['blue','Blue'],['green','Green'],['black','Black']],
  OF: { a: [[5, 10], [10, 20], [15, 30]], b: [[5, 15], [10, 30], [15, 40]] }
};
const volumeKinds = [['pct','Percent off'], ['off','Price off'], ['fix','Fixed price']];
const volumePrice = s => s.item ? P[s.item].p : P.mug.p;
const tierMoney = value => Math.round((value + Number.EPSILON) * 100) / 100;
function tierPrice(base, kind, value) {
  if (!value) return base;
  if (kind === 'fix') return value;
  if (kind === 'off') return tierMoney(base - value);
  return tierMoney(base * (100-value) / 100);
}
function tierText(kind,value) {
  if (kind === 'fix') return $$$(value) + ' each';
  return (kind === 'off' ? $$$(value) : value+'%')+' off';
}
function volumePreset(s, offer) {
  const base = volumePrice(s);
  return VOLUME.OF[offer].map(([qty,percent])=>{
    const off = tierMoney(base * percent / 100);
    return [qty, s.m==='fix' ? tierMoney(base-off) : s.m==='off' ? off : percent];
  });
}
function readTiers(s) {
  const preset = volumePreset(s, s.o || 'a');
  return Array.from({length:s.rows},(_,index)=>{
    const i=index+1;
    return [s['q'+i] ?? preset[index]?.[0],s['p'+i] ?? preset[index]?.[1]];
  });
}
function tierProblem(s) {
  const tiers=readTiers(s);
  const base=volumePrice(s);
  for (let i=0;i<tiers.length;i++) {
    const [qty,value]=tiers[i];
    if(!Number.isInteger(qty)||qty<2||qty>999) return 'Enter a whole quantity from 2 to 999.';
    if(i && qty<=tiers[i-1][0]) return 'Use increasing quantities for the price breaks.';
    if(!Number.isFinite(value)||value<=0) return 'Enter a positive value for each price break.';
    if(s.m==='pct' && value>100) return 'Percent off cannot exceed 100%.';
    if(s.m!=='pct' && value>base) return 'Use an amount up to the original price of '+$$$(base)+'.';
  }
  return '';
}
function selectOffer(s,offer) {
  s.o=offer;
  s.rows=3;
  s.custom=false;
  for(let i=1;i<=5;i++){delete s['q'+i];delete s['p'+i];}
}
function volumeChange(s,k) {
  if(k==='o') selectOffer(s,s.o);
  if(k==='m') {
    if(!s.o)s.o='a';
    const tiers=readTiers({...s,m:s.lastKind||'pct'}),base=volumePrice(s);
    // Start with the same unit prices in the newly selected format.
    for(let i=1;i<=s.rows;i++){
      const amount=tiers[i-1][1];
      if(amount==null)continue;
      const unit=tierPrice(base,s.lastKind||'pct',amount);
      s['p'+i]=s.m==='pct'?tierMoney((base-unit)*100/base):s.m==='off'?tierMoney(base-unit):unit;
    }
    s.lastKind=s.m;
  }
  if(k==='rows'){
    if(!s.o)s.o='a';
    s.custom=true;
    if(s.rows>1 && !Object.hasOwn(s,'q'+s.rows)&&s.rows>3){
      const prev=readTiers(s)[s.rows-2];
      s['q'+s.rows]=Math.min(999,(prev[0]||0)+5);
      const price=volumePrice(s);
      s['p'+s.rows]=s.m==='fix'?tierMoney(prev[1]*.9):Math.min(s.m==='pct'?100:price,tierMoney((prev[1]||0)*1.1));
    }
  }
}
function loadTiers(s,rule) {
  selectOffer(s,rule?.o||'a');
  s.m=s.lastKind=rule?.m||'pct';
  if(!rule)return;
  s.rows=rule.t.length;
  s.custom=rule.custom;
  rule.t.forEach(([q,p],i)=>{s['q'+(i+1)]=q;s['p'+(i+1)]=p});
}
function volumeFields(s){
  const labels={pct:'Percent off',off:'Price off',fix:'Fixed price'};
  const base=volumePrice(s);
  const kind=s.m;
  const cash=kind!=='pct';
  const caption=kind==='pct'?'Percent off':kind==='off'?'Price off ($)':'Fixed price ($)';
  const choices=volumeKinds.map(([k,title])=>'<button type="button" data-set="m:'+k+'" aria-pressed="'+(kind===k)+'">'+title+'</button>').join('');
  const escField=(i,k,val,lab,unit,min,max,step)=>'<label class="vb-entry">'+
    (unit==='$'?'<span>$</span>':'')+'<input type="number" data-num="'+k+i+'" value="'+(val??'')+'" inputmode="'+(k==='q'?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" aria-label="Tier '+i+' '+lab+'" required>'+
    (unit==='%'?'<span>%</span>':'')+'</label>';
  const rows=readTiers(s).map(([qty,amt],n)=>{
    const i=n+1;
    return '<div class="break-row">'+escField(i,'q',qty,'minimum quantity','',2,999,1)+
      escField(i,'p',amt,labels[kind],cash?'$':'%',.01,cash?base:100,.01)+
      '<output data-tier="'+i+'">'+(amt>0&&amt<=(cash?base:100)?$$$(tierPrice(base,kind,amt)):'&mdash;')+'</output>'+
      '<button type="button" class="vb-delete" aria-label="Remove tier '+i+'" data-drop="'+i+'" '+(s.rows===1?'disabled':'')+'>&times;</button></div>';
  }).join('');
  const examples=['a','b'].map((k,i)=>'<button type="button" data-set="o:'+k+'" aria-pressed="'+(s.o===k&&!s.custom)+'">'+(i?'Larger savings':'Standard')+'</button>').join('');
  return '<div class="tiers-editor">'+field('Discount type','<div class="vb-kind" role="group" aria-label="Discount type">'+choices+'</div>')+
    field('Price breaks','<div class="vb-offers">'+examples+'</div>'+
     '<div class="break-row break-labels"><span>Buy at least</span><span>'+caption+'</span><span>Price each</span><span></span></div>'+rows+
     '<div class="vb-tools">'+(s.rows<5?'<button type="button" data-set="rows:'+(s.rows+1)+'">+ Add another tier</button>':'<small>5 tiers</small>')+
     '<span>Regular price: '+$$$(base)+'</span></div><div class="vb-error" role="alert" hidden></div>')+'</div>';
}
function volumeScope(s,individual){
  const buyer=s.view==='tag'?'wholesale':s.view==='vip'?'vip':'guest';
  const who=individual?s.group:null;
  const ledger=individual?s.rules[s.item+'|'+buyer]||{}:s.live;
  const stored=ledger[s.vc]||ledger.all;
  const match=(!individual||buyer===who)&&(s.lv==='product'||s.lv==='variant'&&s.c===s.vc);
  const valid=s.lv&&s.o&&!tierProblem(s);
  const active=match && valid?{m:s.m,o:s.o,t:readTiers(s)}:stored;
  const same=stored&&active&&stored.m===active.m&&JSON.stringify(stored.t)===JSON.stringify(active.t);
  return {active,match,same,stored,buyer};
}
function volumeDisplay(s,individual){
  const {active,match,stored,buyer}=volumeScope(s,individual);
  const base=volumePrice(s), id=s.item||'mug';
  const attached=active?.t||[],kind=active?.m||'pct';
  const qty=s.q||1;
  const unitAt=n=>tierPrice(base,kind,attached.findLast(([min])=>n>=min)?.[1]);
  const per=unitAt(qty);
  const best=attached.findLastIndex(([min])=>qty>=min);
  const total=tierMoney(per*qty),save=tierMoney(base*qty-total);
  const next=attached.find(([min])=>min>qty && unitAt(min)<per);
  const color=VOLUME.colors.find(([color])=>color===s.vc)?.[1]||'Red';
  const itemKey=id==='mug'&&s.vc!=='red'?'mug_'+s.vc:id;
  const swatch=id==='mug'?'<div class="sws">'+VOLUME.colors.map(([key,label])=>'<button class="swt '+key+'" type="button" data-set="vc:'+key+'" aria-label="'+label+'" aria-pressed="'+(key===s.vc)+'"></button>').join('')+'<span>'+color+'</span></div>':'';
  const product='<div class="vb-product"><img src="'+IMG[itemKey]+'" alt="'+esc(P[id].n)+'"><div class="vb-product-text"><h5>'+P[id].n+'</h5>'+price(per,base)+swatch+'</div><div class="vb-quantity"><b>Quantity</b><div class="vb-step">'+
    '<button type="button" data-add="q:-1" aria-label="Less" '+(qty<=1?'disabled':'')+'>&minus;</button>'+
    '<input type="number" inputmode="numeric" step="1" min="1" max="999" aria-label="Preview quantity" value="'+qty+'" data-vqty>'+
    '<button type="button" data-add="q:1" aria-label="More" '+(qty>=999?'disabled':'')+'>+</button></div></div></div>';
  const tiers=attached.length?'<div class="vb-tier-list"><div class="vb-list-top"><h5>Try a quantity</h5><span>Click a row to compare</span></div>'+
    [[1,0],...attached].map(([q,v],idx)=>{
      const until=attached[idx]?.[0]-1;
      const range=until?(q===until?q:q+' &ndash; '+until):q+'+';
      const desc=idx===0?'Regular price':kind==='fix'?'Fixed price':tierText(kind,v);
      const chosen=idx===best+1;
      return '<button type="button" class="vb-choice'+(chosen?' current':'')+'" data-set="q:'+q+'" aria-label="Preview '+q+' items" aria-pressed="'+chosen+'"><span>'+range+'</span><span>'+desc+'</span><b>'+$$$(unitAt(q))+'<small> each</small></b></button>';
    }).join('')+'</div>':'<div class="vb-empty">'+(individual&&s.group&&buyer!==s.group?'Choose the eligible customer to see this rule.':s.lv==='variant'&&s.c&&s.c!==s.vc?'Choose the '+s.c+' mug to see its price breaks.':'Choose a discount and set your first price break.')+'</div>';
  const shortfall=next?next[0]-qty:0;
  const suggestion=next?'Add '+shortfall+' more for '+$$$(unitAt(next[0]))+' each':attached.length?'Best available unit price':'Regular price';
  return product+tiers+'<div class="vb-total" aria-live="polite"><div><small>'+qty+' &times; '+$$$(per)+'</small><strong>Total '+$$$(total)+'</strong></div><div class="vb-result"><b>'+ (save>0?'You save '+$$$(save):'No discount yet')+'</b><span>'+suggestion+'</span></div></div>';
}
function refreshVolume(panel,input){
  const s=panel.s, mount=panel.view.querySelector('.vb-live');
  if(!mount)return;
  const msg=tierProblem(s);
  const error=panel.view.querySelector('.vb-error');
  if(error){error.textContent=msg;error.hidden=!msg}
  const save=panel.view.querySelector('[data-save]');
  if(save) save.disabled=!!msg;
  if(!msg){
    const note=panel.view.querySelector('.vb-mobile-tip');
    if(note)note.textContent='View order total';
    const old=mount.querySelector('.vb-product');
    const t=document.createElement('template');
    t.innerHTML=volumeDisplay(s,panel.id==='ivolume');
    if(input?.hasAttribute('data-vqty')&&old){
      const next=t.content.querySelector('.vb-product');
      old.querySelector('.price').replaceWith(next.querySelector('.price'));
      for(const key of ['-1','1'])old.querySelector('[data-add="q:'+key+'"]').disabled=next.querySelector('[data-add="q:'+key+'"]').disabled;
      next.remove();
    }
    if(!input?.hasAttribute('data-vqty'))mount.replaceChildren(t.content);
    else {
      const selection=t.content.querySelector('.vb-tier-list,.vb-empty');
      mount.querySelector('.vb-tier-list,.vb-empty')?.replaceWith(selection);
      mount.querySelector('.vb-total').replaceWith(t.content.querySelector('.vb-total'));
    }
    const summary=panel.view.querySelector('.yr span');
    if(summary&&panel.f.rule)summary.innerHTML=panel.f.rule(s)+'.';
  }
  const badge=panel.view.querySelector('.vb-rule-state');
  if(badge)badge.textContent=msg?'Check your tiers':panel.saved?'Saved':'Preview';
}


/* What the panel needs to keep the price breaks editor in sync. */
const kit = { volumePrice, tierMoney, tierPrice, readTiers, tierProblem, selectOffer, loadTiers, refreshVolume };

export { VOLUME, selectOffer, volumeChange, readTiers, tierProblem, tierText, volumeFields, volumeDisplay, kit };
