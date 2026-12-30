import { register, as, field, seg, two } from '@waio/core';
import { VOLUME, kit, readTiers, selectOffer, tierProblem, volumeChange, volumeDisplay, volumeFields } from '@waio/volume';

const feature = {
  id:'ivolume', art: 'https://docs.digitalcoo.com/wholesale-all-in-one/volume-pricing/individual-products',
 init:{item:'mug',group:'wholesale',lv:'',c:'',o:'',m:'pct',lastKind:'pct',rows:3,custom:false,live:{},rules:{},vc:'red',q:1,mix:0,view:'tag'},
 steps:s=>[['item','Choose the product'],['group','Choose the customer tag'],['lv','Choose product or variant'],...(s.lv==='variant'?[['c','Select a color']]:[]),['m','Choose a discount'],['o','Set a minimum quantity and discount'],['save','Click Save']],
 show:s=>({q:5,view:s.group==='vip'?'vip':'tag'}),win:'Saved! Change the buyer, product or quantity to compare your rules.',
 tiers:readTiers,validate:tierProblem,
 on(s,k){if(k==='item'||k==='group'){s.lv='';s.c='';s.vc='red';s.q=1;s.m=s.lastKind='pct';selectOffer(s,'');}else volumeChange(s,k);},
 apply(s){const key=s.item+'|'+s.group, old=s.rules[key]||{},t={m:s.m,custom:s.custom,o:s.o,t:this.tiers(s)};s.rules={...s.rules,[key]:s.lv==='variant'?{...Object.fromEntries(Object.entries(old).filter(([k])=>k!=='all')),[s.c]:t}:{all:t}};},
 view(s){const id=s.item,C=VOLUME.colors;
 return two(field('Product',seg('item',[['mug','Glazed Mug'],['vase','Stoneware Vase'],['candle','Soy Candle']],id))+field('Customer tag',seg('group',[['wholesale','wholesale'],['vip','vip']],s.group))+field('Apply to',seg('lv',id==='mug'?[['product','Full product'],['variant','One variant']]:[['product','Full product']],s.lv))+(s.lv==='variant'?field('Color',seg('c',C,s.c)):'')+volumeFields(s),
  as([['guest','Guest'],['tag','Logged in<span class="buyer-tag-label">Wholesale tag</span>'],['vip','Logged in<span class="buyer-tag-label">VIP tag</span>']],s.view)+'<div class="vb-live">'+volumeDisplay(s,true)+'</div>');
 },

  workspace: ['#11624e','Group pricing','Buyer preview'],
  kit,
  motion() {
    /* The price breaks are redrawn on every change, so there is nothing extra to animate. */
  },

  /* The guided demo. Each step: [setup or result, control, change, what the guide says]. */
  lesson: [
    ["setup", "-", {"item": "mug", "group": "wholesale", "view": "tag"}, "Individual Volume Pricing gives a specific group a better deal when they buy more of one product."],
    ["setup", "lv:product", {"lv": "product"}, "Let's price a case of mugs for our wholesale buyers. All colors count here."],
    ["setup", "o:a", {"o": "a", "m": "pct"}, "Choose Percent Off. We'll start at ten percent for five mugs."],
    ["setup", "save", {"q": 5}, "Save. Five mugs are eighteen dollars each."],
    ["result", "add:q:1", {"q": 10}, "At ten, the price drops to sixteen."],
    ["result", "add:q:1", {"q": 15}, "And fifteen brings it down to fourteen dollars each."],
    ["setup", "lv:variant", {"lv": "variant", "o": "", "live": {}, "q": 1}, "Say you only want to discount the blue ones. Choose a single variant."],
    ["setup", "c:blue", {"c": "blue", "vc": "blue"}, "Here's blue."],
    ["setup", "o:b", {"o": "b", "m": "pct"}, "I'll increase the savings"],
    ["setup", "save", {"q": 5}, "and save the new discount."],
    ["result", "vc:red", {"vc": "red"}, "Check the red mug."],
    ["result", "-", {}, "See how it's still at the regular price?"],
    ["setup", "lv:product", {"lv": "product", "c": "", "vc": "red", "o": "a", "q": 1, "m": "pct"}, "Return to all colors."],
    ["setup", "m:off", {"m": "off"}, "With Price Off, you enter the dollar discount per mug."],
    ["setup", "save", {"q": 10}, "Save and check the total for ten."],
    ["setup", "m:fix", {"m": "fix"}, "For a predictable unit cost, set a fixed price of fifteen dollars."],
    ["setup", "save", {"q": 5, "p1": 15}, "Confirm the rule."],
    ["result", "view:guest", {"view": "guest"}, "Five mugs come to seventy-five dollars. Switch to Guest and compare that to the retail total."]
  ],
  /* Second at which each step starts in the full recording; the short demo is steps [0, 5]. */
  at: [0, 5.242, 9.616, 13.151, 15.799, 18.347, 21.406, 25.726, 26.767, 28.128, 29.644, 31.361, 34.146, 35.26, 38.502, 40.995, 44.895, 45.79, 51.434],
  range: [0, 5]
};

export default register(feature);
