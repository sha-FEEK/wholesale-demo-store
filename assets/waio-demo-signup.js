import { register, $, act, esc, field, ico, note, pic, price, say, seg, two, w } from '@waio/core';

const feature = {
  id: 'signup', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/registration/register-via-signup-form', steps: s => [['mode','Choose approval method'],['published','Publish the form'],['wait','Submit the form'],...(s.mode==='auto'?[]:[['ok','Approve the buyer']]),['signed','Sign in as the buyer']], win:'Your approved customer has signed in and received the wholesale price.',
  rule:s=>'The '+w('wholesale')+' tag is assigned '+w(s.mode==='auto'?'automatically after submission':s.mode==='manual'?'after manual approval':'when approved')+'; eligible customers get '+w('25% off')+' after signing in',
  init:{mode:'',published:false,st:'form',signed:false,formName:'Wholesale application',nm:'Avery Morgan',em:'buyer@example.com',co:'Studio Supply'},
  valid(s){return !!s.mode&&!!s.formName.trim()&&!!s.nm.trim()&&!!s.co.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.em);},
  on(s,k){if(k==='mode'||k==='st')s.signed=false;},
  view(s){const approved=s.st==='ok',eligible=approved&&s.signed,F=[['Contact name','nm'],['Email','em'],['Company','co']];
    const status=s.st==='form'?'No application yet':s.st==='wait'?'Awaiting approval':s.st==='declined'?'Application declined':eligible?'Signed in • Wholesale access':'Approved • Tag assigned';
    const application=s.st==='form'?'<small>Submitted applications will appear here.</small>':'<div class="appl signup-app"><div class="signup-person"><span class="signup-avatar">'+esc(s.nm.slice(0,1).toUpperCase()||'A')+'</span><div><b>'+esc(s.nm)+'</b><small>'+esc(s.co)+'</small></div></div><span class="chip '+(approved?'okc':'')+'">'+status+'</span>'+(approved?'<div class="signup-tag">'+ico('tag')+' wholesale</div>':s.st==='wait'?'<div class="row"><button type="button" class="btn red glow" data-set="st:ok" data-k="ok">Approve</button><button type="button" class="btn" data-set="st:declined">Decline</button></div>':'')+'</div>';
    return two(field('Signup form',say('formName',s.formName,'Form name')+'<div class="signup-tag">'+ico('tag')+' Customer tag: <b>wholesale</b></div><small>Sample pricing rule: wholesale customers get 25% off.</small>')+
      field('Customer approval',seg('mode',[['auto','Approve automatically'],['manual','Review manually']],s.mode))+
      '<button class="btn dark wide" type="button" data-set="published:true" '+(!s.mode||!s.formName.trim()?'disabled':'')+'>'+ (s.published?'Form published':'Publish form')+'</button>'+field('Applications',application),
      '<div class="signup-preview"><div class="signup-topline"><span>'+ico('store')+' Storefront preview</span><b class="'+(eligible?'active':'')+'">'+(eligible?'Wholesale customer':s.signed?'Signed in':'Guest')+'</b></div><div class="form"><h5>'+esc(s.formName)+'</h5>'+
      (s.st==='form'?'<div class="f2">'+F.slice(0,2).map(f=>'<label>'+f[0]+say(f[1],s[f[1]],f[0])+'</label>').join('')+'</div><label>'+F[2][0]+say(F[2][1],s.co,F[2][0])+'</label>':
      '<div class="signup-submitted"><b>'+esc(s.nm)+'</b><small>'+esc(s.co)+'</small></div>')+
      (s.st==='form'?act('data-set="st:'+(s.mode==='auto'?'ok':'wait')+'" data-k="wait"','Submit application',!s.published||!this.valid(s))+(!s.published?note('info','Publish your sample form first.'):!this.valid(s)?note('bad','Enter a name, company and valid email.'):'' ):
      s.st==='wait'?note('info','Application submitted. Your merchant will review it.')+'<div class="review-inline"><span>Merchant preview</span><button type="button" data-set="st:ok" data-k="ok" class="btn red">Approve buyer</button><button type="button" class="btn" data-set="st:declined">Decline</button></div>':
      s.st==='declined'?note('bad','This application was declined. No wholesale tag assigned.')+act('data-set="st:form"','Try another application',false):
      note('ok',s.mode==='auto'?'Automatically approved. Wholesale tag assigned.':'Approved by the merchant. Wholesale tag assigned.')+(s.signed?'<div class="signup-confirm">'+ico('tag')+' Signed in as wholesale customer</div><button type="button" class="btn wide" data-set="signed:false">Sign out</button>':act('data-set="signed:true"','Sign in as approved buyer',false)))+'</div>'+
      '<div class="pdp small signup-product">'+pic('vase')+'<div><h5>Stoneware Vase</h5>'+price(eligible?90:120,120)+'<small>'+ (eligible?'25% off for wholesale':'Regular price')+'</small></div></div></div>',false);},

  workspace: ['#346832','Form settings','Customer experience'],
  hints: {'mode:auto':'Apply the tag as soon as the form is sent','mode:manual':'Keep the application pending until you approve it'},
  motion({ s, store, changed }) {
    if(changed&&s.signed) $('.signup-product',store)?.classList.add('ml-approve');
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {}, "The Wholesale Signup Form gives new buyers a way to apply for trade pricing right on your site."],
    ["setup", "mode:auto", {"mode": "auto", "st": "form", "signed": false}, "Let's follow Avery's application. With automatic approval,"],
    ["setup", "published:true", {"published": true}, "you publish the form,"],
    ["result", "st:ok", {"st": "ok", "signed": false}, "Avery fills it out, and the store adds the wholesale tag."],
    ["result", "signed:true", {"signed": true}, "When Avery signs in, the discount's already there!"],
    ["setup", "mode:manual", {"mode": "manual", "st": "form", "signed": false}, "If you prefer to check the business first, switch to manual approval."],
    ["result", "st:wait", {"st": "wait"}, "See that pending application?"],
    ["setup", "st:ok", {"st": "ok", "signed": false}, "Once you approve it, Avery gets the tag."],
    ["result", "signed:true", {"signed": true}, "Now Avery can sign in and see wholesale prices."],
    ["result", "-", {}, "Try submitting the form from the buyer's side."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 4]. */
  at: [0, 5.689, 7.616, 9.361, 13.123, 15.936, 19.954, 21.863, 24.475, 27.443, 30.183],
  range: [0, 4]
};

export default register(feature);
