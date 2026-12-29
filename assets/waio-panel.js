/* A feature panel: try it by hand, or press play. */
import { $, $$, $$$, BARS, P, TRI, X, by, calm, cast, esc, ico, setContext, toast } from '@waio/core';
import { clock, muted, setMuted, sound, speed } from '@waio/player';

/* a click on a control finishes the setup step with the same key */
const KEY = { 'st:wait': 'wait', 'st:ok': 'ok', 'live:true': 'go' }, keyOf = at => KEY[at] || at.replace(/^add:/, '').split(':')[0];
let DOWN = false; addEventListener('pointerdown', () => { DOWN = true; }, true); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => setTimeout(() => { DOWN = false; }, 30), true));
let live = null; // the only panel that may play
function sampleState(f) {
  const s=structuredClone(f.init), lesson=f.lesson, save=lesson.findIndex(x=>x[1]==='save');
  let saved=save>=0, did=[];
  if(saved){
    for(let i=0;i<=save;i++) Object.assign(s,structuredClone(lesson[i][2]));
    if(f.id==='volume')s.q=5;
    if(f.id==='ivolume')s.q=5;
    if(f.apply)f.apply(s);
    did=f.steps(s).slice(0,f.steps(s).findIndex(x=>x[0]==='save')+1).map(x=>x[0]);
  }else if(f.id==='signup'){s.mode='manual';s.published=true;did=['mode','published'];}
  else if(f.id==='create'){s.who='avery';did=['who'];}
  else if(f.id==='pos'){s.c='avery';did=['c'];}
  else if(f.id==='mode'){s.live=false;did=['live'];}
  if(f.id==='net'){s.d=30;s.view='tag';}
  if(f.id==='pricing')s.view='guest';if(f.id==='login')s.compare=33;
  return {s,saved,did,edit:null};
}
function missingSetting(f,s){
  const steps=f.steps(s),idx=steps.findIndex(x=>x[0]==='save');
  if(idx<0)return null;
  return steps.slice(0,idx).find(([k])=>Object.hasOwn(s,k)&&(s[k]===''||s[k]==null));
}
/* Scroll only when the target lies outside the available viewport. */
function cameraDelta(rect, top, bottom) {
  const height=Math.max(40,bottom-top);
  const fits=rect.height<=height;
  if(rect.top>=top && (fits?rect.bottom<=bottom:rect.top<top+height*.65))return 0;
  const desired=top+Math.max(8,(height-Math.min(rect.height,height))*.33);
  return rect.top-desired;
}

const secs = (id, detail = false) => { const f = by(id); return Math.round(detail ? f.at.at(-1) : f.at[f.range[1] + 1]); };
/* Motion is a result of the actual demo state, not a separate simulation. Each feature describes its own in motion(). */
const Motion = {
  add(store, html, after = '.yr, .hd') {
    const anchors = [...store.querySelectorAll(after)];
    const anchor = anchors.findLast(e => e.parentElement === store);
    if (anchor) anchor.insertAdjacentHTML('afterend', html);
    else store.insertAdjacentHTML('afterbegin', html);
  },
  metric(label, value, extra='') {
    return '<div class="ml-metric '+extra+'"><small>'+label+'</small><strong>'+value+'</strong></div>';
  },
  badge(icon, text, active) {
    return '<div class="ml-badge '+(active?'yes':'')+'">'+ico(icon)+'<span>'+text+'</span></div>';
  },
  gate(store, { current, target, ok, desc, offer, flash }) {
    if (!(target > 0)) return;
    this.add(store, '<div class="ml-gate ' + (ok ? 'open' : 'closed') + flash + '"><div class="ml-gate-top">' + ico(ok ? 'bolt' : 'lock') + '<strong>' + (offer ? (ok ? 'Offer unlocked' : 'Offer threshold') : (ok ? 'Rule satisfied' : 'Rule not yet satisfied')) + '</strong><small>' + esc(desc) + '</small></div><div class="ml-meter"><i style="width:' + Math.min(100, Math.max(0, current / target * 100)) + '%"></i></div></div>');
  },
  update(panel) {
    const s = panel.s, f = panel.f, id = panel.id, saved = panel.saved, root = panel.view, store = $('.store', root);
    if (!store) return;
    const prev = panel.motionState && panel.motionState.id === id ? panel.motionState : null;
    const stamp = JSON.stringify([s, saved]), changed = !!prev && prev.stamp !== stamp;
    panel.motionState = { id, stamp, s: structuredClone(s), saved };
    if (f.motion) f.motion({ s, saved, store, root, prev, changed, flash: changed && !calm ? ' ml-react' : '', Motion });
    else if (changed) {
      /* Smaller checkout features use a receipt-like response, not a generic looping banner. */
      $$('.cartbox .line.tot,.pdp .price,.prod .price,.note', store).forEach((e, i) => { e.classList.add('ml-receipt-change'); e.style.setProperty('--ix', i); });
    }
  }
};

