/* Kundan Tyre: English / Hindi switch.
   English is the default. The page is written in English; when Hindi is chosen, every
   piece of visible text is looked up in js/hi.js (exact English text -> Hindi) and swapped.
   Text that is not in the dictionary (brand names, vehicle names, tyre sizes, numbers)
   simply stays as it is. Content that scripts add later (search results, pop-ups, the
   tyre guide) is translated as it appears. Choice is remembered in this browser. */
(function(){
'use strict';
var D=window.KT_HI||{T:{},A:{}},KEY='kt-lang',lang='en';
try{lang=localStorage.getItem(KEY)==='hi'?'hi':'en'}catch(e){}
var ATTRS=['placeholder','aria-label','title','alt'];
var norm=function(s){return s.replace(/\s+/g,' ').trim()};

/* Sentences with numbers or names inside them. Each rule: [pattern, builder]. */
var PAT=[
 [/^(\d+) inch rim \u00b7 (\d+) options?$/,function(m){return m[1]+' इंच रिम · '+m[2]+' विकल्प'}],
 [/^(\d+) inch$/,function(m){return m[1]+' इंच'}],
 [/^Sidewall height as a percentage of the width\. Here (\d+)% of (\d+) mm is about (\d+) mm\. A lower number means a shorter sidewall: sharper steering, firmer ride\.$/,
  function(m){return 'साइडवॉल की ऊँचाई चौड़ाई का प्रतिशत होती है। यहाँ '+m[2]+' mm का '+m[1]+'% लगभग '+m[3]+' mm है। संख्या कम हो तो साइडवॉल छोटी होती है: स्टीयरिंग ज़्यादा तीखा और राइड ज़्यादा सख़्त।'}],
 [/^The diameter of the wheel this tyre fits, in inches\. It must match your rim exactly: a (\d+) inch tyre only fits a (\d+) inch wheel\.$/,
  function(m){return 'यह उस व्हील का व्यास है जिस पर टायर चढ़ता है, इंच में। यह आपकी रिम से बिल्कुल मेल खाना चाहिए: '+m[1]+' इंच का टायर सिर्फ़ '+m[2]+' इंच के व्हील पर लगता है।'}],
 [/^A code for the maximum weight one tyre can carry\. (\d+) means up to (\d+) kg per tyre\. Never fit a lower load index than your vehicle maker specifies\.$/,
  function(m){return 'एक टायर ज़्यादा से ज़्यादा कितना वज़न उठा सकता है, यह उसका कोड है। '+m[1]+' का मतलब है हर टायर पर '+m[2]+' kg तक। गाड़ी बनाने वाली कंपनी ने जो लोड इंडेक्स बताया है, उससे कम का टायर कभी न लगवाएँ।'}],
 [/^The top speed the tyre is built to sustain when carrying its rated load\. (\S+) means up to (\d+) km\/h\. Replace with the same rating or higher, never lower\.$/,
  function(m){return 'तय लोड के साथ टायर जितनी अधिकतम रफ़्तार झेलने के लिए बना है। '+m[1]+' का मतलब है '+m[2]+' km/h तक। बदलते समय वही रेटिंग या उससे ऊँची लगवाएँ, कम कभी नहीं।'}],
 [/^Made in week (\d+) of (\d+)$/,function(m){return m[2]+' के सप्ताह '+m[1]+' में बना'}],
 [/^, about (\d+) years? and (\d+) months? ago\. ?(.*)$/,function(m){var t=m[3]?tr(m[3]):'';return ', लगभग '+m[1]+' साल '+m[2]+' महीने पहले।'+(m[3]?' '+(t||m[3]):'')}],
 [/^(\d+) to (\d+) inch$/,function(m){return m[1]+' से '+m[2]+' इंच'}],
 [/^Open photo (\d+)$/,function(m){return 'फ़ोटो '+m[1]+' खोलें'}],
 [/^Learn more about (.*)$/,function(m){return m[1]+' के बारे में और जानें'}],
 [/^View details of (.*)$/,function(m){return m[1]+' की पूरी जानकारी देखें'}],
 [/^Tread footprint showing wear for a (underinflated|overinflated) tyre$/,function(m){return (m[1]==='underinflated'?'कम':'ज़्यादा')+' हवा वाले टायर पर घिसाई दिखाता ट्रेड फुटप्रिंट'}],
 [/^Animated rotation pattern: (.*)$/,function(m){return 'रोटेशन पैटर्न का एनिमेशन: '+(tr(m[1])||m[1])}],
 [/^(.*), open in Google Maps$/,function(m){return m[1]+', Google Maps में खोलें'}],
 [/^Map of Kundan Tyre (.*)$/,function(m){return 'Kundan Tyre '+m[1]+' का नक्शा'}],
 [/^Call (\+91[\d ]+)$/,function(m){return 'कॉल करें '+m[1]}],
 [/^(.*)\. Please confirm the size on your tyre or door placard\.$/,function(m){return m[1]+'। कृपया साइज़ अपने टायर या दरवाज़े के प्लेकार्ड पर जाँच लें।'}],
 [/^We do not have (.+) listed online yet\. (.*)$/,function(m){return m[1]+' अभी ऑनलाइन लिस्ट में नहीं है। '+(tr(m[2])||m[2])}],
 [/^(?:Load and speed (.*?)\. )?Compatible with (\d+) vehicles? in our catalogue\.$/,function(m){return (m[1]?'लोड और स्पीड '+m[1]+'। ':'')+'हमारी सूची में '+m[2]+' गाड़ियों के साथ मेल खाता है।'}],
 [/^Fitment reference: (.*)$/,function(m){return 'फिटमेंट संदर्भ: '+m[1]}],
 [/^Enquire for (.*)$/,function(m){return m[1]+' के लिए पूछताछ करें'}],
 [/^See all (.*) tyres?(.*)$/,function(m){return 'सभी '+m[1]+' टायर देखें'+m[2]}],
 [/^(.*) range$/,function(m){return m[1]+' रेंज'}],
 [/^Ask about (.*)$/,function(m){return m[1]+' के बारे में पूछें'}],
 [/^We have not listed individual (.*) products online yet\. Send us your size and we will reply with options\.$/,function(m){return 'हमने अभी '+m[1]+' के अलग-अलग प्रोडक्ट ऑनलाइन नहीं डाले हैं। अपना साइज़ भेजिए, हम विकल्पों के साथ जवाब देंगे।'}]
];

function tr(en,isAttr){
  var k=norm(en);if(!k)return null;
  if(isAttr&&D.A[k])return D.A[k];
  if(D.T[k])return D.T[k];
  if(isAttr&&D.A[k.replace(/\.$/,'')])return D.A[k.replace(/\.$/,'')];
  for(var i=0;i<PAT.length;i++){var m=k.match(PAT[i][0]);if(m){var r=PAT[i][1](m);if(r)return r}}
  return null;
}

var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,CODE:1};
function doText(n){
  var p=n.parentNode;if(!p||SKIP[p.nodeName])return;
  if(n.__en===undefined||(n.__hi!=null&&n.nodeValue!==n.__hi)||(n.__hi==null&&n.nodeValue!==n.__en)){n.__en=n.nodeValue;n.__hi=null}
  if(p.nodeName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',n.__en);
  if(lang==='hi'){
    if(n.__hi!=null)return;
    var t=(p.getAttribute&&p.getAttribute('data-hi'))||tr(n.__en);
    if(t){n.__hi=n.__en.match(/^\s*/)[0]+t+n.__en.match(/\s*$/)[0];n.nodeValue=n.__hi}
  }else if(n.__hi!=null){n.nodeValue=n.__en;n.__hi=null}
}
function doAttr(el,a){
  var v=el.getAttribute(a);if(v==null)return;
  var s=el.__ea||(el.__ea={}),r=s[a];
  if(!r||(r.hi!=null&&v!==r.hi)||(r.hi==null&&v!==r.en)){r=s[a]={en:v,hi:null}}
  if(lang==='hi'){
    if(r.hi!=null)return;
    var t=tr(r.en,true);if(t){r.hi=t;el.setAttribute(a,t)}
  }else if(r.hi!=null){el.setAttribute(a,r.en);r.hi=null}
}
function doEl(el){for(var i=0;i<ATTRS.length;i++)if(el.hasAttribute&&el.hasAttribute(ATTRS[i]))doAttr(el,ATTRS[i])}
function walk(root){
  if(!root)return;
  if(root.nodeType===3){doText(root);return}
  if(root.nodeType!==1)return;
  if(SKIP[root.nodeName])return;
  doEl(root);
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,null),n;
  while((n=tw.nextNode())){n.nodeType===3?doText(n):doEl(n)}
}

var busy=false,mo=new MutationObserver(function(recs){
  if(busy)return;busy=true;
  try{recs.forEach(function(r){
    if(r.type==='characterData')doText(r.target);
    else if(r.type==='attributes')doAttr(r.target,r.attributeName);
    else r.addedNodes.forEach(walk);
  })}finally{busy=false}
});
function observe(on){
  mo.disconnect();
  if(on)mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}

function paintToggle(){
  var b=document.querySelector('.lt');if(!b)return;
  b.setAttribute('aria-pressed',lang==='hi');
  b.querySelectorAll('i').forEach(function(i){i.classList.toggle('on',i.dataset.l===lang)});
  b.title=lang==='hi'?'Switch to English':'हिंदी में देखें';
}
function apply(){
  busy=true;
  document.documentElement.lang=lang==='hi'?'hi':'en';
  walk(document.body);
  busy=false;
  observe(true);
  paintToggle();
}
function setLang(l){
  lang=l==='hi'?'hi':'en';
  try{localStorage.setItem(KEY,lang)}catch(e){}
  apply();
  try{document.dispatchEvent(new CustomEvent('kt-lang',{detail:lang}))}catch(e){}
}
function buildToggle(){
  var bar=document.querySelector('header .bar'),burger=document.querySelector('.burger');
  if(!bar||bar.querySelector('.lt'))return;
  var b=document.createElement('button');b.type='button';b.className='lt';
  b.setAttribute('aria-label','Language: English / हिंदी');
  b.innerHTML='<i data-l="en">EN</i><i data-l="hi">हिं</i>';
  b.onclick=function(){setLang(lang==='hi'?'en':'hi')};
  burger?bar.insertBefore(b,burger):bar.appendChild(b);
}

/* Original English of an element (so scripts can still compare against English words). */
function en(el){
  if(!el)return '';
  var out='',tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n;
  while((n=tw.nextNode()))out+=(n.__en!==undefined&&n.__hi!=null?n.__en:n.nodeValue);
  return out;
}
window.I18N={en:en,set:setLang,get lang(){return lang},tr:tr};

buildToggle();
apply();
})();
