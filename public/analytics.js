// Section-wise behaviour analytics for GA4 (G-6821TNT36E). No layout impact.
(function(){
'use strict';
var start=Date.now(),maxScroll=0,seen={},visibleSince={};
function send(name,params){try{params=params||{};params.page_path=location.pathname;if(typeof gtag==='function'){gtag('event',name,params);}else{window.dataLayer=window.dataLayer||[];window.dataLayer.push(Object.assign({event:name},params));}}catch(e){}}
function clean(s){return (s||'').replace(/\s+/g,' ').trim().slice(0,100);}
function label(el){var h=el.querySelector&&el.querySelector('h1,h2,h3');return clean(el.id||(h&&h.textContent)||el.getAttribute('aria-label')||el.className);}
var marks=[25,50,75,90,100],fired={};
function onScroll(){var d=document.documentElement,h=Math.max(d.scrollHeight,document.body?document.body.scrollHeight:0)-innerHeight;var p=h>0?Math.min(100,Math.round((scrollY/h)*100)):100;if(p>maxScroll)maxScroll=p;marks.forEach(function(m){if(p>=m&&!fired[m]){fired[m]=1;send('scroll_depth',{percent_scrolled:m});}});}
addEventListener('scroll',onScroll,{passive:true});
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(entries){entries.forEach(function(en){var el=en.target,name=label(el),key=name+'|'+el.className;if(en.isIntersecting&&en.intersectionRatio>=0.35){if(!seen[key]){seen[key]=1;var kind=el.classList.contains('card')?'template_view':(el.classList.contains('tier')||/^pricing-/.test(el.id||''))?'pricing_view':'section_view';send(kind,{section_name:name,section_id:el.id||''});}visibleSince[key]=Date.now();}else if(visibleSince[key]){var secs=Math.min(600,Math.round((Date.now()-visibleSince[key])/1000));delete visibleSince[key];if(secs>=2)send('time_on_section',{section_name:name,seconds:secs});}});},{threshold:[0,0.35,0.6]}):null;
function scan(){if(!io)return;document.querySelectorAll('section[id],footer,.card,.tier,[id^="pricing-"]').forEach(function(el){if(!el.dataset.ehTracked){el.dataset.ehTracked='1';io.observe(el);}});}
function init(){scan();onScroll();var n=0,t=setInterval(function(){scan();if(++n>10)clearInterval(t);},1000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a,button');if(!a)return;var text=clean(a.textContent),href=a.href||'',card=a.closest&&a.closest('.card,section,[id^="pricing-"]'),ctx=card?label(card):'';var name=null;if(/order now/i.test(text))name='order_now_click';else if(/wa\.me|whatsapp/i.test(href+text))name='whatsapp_click';else if(/^mailto:/i.test(href))name='email_click';else if(/excel automation/i.test(text))name='excel_menu_click';else if(/back to home/i.test(text))name='back_home_click';else if(/book|contact|start a project|get a quote/i.test(text))name='cta_click';if(name)send(name,{link_text:text,link_url:href.slice(0,200),section_name:ctx});},true);
var beat=0,bt=setInterval(function(){if(document.visibilityState!=='visible')return;beat+=30;send('engaged_heartbeat',{elapsed_seconds:beat});if(beat>=600)clearInterval(bt);},30000);
addEventListener('pagehide',function(){send('page_engaged_time',{seconds:Math.min(3600,Math.round((Date.now()-start)/1000)),max_scroll_percent:maxScroll});});
})();