function styleWorkspace(panel){
  const card=panel.root;
  const conf=panel.f.workspace;
  if(!conf)return;
  card.style.setProperty('--merchant-accent',conf[0]);
  const setup=card.querySelector('.rule .hd h4'),preview=card.querySelector('.store .hd h4');
  if(setup)setup.textContent=conf[1];
  if(preview)preview.textContent=conf[2];
  card.classList.add('workspace-ui');
  card.querySelectorAll('.rule-content>.field').forEach(f=>{
    const first=f.querySelector('button[data-set],input[data-num],input[data-text],button[data-k]');
    if(first)f.dataset.pick=(first.dataset.set||first.dataset.num||first.dataset.text||first.dataset.k||'').split(':')[0];
  });
  if(panel.id==='volume'||panel.id==='ivolume'){
    const badge=card.querySelector('.vb-rule-state');
    if(badge)badge.textContent=panel.saved?'Saved':'Live preview';
    card.querySelectorAll('.vb-entry input').forEach(e=>e.setAttribute('autocomplete','off'));
    const chosen=card.querySelector('.vb-choice.current');
    if(chosen)chosen.title='This price applies to the whole quantity';
  }
  if(panel.id==='stats'){
    const years=card.querySelectorAll('[data-set^="d:"]');
    years.forEach(b=>b.title='Refresh the chart for the last '+b.dataset.set.slice(2)+' days');
  }
  if(panel.id==='mode'){
    const chosen=card.querySelector('[data-set^="live:"][aria-pressed=true]');
    if(chosen)card.dataset.liveMode=chosen.dataset.set==='live:true'?'on':'off';
  }

  // Keep the original interactive controls so demos, keyboard focus and setup steps still target the same elements.
  if(live===panel)return;
  const side=card.querySelector('.rule .rule-content');
  if(!side)return;
  if(panel.id==='volume'||panel.id==='ivolume'){
    const marker=card.querySelector('.vb-live');
    const err=panel.f.kit.tierProblem(panel.s);
    const saved=card.querySelector('[data-save]');
    if(err&&saved)saved.disabled=true;
    if(marker&&panel.id==='volume'&&!card.querySelector('.vb-jump')){
      const down=document.createElement('button');
      down.className='vb-jump';down.type='button';down.setAttribute('data-jump-store','');
      down.textContent='View live total';
      down.addEventListener('click',e=>{
        e.stopPropagation();
        const label=card.querySelector('.store .hd');
        card.querySelector('.store').scrollIntoView({block:'start',behavior:calm?'instant':'smooth'});
        label?.setAttribute('tabindex','-1');label?.focus({preventScroll:true});
      });
      card.querySelector('.rule .hd')?.insertBefore(down,card.querySelector('.reset'));
    }
  }
  const hints=panel.f.hints;
  if(hints){
    for(const choice of side.querySelectorAll('button[data-set]')){
      const hint=hints[choice.dataset.set];
      if(!hint)continue;
      const label=choice.querySelector('span.l')||choice.querySelector('span:not(.svg)');
      if(!label||label.querySelector('.mw-hint'))continue;
      const detail=document.createElement('small');
      detail.className='mw-hint';
      detail.textContent=hint;
      label.append(detail);
      choice.classList.add('mw-option');
    }
  }
  if(panel.id==='quick'){
    const list=card.querySelector('.qtable');
    if(list)list.setAttribute('aria-label','Select product quantities for this order');
  }
  if(panel.id==='stats'){
    const chart=card.querySelector('.ml-chart');
    if(chart)chart.setAttribute('aria-live','polite');
  }
  if(panel.id==='csv'){
    const table=side.querySelector('.csv');
    if(table) table.setAttribute('aria-label','CSV sample - edit the wholesale column before importing');
  }
  if(panel.id==='mode'){
    const tag=card.querySelector('.yr');
    if(tag)tag.setAttribute('aria-live','polite');
  }

}

class Panel {
  constructor(root, id) {
    this.root = root; root.className = 'panel'; this.expanded = false; this.btns = []; this.memory = new Map();
    root.innerHTML = '<div class="stage"><div class="view"></div><svg class="cur" viewBox="0 0 28 28" hidden aria-hidden="true"><path d="M5 3l17 9.5-7.4 2.1L11 22z" fill="#1a1a1a" stroke="#fff" stroke-width="1.8"/></svg><div class="big" hidden></div></div><div class="ask"></div>';
    const strip = document.createElement('div'); strip.className = 'strip'; strip.hidden = true; root.before(strip);
    strip.innerHTML = '<div class="ctl"><button type="button" data-c="play" class="main"></button><button type="button" data-c="next" aria-label="Next step">Next step</button><span class="playtime" aria-hidden="true">0:00</span><div class="spd" role="group" aria-label="Playback speed">' + [1, 1.5, 1.75, 2].map(n => '<button type="button" data-c="x' + n + '">' + n + 'x</button>').join('') + '</div><select class="rate-select" aria-label="Playback speed"><option value="1">1x</option><option value="1.5">1.5x</option><option value="1.75">1.75x</option><option value="2">2x</option></select><button type="button" data-c="mute" class="ic"></button><button type="button" data-c="stop" class="skp" aria-label="Skip demo and try it yourself"><b>Skip demo</b>' + X + '</button></div><div class="voice-progress" aria-hidden="true"><i></i></div>';
    this.guide = document.createElement('div'); this.guide.className = 'guide';
    this.demoLine=document.createElement('div');
    this.demoLine.className='demo-line';this.demoLine.hidden=true;
    this.demoLine.innerHTML='<b></b><span></span>';
    strip.before(this.demoLine); strip.before(this.guide);
    this.guide.onclick=e=>{if(e.target.closest('button')?.dataset.g==='try')this.tryStep();};
    this.view = $('.view', root); this.stage = $('.stage', root); this.strip = strip; this.cur = $('.cur', root); this.big = $('.big', root);
    // A merchant can take over at any moment. Never intercept or suppress their action.
    this.stage.addEventListener('click',e=>{
      const control=e.target.closest('button,input,select,textarea,a');if(live!==this||!control)return;
      const result=!!control.closest('.store'), prior=this.manual;
      // A result switch should never inherit a half-built narrated rule.
      if(result&&prior&&prior.saved&&!this.saved){this.stop({keep:false,redraw:false});return;}
      if(result&&this.id==='pricing'&&prior?.s.rules)this.s.rules={...prior.s.rules,...this.s.rules};
      this.stop({keep:true,redraw:false,expand:!result});
    },true);
    this.stage.addEventListener('focusin',e=>{if(live===this&&e.target.matches('input,select,textarea'))this.stop({keep:true,redraw:false});});
    this.view.addEventListener('input',e=>{
      const el=e.target;
      if(el.matches('[data-compare]')){this.s.compare=+el.value;const box=el.closest('.access-compare');box.classList.remove('compare-moving');box.style.setProperty('--reveal',el.value+'%');}
      if(el.matches('[data-pay-range]')){const n=+el.value;this.s.d=[15,30,60].includes(n)?n:'custom';this.s.cus=n;this.s.done=false;const date=new Date(Date.now()+n*864e5),box=el.closest('.payment-lab');this.f.payPosition(box,n);$('[data-pay-days]',box).textContent=n;$('[data-pay-month]',box).textContent=date.toLocaleDateString('en-US',{month:'short'});$('[data-pay-date]',box).textContent=date.getDate();$('[data-pay-due]',box).textContent=date.toLocaleDateString('en-US',{month:'long',day:'numeric'});}
    });this.view.addEventListener('change',e=>{if(e.target.matches('[data-pay-range]')){this.draw();$('[data-pay-range]',this.view)?.focus({preventScroll:true});}});
    this.view.addEventListener('click', e => this.click(e)); this.view.addEventListener('change', e => this.type(e)); this.view.addEventListener('input', e => { const i=e.target;
      if(i.hasAttribute('data-vqty')){
        const q=i.valueAsNumber;
        if(Number.isInteger(q)&&q>0&&q<=999){
          this.s.q=q;
          this.s.quantityChosen=true;
          this.f.kit.refreshVolume(this,i);
        }
        return;
      }if(i.dataset.num&&i.closest('.tiers-editor')){this.store(i);const out=i.closest('.break-row').querySelector('output'); const val=this.s['p'+out.dataset.tier];const unit=this.f.kit.volumePrice(this.s);out.textContent=val>0&&val<=(this.s.m==='pct'?100:unit)?$$$(this.f.kit.tierPrice(unit,this.s.m,val)):'-';this.saved=false;this.did.delete('save');this.did.add('o');this.s.o ||= 'a';if(this.guided)this.coach();this.f.kit.refreshVolume(this,i);const save=$('[data-save]',this.view);save.textContent='Save rule';save.disabled=!!this.f.kit.tierProblem(this.s);this.root.querySelectorAll('.ofs [aria-pressed]').forEach(e=>e.setAttribute('aria-pressed','false'));return;}if(i.dataset.text){this.store(i);if(this.id==='signup'){const b=$('[data-k=wait]',this.view);if(b)b.disabled=!this.s.published||!this.f.valid(this.s);} if(this.id==='csv'){this.s.imp=this.s.pub=false;this.did.delete('imp');this.did.delete('pub');const b=$('[data-set="imp:true"]',this.view),p=$('[data-set="pub:true"]',this.view);if(b)b.disabled=!this.f.valid(this.s);if(p)p.disabled=true;}} });
    $('.ctl', strip).onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = b.dataset.c; if (c === 'stop') this.stop(); else if (c === 'play') this.toggle(); else if (c === 'next') this.next(); else if (c === 'mute') { setMuted(!muted); this.label(); } else { clock.rate(+c.slice(1)); this.label(); } };
    $('.rate-select',strip).onchange=e=>{clock.rate(+e.target.value);this.label();};
    new IntersectionObserver(()=>{if(live===this)this.checkVisibility();},{threshold:[0,.05,.15,.5]}).observe(root);
    this.open(id);
  }
  get L() { return this.detail ? this.f.lesson : this.f.lesson.slice(0, this.f.range[1] + 1); }
  get T() { return this.detail ? this.f.at : this.f.at.slice(0, this.f.range[1] + 2); }
  snapshot() { return {s:structuredClone(this.s),saved:this.saved,did:[...this.did],edit:this.edit,guided:this.guided,expanded:this.expanded}; }
  restore(a) { this.s=a.s;this.saved=a.saved;this.did=new Set(a.did);this.edit=a.edit;this.guided=!!a.guided;if(a.expanded!==undefined)this.expanded=a.expanded; }
  open(id) {
    if(live===this)this.stop();const switchFeature=this.id&&this.id!==id;
    if(switchFeature)this.memory.set(this.id,this.snapshot());
    this.id=id;this.detail=false;this.f=by(id);this.root.dataset.feature=id;this.expanded=id==='signup';this.guided=false;this.nextStep=null;
    $('.ask',this.root).innerHTML='<button type="button" class="ml-full-tour">Full walkthrough <span>&middot; '+secs(id,true)+'s</span></button><a href="'+esc(this.f.article||this.f.art)+'" target="_blank" rel="noopener">'+ico('list')+'Read article</a>';
    $('.ml-full-tour',this.root).onclick=()=>this.play(true);
    if(switchFeature&&this.memory.has(id))this.restore(this.memory.get(id));else this.restore(sampleState(this.f));
    this.on=false;this.i=-1;this.draw();this.label();if(this.onopen)this.onopen();
  }


  draw() {
    const v = this.view, a = document.activeElement, keep = a && v.contains(a) && (a.dataset.set || a.dataset.add || a.dataset.num || a.dataset.text), Q = '.price,.line b,.note,.hidden', old = this.shown === this.id ? $$(Q, v).map(e => e.textContent) : null;
    const details=$$('details[open]',v).map(e=>e.id).filter(Boolean);
    setContext(this.f, this.saved, this.s); v.innerHTML = this.f.view(this.s); styleWorkspace(this); Motion.update(this); const pay=$('[data-pay-range]',v);if(pay)this.f.payPosition(pay.closest('.payment-lab'),+pay.value); this.root.classList.toggle('expanded',this.expanded); this.shown = this.id;details.forEach(id=>{const d=document.getElementById(id);if(d)d.open=true;});
    if (old) $$(Q, v).forEach((e, i) => { if (e.textContent !== old[i]) e.classList.add('pop'); });
    this.coach();
    if(this.id==='volume'||this.id==='ivolume'){const issue=this.f.kit.tierProblem(this.s);if(issue)this.f.kit.refreshVolume(this);}
    if (keep && live!==this) { const k = keep.split(':')[0], n = $$('[data-set],[data-add],[data-num],[data-text]', v).find(e => [e.dataset.set, e.dataset.add, e.dataset.num, e.dataset.text].includes(keep)) || $('[data-set^="' + k + ':"]', v); if (n) { n.focus({ preventScroll: true });  } }
  }
  steps() { return this.f.steps(this.s); }
  /* One direct sandbox, no sequential lock or hidden setup fields. */
  stepGroup(key){
    const fields = this.view;
    const controls = [...fields.querySelectorAll('[data-set],[data-num],[data-text],[data-add],[data-k],[data-save],[data-pay-preset]')];
    const matches = controls.filter(el=>{
      const d=el.dataset;
      return key==='save' ? el.hasAttribute('data-save') :
        (d.set||'').split(':')[0]===key || d.k===key || d.text===key || d.num===key ||
        (d.add||'').split(':')[0]===key && d.add.endsWith(':1') || (key==='d' && d.payPreset);
    });
    const first=matches.find(el=>!el.disabled && el.closest('.field,.store'))||matches[0];
    if(!first)return null;
    return key==='save'?first:first.closest('.field')||first;
  }
  tryStep(){
    if(live)live.stop();
    if(this.guided && !this.nextStep){
      this.guided=false;
      this.open(this.id);
      return;
    }
    if(this.guided && this.nextStep==='o' && this.s.o){
      this.did.add('o');this.draw();
    }
    if(!this.guided){
      const s=structuredClone(this.f.init);
      
      this.s=s;
      this.saved=false;
      this.did.clear();
      this.edit=null;
      this.guided=true;
      this.expanded=true;
      this.draw();
    }
    const target=this.stepGroup(this.nextStep);
    if(!target)return;
    if(this.nextStep==='save'){target.click();return;}
    target.scrollIntoView({behavior:calm?'instant':'smooth',block:'nearest'});
    const el=target.matches('button, input')?target:target.querySelector('[data-k="'+this.nextStep+'"]:not(:disabled)')||target.querySelector('button:not(:disabled),input:not(:disabled)');
    el?.focus({preventScroll:true});
  }
  highlightStep(){
    const all=this.steps(),id=this.id;
    const saving=all.findIndex(([key])=>key==='save');
    this.view.querySelectorAll('.merchant-focus,.merchant-later,.merchant-done').forEach(el=>el.classList.remove('merchant-focus','merchant-later','merchant-done'));
    this.view.querySelectorAll('[data-guide-label]').forEach(el=>el.removeAttribute('data-guide-label'));
    const active=this.guided&&live!==this;
    this.root.classList.toggle('merchant-mode',active);
    if(!active)return;
    const steps=all.filter(([key])=>this.stepGroup(key)||key==='save');
    const mark=steps.findIndex(([key])=>!this.did.has(key));
    const next=steps[mark];
    this.nextStep=next?.[0]||null;
    this.now=this.nextStep;
    const current=this.stepGroup(this.nextStep);
    const hint=next?.[1]||'Check the result in your store';
    const done=this.saved||!next;
    const success = ['volume','ivolume'].includes(id)?'Rule saved. Try another quantity.':this.saved?'Rule saved. Check the result.':'Done. Check the preview.';
    const msg=next?'Step '+(mark+1)+' of '+steps.length+' &middot; '+esc(hint):success;
    this.guide.hidden=false;
    this.guide.classList.toggle('won',done);
    this.guide.innerHTML='<button type="button" data-g="try">'+(next?'Click here':'Try again')+'</button><span role="status" class="guide-status">'+msg+'</span>';
    if(!next)return;
    steps.forEach(([key],index)=>{
      const e=this.stepGroup(key);
      if(!e)return;
      if(e.closest('.rule')&&index!==mark)e.classList.add(index>mark?'merchant-later':'merchant-done');
    });
    if(current){
      current.classList.add('merchant-focus');
      current.dataset.guideLabel='Step '+(mark+1);
      if(current.matches('[data-save]'))current.textContent='Save rule';
    }
  }
  coach() {
    const v=this.view, S=this.steps(), active=live===this;
    this.now=missingSetting(this.f,this.s)?.[0]||null;
    this.root.classList.toggle('expanded',this.expanded);
    const toggle=$('[data-customize]',v);if(toggle){toggle.textContent=this.expanded?'Hide settings':'Customize rule';toggle.setAttribute('aria-expanded',String(this.expanded));}
    this.guide.hidden=active;
    if(active){
      const at=this.i>=0?this.L[this.i][1]:'-', el=this.target(at), F=el?.closest('.rule .field');
      if(F)F.classList.add('guide-focus');
      this.root.classList.toggle('focused-field',!!F);if(el?.closest('.store'))this.root.dataset.ph='result';else if(el?.closest('.rule'))this.root.dataset.ph='setup';
      return;
    }
    const needsSave=S.some(x=>x[0]==='save');
    const caption=this.id==='signup'?'Sample application':this.id==='csv'?'Sample CSV with SKUs':this.id==='quick'?'Theme connected':this.id==='ivolume'?'Sample buyer: wholesale':needsSave?(this.saved?'Example active':'Save to apply changes'):'Interactive preview';
    this.guide.classList.toggle('won',this.saved);this.guide.classList.toggle('is-waiting',!this.guided);
    const start=S.length?'Click here':'Try it now';
    this.guide.innerHTML='<button type="button" data-g="try">'+start+'</button><span class="guide-status">'+(S.length?'Step 1 &middot; '+esc(S[0][1]):caption)+'</span>';
    if(!S.length)this.guide.onclick=()=>$('.store',this.view)?.scrollIntoView({block:'nearest',behavior:'smooth'});
    else this.guide.onclick=()=>this.tryStep();
    this.highlightStep();
  }
  label() {
    const t = this.on ? 'Pause' : live === this ? 'Continue' : 'Play demo'; this.guide.hidden = live === this;
    this.btns.forEach(b => { b.innerHTML = '<i>' + (this.on ? BARS : TRI) + '</i>' + (t === 'Play demo' && esc(b.dataset.say || 'Watch demo') || t) + (live === this ? '' : '<small>' + secs(this.id) + 's</small>'); b.classList.toggle('on', this.on); });
    this.big.hidden = true; const P = $('.main', this.strip); P.innerHTML = '<i>' + (this.on ? BARS : TRI) + '</i>' + (this.on ? 'Pause' : 'Resume'); P.classList.toggle('glow', live === this && !this.on); $$('.spd button', this.strip).forEach(b => b.setAttribute('aria-pressed', String(b.textContent === speed + 'x')));
    $('.rate-select',this.strip).value=String(speed);const m = $('[data-c=mute]', this.strip); m.setAttribute('aria-label', muted ? 'Turn voice on' : 'Turn voice off'); m.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z' + (muted ? 'M17 9l5 6M22 9l-5 6' : 'M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11') + '"/></svg>';
  }
  target(at) {
    const q = s => $(s, this.view); if (at === '-') return null; if (at === 'contact') return null; if (at === 'save') return q('[data-save]');
    if (at.startsWith('num:')) { const n = q('[data-num="' + at.slice(4) + '"]'); return n && n.closest('.num'); }
    if (at.startsWith('add:')) return q('[data-add="' + at.slice(4) + '"]');
    return q('[data-set="' + at + '"]') || q('[data-set^="' + at.split(':')[0] + ':"]');
  }
  // Keep the narrated control and the cursor in the same visible part of the screen.
  follow(el) {
    if(live!==this||!this.on||!el?.getClientRects().length||performance.now()<(this.manualUntil||0))return;
    const r=el.getBoundingClientRect(), nav=$('header')?.getBoundingClientRect();
    const top=Math.min(innerHeight*.45, Math.max(12,nav?.bottom||0)+this.strip.offsetHeight+18);
    const bottom=innerHeight-24, delta=cameraDelta(r,top,bottom);
    if(Math.abs(delta)<3)return;
    this.settle=performance.now()+1150;
    window.scrollTo({top:Math.max(0,scrollY+delta),behavior:calm?'instant':'smooth'});
  }
  resultTarget(){
    const candidates=this.id==='volume'||this.id==='ivolume'
      ? '.store .vt tr.on, .store .pdp .price, .store .line.tot'
      : '.store .price.off, .store .note, .store .line.tot, .store .price, .store .ml-access, .store .hd';
    return candidates.split(',').map(selector=>$$(selector.trim(),this.view).find(el=>el.getClientRects().length)).find(Boolean)||$('.store .hd',this.view);
  }
  presentResult(){
    this.root.dataset.ph='result';this.root.classList.remove('focused-field');
    const el=this.resultTarget();
    if(el?.getClientRects().length){$$('.hot',this.root).forEach(n=>n.classList.remove('hot'));el.classList.add('hot');this.point(el);}
  }
  scrollByVisitor(){
    this.manualUntil=performance.now()+1600;
    this.settle=0;
  }
  /* step i begins: the pointer moves to its control */
  enter(i) {
    clearTimeout(this.cameraTimer);
    this.i = i; this.acted = false; const L = this.L, [ph, at, set, say] = L[i], s = { ...structuredClone(this.f.init), ...structuredClone(L[0][2]) }; let sv = false; this.did = new Set(this.id==='ivolume'?['item','group']:[]); for (let k = 0; k < i; k++) { Object.assign(s, structuredClone(L[k][2])); if (k) this.tick1(L[k][1]); if (L[k][1] === 'save') { sv = true; if (this.f.apply) this.f.apply(s); } else if (k && L[k][0] === 'setup') sv = false; }
    this.s = s; this.saved = sv; this.root.dataset.ph = ph; this.draw();
    $$('.hot', this.root).forEach(e => e.classList.remove('hot')); const el = this.target(at); this.hot(at);
    if(el&&el.getClientRects().length)this.point(el);else if(ph==='result')this.presentResult();else{this.cur.setAttribute('hidden','');this.follow($('.rule .hd',this.view));}
    const a = this.T[i], len = this.T[i + 1] - a, l = say.toLowerCase(), name = el && at !== 'contact' ? el.textContent.replace(/^[^\w$]+/, '').trim().toLowerCase() : ''; let n = name.length > 2 ? l.indexOf(name) : -1; if (n < 0) n = 0;
    const phrase = n>0 ? n/l.length : /^(save|on|who|view|d|lv|it|m|by|tx|done|imp|pub|add|c|up|mode|ex|live)(:|$)/.test(at) ? .28 : .43;
    const introBreak=say.search(/[.?!] /);
    const hasInvitation=i===1 && introBreak>0 && introBreak<say.length-4;
    const actionStart=hasInvitation?(introBreak+2)/say.length:0;
    const actionPoint=hasInvitation?Math.min(.86,actionStart+.28*(1-actionStart)):Math.min(.72,Math.max(.42/len,phrase));
    this.cue=a+len*actionPoint;
    const caption=this.demoLine;
    caption.hidden=false;caption.dataset.lead=i===0?'explain':i===1?'example':'action';
    caption.querySelector('b').textContent=i===0?'What it does':i===1?'Try it':ph==='result'?'Preview':'Setup';
    caption.querySelector('span').textContent=say;
  }
  tick1(at) { const k = keyOf(at); if(k==='lv'){this.did.clear();if(this.id==='ivolume'){this.did.add('item');this.did.add('group');}} else if (k !== 'save' && k !== 'c' && (this.id === 'volume'||this.id==='ivolume')) this.did.delete('save'); if (k === 'c') { this.did.delete('o'); this.did.delete('save'); } this.did.add(k); }
  hot(at) { const e = this.target(at); if (e) e.classList.add('hot'); }
  point(el) { const S = this.stage.getBoundingClientRect(), b = el.getBoundingClientRect(); this.cur.removeAttribute('hidden'); this.cur.style.transform = 'translate(' + (b.left - S.left + Math.max(1,Math.min(b.width * .62, b.width - 10))) + 'px,' + (b.top - S.top + Math.min(b.height * .55,48)) + 'px)'; this.follow(el); }
  /* the guide names the control: click it and show the change */
  act() {
    this.acted = true; const [ph, at, set] = this.L[this.i]; if (at === 'contact' || (at === '-')) return; this.cur.classList.remove('tap'); void this.cur.getBoundingClientRect(); this.cur.classList.add('tap');
    Object.assign(this.s, structuredClone(set)); this.tick1(at); if (ph === 'setup') this.saved = at === 'save'; if (at === 'save' && this.f.apply) this.f.apply(this.s); this.draw(); if (at === 'save' || this.steps().every(x => this.did.has(x[0])) && ph === 'setup') this.boom(); this.hot(at);const el=this.target(at);if(el?.getClientRects().length)this.point(el);
    if(at==='save'){const step=this.i;clearTimeout(this.cameraTimer);this.cameraTimer=setTimeout(()=>{if(live===this&&this.on&&this.i===step)this.presentResult();},calm?0:380);}
  }
  tick() {
    if (!this.on) return; const T = this.T, t = clock.now(), end = T[T.length - 1]; if (t >= end - .06 || (!clock.free && !clock.wait && sound.ended && t > 1)) return this.stop(); $('.voice-progress i',this.strip).style.width=Math.min(100,t/end*100)+'%'; $('.playtime',this.strip).textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    let i = 0; while (i + 1 < this.L.length && t >= T[i + 1]) i++; if (i !== this.i) { if (this.i >= 0 && !this.acted) this.act(); this.enter(i); } if (!this.acted && t >= this.cue) this.act();
    this.timer = setTimeout(() => this.tick(), 60);
  }
  play(detail=false) {
    if(live)live.stop();this.detail=detail;this.manual=this.snapshot();this.guided=false;this.root.classList.remove('merchant-mode');this.s=structuredClone(this.f.init);this.saved=false;this.did=new Set();this.edit=null;live=this;this.i=-1;this.on=true;this.autoPaused=false;this.manualPaused=false;this.manualUntil=0;
    this.root.classList.add('playing');this.strip.hidden=false;this.settle=performance.now()+1100;clock.start(this.id,this.detail);this.label();this.tick();
    setTimeout(()=>{if(live===this)this.checkVisibility()},1250);
  }
  boom() { // One small, feature-specific result animation. No confetti or overlays.
    const el=$('.store',this.view);if(!el||calm)return;el.classList.add('applied');setTimeout(()=>el.classList.remove('applied'),650);
  }
  checkVisibility(){
    if(live!==this||performance.now()<this.settle||document.hidden)return;
    const b=this.stage.getBoundingClientRect(),visible=Math.min(b.bottom,innerHeight)-Math.max(b.top,0), enough=visible>=Math.min(100,b.height*.25);
    if(!enough&&this.on){this.pause(true);}else if(enough&&this.autoPaused&&!this.manualPaused){this.resume();}
  }
  pause(auto=false) { clearTimeout(this.cameraTimer);this.on=false;this.autoPaused=auto;this.manualPaused=!auto;clearTimeout(this.timer);clock.pause();this.label(); }
  resume() { this.on=true;this.autoPaused=false;this.manualPaused=false;clock.play();this.label();this.tick();const at=this.L[this.i]?.[1];if(performance.now()>=(this.manualUntil||0)){const el=at&&this.target(at);this.follow(el?.getClientRects().length?el:this.resultTarget());} }
  stop({keep=false,redraw=true,expand=keep}={}) {
    clearTimeout(this.cameraTimer);this.on=false;this.autoPaused=false;this.manualPaused=false;clearTimeout(this.timer);clock.pause();if(live===this)live=null;this.i=-1;this.cur.setAttribute('hidden','');this.strip.hidden=true;this.demoLine.hidden=true;this.root.classList.remove('playing','focused-field');this.demoLine.hidden=true;this.root.removeAttribute('data-ph');this.turn=true;
    if(this.manual){if(!keep)this.restore(this.manual);this.manual=null;}
    if(expand)this.expanded=true;
    if(redraw)this.draw();else{this.root.classList.toggle('expanded',this.expanded);$$('.guide-focus,.hot',this.root).forEach(e=>e.classList.remove('guide-focus','hot'));this.coach();}this.label();
  }
  /* jump to the next line, playing or paused; after the last one the demo ends */
  next() { const n = this.i + 1; if (n >= this.L.length) return this.stop(); if (!this.acted) this.act(); clock.seek(this.T[n] + .01); this.enter(n); }
  toggle() { this.on ? this.pause() : live === this ? this.resume() : this.play(); }
  click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const s = this.s, d = b.dataset, cur = this.id, before = this.now;
    if (cur==='volume'||cur==='ivolume'){
      if('drop' in d){
        const items=this.f.kit.readTiers(s);
        if(items.length<=1)return;
        items.splice(Number(d.drop)-1,1);
        this.f.kit.selectOffer(s,'a');s.rows=items.length;s.custom=true;
        items.forEach(([q,v],i)=>{s['q'+(i+1)]=q;s['p'+(i+1)]=v});
        this.saved=false;this.did.delete('save');this.did.add('o');this.draw();return;
      }
      if(d.add?.startsWith('q:')||d.set?.startsWith('q:'))s.quantityChosen=true;
      if(d.set?.startsWith('c:'))s.vc=d.set.slice(2);
    }
    if('payPreset' in d){const n=+d.payPreset;s.d=[15,30,60].includes(n)?n:'custom';s.cus=n;s.done=false;this.draw();$('[data-pay-preset="'+n+'"]',this.view)?.focus({preventScroll:true});return;}
    if('customize' in d){this.expanded=!this.expanded;this.draw();return;}
    if('newrule' in d){this.guided=true;this.expanded=true;const rules=s.rules;this.s={...structuredClone(this.f.init),rules};this.saved=false;this.did.clear();this.edit=null;this.draw();return;}
    if('download' in d){const rows=[['Handle','Title','Variant SKU','Image Src','wholesale','Option1 Value','Option2 Value','Option3 Value','Variant Price'],...['vase','mug','candle'].map(id=>[id,P[id].n,id.toUpperCase()+'-01','',s[id],'Default Title','','',P[id].p])];const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='wsaio-wholesale-sample.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
    if(cur==='signup' && d.k==='wait' && (!s.published||!this.f.valid(s)))return toast('Complete the sample application first.');if(cur==='csv' && (d.set==='imp:true'||d.set==='pub:true') && !this.f.valid(s))return toast('Enter valid prices first.');if (d.edit) { this.edit = d.edit; return this.draw(); }
    if ('reset' in d) return this.open(cur); if (d.toast) return toast(d.toast);
    const k = 'save' in d ? 'save' : d.k || keyOf(d.set || 'add:' + (d.add || '')), S = this.steps().map(x => x[0]);
    if (k === 'save') { if(this.guided && this.now && this.now!=='save' && !this.saved){this.tryStep();return toast('Complete the highlighted step first.');} const error=this.f.validate&&this.f.validate(s);if(error){if(cur==='volume'||cur==='ivolume')this.f.kit.refreshVolume(this);return toast(error)}const miss=missingSetting(this.f,s);if(miss){toast(miss[1]+'.');return;} const beforeQty=s.q; this.saved = true; Object.assign(s, typeof this.f.show === 'function' ? this.f.show(s) : this.f.show || {}); if(cur==='volume'||cur==='ivolume'){s.q=s.quantityChosen?beforeQty:this.f.kit.readTiers(s)[0][0]; if(cur==='ivolume')s.vc=s.c||s.vc;}if(this.f.apply)this.f.apply(s); }
    else if (d.set) { const i = d.set.indexOf(':'), key = d.set.slice(0, i); s[key] = cast(d.set.slice(i + 1)); if (this.f.on) this.f.on(s, key); if (key === 'mode') { this.expanded=true;s.st = 'form';s.signed=false; this.did.clear(); if (cur === 'signup' && s.mode === 'auto') this.auto = true; } if (cur === 'net' && key !== 'done') s.done = false; if (cur === 'quick' && key === 'ty') s.up = false; if (key === 'imp') s.pub = false; if (s.st === 'form' && key === 'st') { this.did.delete('wait'); this.did.delete('ok'); }
      if(cur==='login'&&key==='view')delete s.compare; if(cur==='signup'&&s.st==='wait')this.expanded=true; if (cur === 'signup' && s.st === 'ok') { this.did.add('wait'); this.did.add('ok'); } if(cur==='volume'||cur==='ivolume'){
        if(key==='lv'&&s.lv==='variant')s.vc='red';
        if(key==='item'||key==='group'||key==='lv'||key==='c'){
          if(key==='lv'){this.did.delete('c');s.c='';s.vc='red';}
          if(key==='c')s.vc=s.c;
          if(key==='item'||key==='group'){this.did.delete('lv');this.did.delete('c');}
          const bag=cur==='ivolume'?s.rules[s.item+'|'+s.group]:s.live;
          const old=s.lv==='product'?bag?.all:bag?.[s.c];
          this.f.kit.loadTiers(s,old);this.did.delete('save');
        }
        if(key==='m'){this.did.add('m');if(this.guided)this.did.delete('o');}if(key==='o'||key==='rows')this.did.add('o');if(key==='group'||key==='item'||key==='lv'||key==='c'){this.did.delete('m');this.did.delete('o');}
      }
    }
    else if (d.add) { const [q, n] = d.add.split(':'); s[q] = Math.max((cur === 'volume'||cur === 'ivolume') && q==='q' ? 1 : 0, Math.min(999, s[q] + +n)); if (cur === 'quick') s.up = false; }
    else if (d.cart) { const [n, , q] = d.cart.split('|'); toast(q + ' × ' + n + ' added to the sample cart'); }
    else return;
    if (k !== 'save' && b.closest('.rule') && S.includes('save')) { this.saved = false; this.did.delete('save'); }
    if (S.includes(k) && !((k === 'M' || k === 'n') && this.f.judge && !this.f.judge.call(this.f, s)[0] && this.saved) && !(d.set === 'st:form')) this.did.add(k);
    if (b.closest('.rule')) this.edit = null; if (cur === 'volume' && k === 'save' && s.lv === 'variant') this.edit = 'c'; if (cur === 'indiv' && k === 'save') this.edit = 'it'; if (d.set && /^(by|it)$/.test(k) && this.f.on) S.slice(S.indexOf(k) + 1).forEach(x => { if (cur !== 'indiv' || !s[x]) this.did.delete(x); });
    this.draw(); if(this.guided&&this.now&&this.now!==before&&innerWidth<1001){const target=this.stepGroup(this.now);if(target)target.scrollIntoView({behavior:calm?'instant':'smooth',block:'nearest'});} const all = before && !this.now; if (k === 'save' || (all && !S.includes('save'))) this.boom();
    if(k==='save'&&innerWidth<=760){this.expanded=false;this.root.classList.remove('expanded');this.coach();$('.store',this.view)?.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'});}
  }
  store(i) { const k=i.dataset.num||i.dataset.text;if(!k)return;
    if(i.closest('.tiers-editor')){
      const value=i.valueAsNumber;
      this.s[k]=Number.isFinite(value)&&this.f.kit.tierMoney(value)===value?value:'';
      this.s.custom=true;
      return;
    }if(i.dataset.text)this.s[k]=i.value.slice(0,28);else{const v=Math.max(+i.min,Math.min(+i.max,i.value===''?+i.min:+i.value)); const decimal=/^[$%]/.test(i.dataset.u||'');this.s[k]=decimal?Math.round(v*100)/100:Math.round(v);} }

  type(e) {
    const i = e.target, k = i.dataset.num || i.dataset.text;
    if(i.hasAttribute('data-vqty')){if(!i.checkValidity()||i.value==='')toast('Choose a whole number from 1 to 999.');i.value=this.s.q;return}
    if(i.closest('.tiers-editor')) {this.store(i);return;}
    if (!k) return; const s = this.s;
    this.store(i); if (i.dataset.text) { if (this.f.on) this.f.on(s, k); if (this.id === 'csv') { this.did.delete('imp'); this.did.delete('pub'); } }
    if(this.guided&&i.value.trim()!==''&&i.checkValidity()){this.did.add(k);if(i.closest('.tiers-editor'))this.did.add('o');} if (this.saved && i.closest('.rule')) { this.saved = false; this.did.delete('save'); }
    const go = () => { if (DOWN) return setTimeout(go, 40); if(this.s===s&&i.isConnected)this.draw(); }; setTimeout(go, 0); // never redraw under a finger that is pressing a button
  }
}
/* Page events that affect the demo being played. */
const stopLive = () => { if (live) live.stop(); };
const visitorScroll=()=>{if(live)live.scrollByVisitor();};
let frame = 0;
addEventListener('scroll', () => { if (live && !frame) frame = requestAnimationFrame(() => { frame = 0; if (live) live.checkVisibility(); }); }, { passive: true });
addEventListener('wheel',visitorScroll,{passive:true});
addEventListener('touchmove',visitorScroll,{passive:true});
addEventListener('keydown',e=>{if(!e.target.matches?.('input,textarea,select')&&['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))visitorScroll();},true);
addEventListener('keydown', e => { if (e.key === 'Escape') stopLive(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && live && live.on) live.pause(); }); addEventListener('pagehide', () => clock.pause());

export { Panel, live, secs, stopLive };
