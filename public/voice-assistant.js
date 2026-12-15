/* Voice Assistant for Emon Howlader portfolio.
   Customer speaks (or types), assistant replies in voice + text.
   Bengali -> Bengali, English -> English. Profession topics only.
   Tries /api/voice-chat (Cloudflare Workers AI when binding is set);
   falls back to built-in knowledge engine. No API keys in frontend. */
(function () {
  'use strict';
  if (window.__voiceAssistantLoaded) return;
  window.__voiceAssistantLoaded = true;

  var EMAIL = 'emonhowlader921@gmail.com';
  var PAGES = [
    { keys: ['hang tag', 'হ্যাং ট্যাগ', 'হ্যাংট্যাগ', 'care label', 'কেয়ার লেবেল', 'woven', 'ওভেন', 'neck label', 'label design', 'লেবেল ডিজাইন', 'garments accessories', 'গার্মেন্টস অ্যাক্সেসরিজ', 'trim', 'ট্রিম'],
      url: '/services/garments-accessories-design/', title: 'Hang Tag and Care Label Artwork Design' },
    { keys: ['indesign automation', 'ইনডিজাইন অটোমেশন', 'data merge', 'ডাটা মার্জ', 'bulk label', 'বাল্ক'],
      url: '/excel-to-indesign-automation-hang-tag-label/', title: 'Excel to InDesign Automation for Hang Tags and Labels' },
    { keys: ['indesign', 'ইনডিজাইন'],
      url: '/services/indesign-automation/', title: 'InDesign Automation Service' },
    { keys: ['excel template', 'এক্সেল টেমপ্লেট', 'macro', 'ম্যাক্রো', 'erp', 'ইআরপি', 'excel automation', 'এক্সেল অটোমেশন', 'excel', 'এক্সেল'],
      url: '/excel/', title: 'Excel Automation Templates — Download Demos' },
    { keys: ['barcode', 'বারকোড', 'qr', 'কিউআর'],
      url: '/services/garments-accessories-design/', title: 'Barcode and QR Label Design' },
    { keys: ['prepress', 'pre-press', 'প্রিপ্রেস', 'print ready', 'প্রিন্ট রেডি', 'carton', 'কার্টন', 'polybag', 'পলিব্যাগ'],
      url: '/services/pre-press-print-production/', title: 'Apparel Trim Prepress Artwork' },
    { keys: ['graphic design', 'গ্রাফিক ডিজাইন', 'designer', 'ডিজাইনার'],
      url: '/services/graphic-design/', title: 'Graphic Designer for Garments Accessories' },
    { keys: ['bangladesh', 'বাংলাদেশ', 'dhaka', 'ঢাকা', 'gazipur', 'গাজীপুর'],
      url: '/bangladesh-apparel-trim-prepress-guide/', title: 'Garments Accessories Label Design Service in Bangladesh' },
    { keys: ['faq', 'question', 'প্রশ্ন', 'how to start', 'কীভাবে শুরু', 'কিভাবে শুরু'],
      url: '/faq/', title: 'FAQ — How Work Starts' }
  ];

  function isBengali(t) {
    if (/[\u0980-\u09FF]/.test(t || '')) return true;
    /* Banglish typing (e.g. "dam koto", "kaj korte chai") is Bengali too. */
    return /\b(dam|koto|taka|kaj|korte|chai|lagbe|hobe|koren|korbo|amar|apnar|kivabe|kobe|din|mas|bochor|oviggota|jogajog|script banan|baniye|dekhun|bolun|assalamu)\b/i.test(t || '');
  }
  function matchPage(t) {
    var s = (t || '').toLowerCase();
    for (var i = 0; i < PAGES.length; i++)
      for (var j = 0; j < PAGES[i].keys.length; j++)
        if (s.indexOf(PAGES[i].keys[j]) !== -1) return PAGES[i];
    return null;
  }
  function has(s, words) {
    for (var i = 0; i < words.length; i++) if (s.indexOf(words[i]) !== -1) return true;
    return false;
  }

  function buildReply(text, bnOverride) {
    var bn = bnOverride !== undefined ? bnOverride : isBengali(text), s = (text || '').toLowerCase(), page = matchPage(text);
    var reply = null;
    if (has(s, ['সিকিউর', 'secure', 'security', 'নিরাপদ'])) {
      reply = bn ? 'আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, অন্য কারো সাথে share করা হয় না। কাজ শেষ হলে চাইলে file delete করে দেওয়া হয়। নিশ্চিন্তে sample পাঠাতে পারেন।'
                 : 'Your data is used only for your job and never shared with anyone else. After delivery, files can be deleted on request. You can safely send a sample.';
    } else if (has(s, ['ইনফরমেশন', 'information', 'কি কি দিতে হবে', 'কী কী দিতে'])) {
      reply = bn ? 'শুধু তিনটা জিনিস লাগবে: আপনার design/sample file, Excel/CSV data, আর size-colour-barcode-এর condition। আমরা template বানিয়ে test করে print-ready করে দেবো। Sample পাঠালেই শুরু করা যাবে।'
                 : 'We need just three things: your design or sample file, the Excel/CSV data, and your size, colour and barcode conditions. We build the template, test it, and deliver print-ready files.';
    } else if (has(s, ['ফিচার', 'feature', 'benefit', 'সুবিধা'])) {
      reply = bn ? 'Template-এর feature: Excel data auto বসে, barcode/QR auto তৈরি হয়, size-colour-serial condition অনুযায়ী বদলায়, ভুল কমে আর bulk কাজ মিনিটে হয়। আপনি শুধু data বদলাবেন, বাকিটা template করবে।'
                 : 'Template features: Excel data flows in automatically, barcodes/QR generate themselves, size, colour and serial follow your conditions, mistakes drop and bulk work takes minutes.';
    } else if (has(s, ['অটোমেশনটা', 'automation কিভাবে', 'কিভাবে বানাও', 'কীভাবে বানাও'])) {
      reply = bn ? 'আমরা প্রথমে আপনার কাজটা বুঝি, তারপর InDesign template আর script বানাই যাতে Excel data নিজে নিজে design-এ বসে যায়। Test করে দেখিয়ে তারপর delivery দিই।'
                 : 'First we understand your job, then build the InDesign template and script so Excel data flows into the design by itself. We test it, show you, then deliver.';
    } else if (has(s, ['indesign','ইনডিজাইন']) && has(s, ['কি কি','কী কী','কি কাজ','নিয়ে','what']) && !has(s,['template','টেমপ্লেট','feature','ফিচার'])) {
      reply = bn ? 'InDesign-এ আমরা hang tag, label, barcodeসহ print-ready artwork করি, Excel থেকে data merge করে bulk file বানাই, আর template/script দিয়ে পুরো কাজটা automation করি।'
                 : 'In InDesign we make print-ready hang tags and labels with barcodes, merge Excel data for bulk files, and automate the whole job with templates and scripts.';
    } else     if (!has(s, ['indesign','ইনডিজাইন','template','টেমপ্লেট']) && has(s, ['কি কি কাজ', 'কী কী কাজ', 'কি কাজ করো', 'কী কাজ', 'services', 'what do you do', 'what work', 'কাজ করো', 'সার্ভিস'])) {
      reply = bn ? 'আমরা InDesign automation, Excel automation আর Illustrator script নিয়ে কাজ করি। আপনার আসলে কোন related কাজ দরকার, আমাকে বলুন—সেই অনুযায়ী বলছি।'
                 : 'We work with InDesign automation, Excel automation and Illustrator scripts. Which kind of work do you actually need? Tell me, and I will guide you accordingly.';
    } else if (has(s, ['indesign template', 'ইনডিজাইন টেমপ্লেট', 'template নিয়ে', 'টেমপ্লেট নিয়ে'])) {
      reply = bn ? 'InDesign template দিয়ে Excel/CSV data থেকে একসাথে অনেক hang tag, label, barcodeসহ print-ready file auto তৈরি হয়। Template-এ size, colour, barcode, QR, serial number—সব condition অনুযায়ী set করে দেওয়া হয়, যাতে manual কাজ ছাড়াই bulk কাজ হয়। এই পেজটা একটু দেখুন।'
                 : 'With an InDesign template, Excel or CSV data automatically creates many print-ready hang tags and labels with barcodes. Size, colour, barcode, QR and serial numbers are set to your condition, so bulk work happens without manual typing. Please take a look at this page.';
    } else if (has(s, ['hang tag', 'হ্যাং ট্যাগ']) && has(s, ['automation', 'help', 'কীভাবে', 'কিভাবে', 'সুবিধা'])) {
      reply = bn ? 'Hang tag automation-এ Excel-এর data—style, size, price, barcode—সরাসরি InDesign template-এ বসে যায়। একবার template তৈরি হলে শত শত tag ভুল ছাড়া, দ্রুত print-ready হয়। এই পেজটা একটু দেখুন।'
                 : 'In hang tag automation, Excel data like style, size, price and barcode flows straight into the InDesign template. Once the template is ready, hundreds of tags become print-ready quickly and without typing mistakes. Please take a look at this page.';
    } else     if (has(s, ['script', 'স্ক্রিপ্ট', 'স্ক্রিপ্ট জেনারেট', 'automation script'])) {
      reply = bn ? 'হ্যাঁ, InDesign, Excel আর Illustrator-এর script আপনার condition অনুযায়ী বানিয়ে দেওয়া হয়। এটা paid service, free নয়। আপনার total details বলুন বা email করুন—দাম কাজ দেখে Emon নিজে confirm করবেন।'
                 : 'Yes, scripts for InDesign, Excel and Illustrator are made to your exact condition. This is a paid service, not free. Please share your total details by email, and Emon will confirm the price himself.';
    } else if (has(s, ['price', 'cost', 'দাম', 'কত টাকা', 'রেট', 'charge', 'dam', 'koto taka', 'rate koto'])) {
      if (has(s, ['excel', 'এক্সেল', 'template', 'টেমপ্লেট', 'macro', 'ম্যাক্রো']))
        reply = bn ? 'Excel template-এর দাম $5, $20 আর $50—ERP package $100। Demo download করে আগে দেখতে পারবেন।'
                   : 'Excel templates are $5, $20 and $50, and the ERP package is $100. You can download a demo first.';
      else
        reply = bn ? 'Custom কাজের দাম কাজটা দেখে Emon নিজে confirm করবেন। আপনার কাজের বিবরণ email করে দিন, তিনি জানিয়ে দেবেন।'
                   : 'For custom work, Emon confirms the price himself after seeing the job. Please email your job details and he will reply.';
    } else if (has(s, ['deadline', 'time', 'কত দিন', 'কতদিন', 'সময়', 'ডেডলাইন', 'delivery', 'ডেলিভারি', 'koto din', 'kotodin', 'kobe pabo'])) {
      reply = bn ? 'ছোট কাজ সাধারণত 1 দিনে, আর বড় কাজ 3 থেকে 7 কর্মদিবসে delivery দেওয়া হয়।'
                 : 'Small jobs usually take 1 day, and bigger jobs take 3 to 7 working days.';
    } else if (has(s, ['order', 'অর্ডার', 'buy', 'কিনতে', 'start', 'শুরু', 'hire', 'কাজ দিতে', 'kaj dite', 'kaj korte chai', 'kinte chai'])) {
      reply = bn ? 'কাজ শুরু করতে আপনার data বা sample আর কী লাগবে সেটা email করুন। Template হলে Excel page থেকে Order Now চাপলেই হবে।'
                 : 'To start, email your data or sample and what you need. For a template, use Order Now on the Excel page.';
    } else if (has(s, ['experience', 'অভিজ্ঞতা', 'who is', 'কে তিনি', 'about emon', 'সম্পর্কে জানতে', 'oviggota', 'koto bochor'])) {
      reply = bn ? 'Emon Howlader একজন Senior Graphic Designer, 19 বছরের বেশি অভিজ্ঞতা—garments accessories design আর InDesign ও Excel automation-এ।'
                 : 'Emon Howlader is a Senior Graphic Designer with 19+ years in garments accessories design and InDesign and Excel automation.';
    } else if (has(s, ['contact', 'যোগাযোগ', 'email', 'ইমেইল', 'whatsapp', 'হোয়াটসঅ্যাপ', 'jogajog'])) {
      reply = bn ? 'Email করুন ' + EMAIL + ' ঠিকানায়, অথবা page-এর WhatsApp button ব্যবহার করুন।'
                 : 'Email ' + EMAIL + ', or use the WhatsApp button on this page.';
    } else if (page) {
      reply = bn ? 'হ্যাঁ, এই কাজটা Emon করেন। এই পেজটা একটু দেখুন—ওখানে বিস্তারিত আছে।'
                 : 'Yes, Emon does this work. Please take a look at this page for details.';
    } else if (has(s, ['hello', 'hi', 'হ্যালো', 'আসসালামু', 'salam'])) {
      reply = bn ? 'আসসালামু আলাইকুম! আমি Emon-এর Voice Assistant। Hang tag, label, InDesign automation বা Excel template নিয়ে প্রশ্ন করুন।'
                 : 'Hello! I am Emon\u2019s Voice Assistant. Ask me about hang tags, labels, InDesign automation or Excel templates.';
    } else {
      reply = bn ? 'হ্যাঁ, আমি সাহায্য করতে ইচ্ছুক আছি। বলুন, আপনার কি লাগবে? কি সমস্যা face করছেন, কি চাচ্ছেন—একটু বিস্তারিত বলুন, তাহলে আপনার problem অনুযায়ী solution বলতে পারবো।'
                 : 'Yes, I am happy to help. Tell me, what do you need? What problem are you facing and what are you looking for? Share a little detail and I will suggest the right solution.';
      page = null;
    }
    return { reply: reply, page: page, lang: bn ? 'bn-BD' : 'en-US' };
  }
  function localReply(text) {
    var r = buildReply(text);
    /* English spoken fallback for devices with no Bengali voice installed. */
    r.speakFallback = r.lang.indexOf('bn') === 0 ? buildReply(text, false).reply : null;
    return r;
  }

  /* ---------- UI ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#va-btn{position:fixed;right:14px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#0b2a5b,#0891b2);color:#fff;border:1px solid rgba(103,232,249,.6);border-radius:999px;padding:8px 13px;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 28px rgba(8,145,178,.45)}' +
    '#va-btn:hover{filter:brightness(1.15)}#va-btn .va-dot{width:10px;height:10px;border-radius:50%;background:#22d3ee;animation:vaPulse 1.6s infinite}' +
    '@keyframes vaPulse{0%,100%{opacity:1}50%{opacity:.3}}' +
    '#va-panel{position:fixed;right:14px;bottom:70px;z-index:9999;width:min(380px,calc(100vw - 36px));max-height:min(560px,calc(100vh - 190px));display:none;flex-direction:column;background:#071a38;color:#eaf6ff;border:1px solid rgba(103,232,249,.45);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:400 15px/1.5 system-ui,sans-serif;overflow:hidden}' +
    '#va-panel.open{display:flex}' +
    '#va-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:linear-gradient(135deg,#0b2a5b,#0e7490)}' +
    '#va-head b{font-size:16px}#va-head small{display:block;opacity:.85;font-weight:400}' +
    '#va-close{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}' +
    '#va-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}' +
    '.va-msg{max-width:88%;padding:10px 13px;border-radius:16px;white-space:pre-wrap;word-break:break-word}' +
    '.va-user{align-self:flex-end;background:#0891b2;color:#fff;border-bottom-right-radius:4px}' +
    '.va-bot{align-self:flex-start;background:rgba(255,255,255,.09);border:1px solid rgba(103,232,249,.25);border-bottom-left-radius:4px}' +
    '.va-card{align-self:flex-start;background:rgba(34,211,238,.12);border:1px solid rgba(103,232,249,.5);border-radius:14px;padding:12px 14px;max-width:88%}' +
    '.va-card a{color:#67e8f9;font-weight:700;text-decoration:none}.va-card a:hover{text-decoration:underline}' +
    '#va-status{padding:0 14px;font-size:13px;color:#a5f3fc;min-height:18px}' +
    '#va-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(103,232,249,.25)}' +
    '#va-input{flex:1;background:rgba(255,255,255,.08);border:1px solid rgba(103,232,249,.35);border-radius:999px;color:#fff;padding:10px 14px;font:inherit;min-width:0}' +
    '#va-mic,#va-send{border:0;border-radius:50%;width:44px;height:44px;flex:0 0 44px;cursor:pointer;font-size:19px;color:#fff;background:#0891b2}' +
    '#va-mic.listening{background:#dc2626;animation:vaPulse 1s infinite}' +
    '#va-foot{display:flex;gap:8px;padding:0 12px 12px}' +
    '#va-mail{flex:1;background:rgba(255,255,255,.08);color:#a5f3fc;border:1px solid rgba(103,232,249,.4);border-radius:999px;padding:9px;cursor:pointer;font:600 13px system-ui,sans-serif}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'va-btn'; btn.type = 'button';
  btn.setAttribute('aria-label', 'Open voice chat');
  btn.innerHTML = '<span class="va-dot"></span>🎙️ Voice Chat';
  document.body.appendChild(btn);

  var panel = document.createElement('section');
  panel.id = 'va-panel'; panel.setAttribute('aria-label', 'Voice Assistant chat');
  panel.innerHTML =
    '<div id="va-head"><div><b>Voice Assistant</b><small>Emon Howlader — design &amp; automation</small></div>' +
    '<button id="va-lang" type="button" aria-label="Mic language" style="background:rgba(255,255,255,.15);border:1px solid rgba(103,232,249,.5);color:#fff;border-radius:999px;padding:5px 11px;cursor:pointer;font:700 13px system-ui">বাংলা</button>'+
    '<button id="va-close" type="button" aria-label="Close">×</button></div>' +
    '<div id="va-msgs" aria-live="polite"></div><div id="va-status"></div>' +
    '<form id="va-form"><button id="va-mic" type="button" aria-label="Speak">🎙️</button>' +
    '<input id="va-input" type="text" maxlength="500" placeholder="Speak or type… / বলুন বা লিখুন…" autocomplete="off">' +
    '<button id="va-send" type="submit" aria-label="Send">➤</button></form>' +
    '<div id="va-foot"><button id="va-replay" type="button" aria-label="Hear reply again" style="flex:0 0 48px;background:rgba(255,255,255,.08);color:#a5f3fc;border:1px solid rgba(103,232,249,.4);border-radius:999px;padding:9px;cursor:pointer;font-size:16px">🔊</button><button id="va-mail" type="button">✉️ Send this chat to Emon by email</button></div>';
  document.body.appendChild(panel);
  [btn,panel].forEach(function(n){
    n.addEventListener('mouseenter',function(){document.querySelectorAll('body>*').forEach(function(el){if(el===btn||el===panel)return;var cs=getComputedStyle(el);if(cs.position==='fixed'&&el.offsetWidth<220&&el.offsetHeight<220&&(parseInt(cs.zIndex||0)>900||cs.pointerEvents==='none')){el.dataset.vaHidden='1';el.style.visibility='hidden';}});});
    n.addEventListener('mouseleave',function(){document.querySelectorAll('[data-va-hidden]').forEach(function(el){el.style.visibility='';delete el.dataset.vaHidden;});});
  });
  var cst=document.createElement('style');cst.textContent='#va-btn,#va-panel,#va-panel *{cursor:pointer!important} #va-input{cursor:text!important}';document.head.appendChild(cst);

  var msgs = panel.querySelector('#va-msgs'), status = panel.querySelector('#va-status');
  var input = panel.querySelector('#va-input'), micBtn = panel.querySelector('#va-mic');
  var transcript = [], greeted = false, recog = null, listening = false;
  var micLang = 'bn-BD';
  var langBtn = panel.querySelector('#va-lang');
  function paintLang(){ langBtn.textContent = micLang === 'bn-BD' ? 'বাংলা 🎙️' : 'English 🎙️'; }
  paintLang();
  langBtn.addEventListener('click', function(){ micLang = micLang === 'bn-BD' ? 'en-US' : 'bn-BD'; paintLang(); status.textContent = micLang === 'bn-BD' ? 'Mic ভাষা: বাংলা' : 'Mic language: English'; });

  function addMsg(text, who) {
    var d = document.createElement('div');
    d.className = 'va-msg ' + (who === 'user' ? 'va-user' : 'va-bot');
    d.textContent = text; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    transcript.push((who === 'user' ? 'Customer: ' : 'Assistant: ') + text);
  }
  function addCard(page, bn) {
    var d = document.createElement('div'); d.className = 'va-card';
    d.innerHTML = (bn ? 'এই পেজটা একটু দেখুন:<br>' : 'Please take a look at this page:<br>') +
      '<a href="' + page.url + '">' + page.title + ' →</a>';
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    transcript.push('Assistant showed page: ' + page.title + ' (' + page.url + ')');
  }
  var lastSpoken = null;
  function speak(text, lang, fallbackText) {
    try {
      if (!('speechSynthesis' in window)) {
        status.textContent = 'এই browser-এ voice reply চলবে না, লেখা reply দেখুন।';
        return;
      }
      var voices = speechSynthesis.getVoices() || [];
      var pool = voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(lang.slice(0, 2)) === 0; });
      var sweet = pool.filter(function (x) { return /female|woman|zira|aria|jenny|samantha|google.*(বাংলা|bengali|english)|microsoft.*(aria|jenny|zira)/i.test(x.name); })[0];
      var v = sweet || pool[0];
      var useText = text, useLang = lang;
      if (!v && lang.indexOf('bn') === 0 && fallbackText) {
        /* Many Windows PCs have no Bengali voice: Bengali text then stays
           silent. Speak the English version instead, keep Bengali on screen. */
        useText = fallbackText; useLang = 'en-US';
        var enPool = voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf('en') === 0; });
        v = enPool.filter(function (x) { return /female|zira|aria|jenny|samantha/i.test(x.name); })[0] || enPool[0];
        status.textContent = 'এই device-এ বাংলা voice নেই, তাই voice-এ English বলছি, লেখা বাংলাতেই আছে।';
      }
      lastSpoken = { text: text, lang: lang, fallbackText: fallbackText };
      var go = function () {
        var u = new SpeechSynthesisUtterance(useText);
        u.lang = useLang; u.pitch = 1.05; u.rate = 0.92; /* sweet, soft voice */
        if (v) u.voice = v;
        u.onerror = function (e) {
          if (e.error && e.error !== 'interrupted' && e.error !== 'canceled')
            status.textContent = 'Voice শোনা যাচ্ছে না (' + e.error + ') — লেখা reply দেখুন, বা 🔊 চেপে আবার শুনুন।';
        };
        try { speechSynthesis.resume(); } catch (e) {}
        speechSynthesis.speak(u);
      };
      if (speechSynthesis.speaking || speechSynthesis.pending) {
        speechSynthesis.cancel();
        /* Chrome drops an utterance spoken in the same tick as cancel(). */
        setTimeout(go, 80);
      } else {
        go();
      }
    } catch (e) { /* text reply already shown */ }
  }
  function answer(text) {
    var local = localReply(text);
    var done = function (r) {
      addMsg(r.reply, 'bot');
      if (r.page) addCard(r.page, r.lang.indexOf('bn') === 0);
      status.textContent = '';
      speak(r.reply, r.lang, r.speakFallback);
    };
    /* Reply + speak immediately (inside the tap gesture) so browser voice is not blocked. */
    done(local);
    fetch('/api/voice-chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text.slice(0, 500), lang: local.lang })
    }).then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.reply && String(data.reply) !== local.reply) {
          addMsg(String(data.reply).slice(0, 800), 'bot');
          speak(String(data.reply).slice(0, 800), local.lang, null);
        }
      }).catch(function () {});
  }
  function submitText(text) {
    text = (text || '').trim(); if (!text) return;
    addMsg(text, 'user'); input.value = ''; answer(text);
  }

  btn.addEventListener('click', function () {
    panel.classList.toggle('open'); try{var pu=new SpeechSynthesisUtterance('');speechSynthesis.speak(pu);}catch(e){}
    if (panel.classList.contains('open') && !greeted) {
      greeted = true;
      addMsg('আসসালামু আলাইকুম! আমি সাহায্য করতে আছি। বলুন, আপনার কি লাগবে? কি সমস্যা face করছেন, কি চাচ্ছেন—ধীরে ধীরে বলুন, আমি শুনছি। / Hello! I am here to help. Tell me what you need and what problem you are facing.', 'bot');
      speak(micLang === 'bn-BD' ? 'আসসালামু আলাইকুম! আমি Emon-এর Voice Assistant। Hang tag, label, InDesign automation বা Excel template নিয়ে প্রশ্ন করুন।' : 'Hello! I am Emon\u2019s Voice Assistant. Ask me about hang tags, labels, InDesign automation or Excel templates.', micLang, 'Hello! I am Emon\u2019s Voice Assistant. Ask me about hang tags, labels, InDesign automation or Excel templates.');
    }
    if (panel.classList.contains('open')) input.focus();
  });
  panel.querySelector('#va-close').addEventListener('click', function () {
    panel.classList.remove('open');
    try { speechSynthesis.cancel(); } catch (e) {}
    if (recog && listening) recog.stop();
  });
  panel.querySelector('#va-form').addEventListener('submit', function (e) {
    e.preventDefault(); submitText(input.value);
  });
  panel.querySelector('#va-mail').addEventListener('click', function () {
    var body = 'Voice chat transcript from emonhowlader.pages.dev:\n\n' +
      (transcript.join('\n') || '(no messages yet)');
    window.location.href = 'mailto:' + EMAIL + '?subject=' +
      encodeURIComponent('Voice chat from your portfolio') + '&body=' + encodeURIComponent(body);
  });

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  micBtn.addEventListener('click', function () {
    if (!SR) {
      status.textContent = 'Voice input is not supported in this browser — please type instead. / এই browser-এ voice চলবে না, লিখে পাঠান।';
      input.focus(); return;
    }
    if (listening && recog) { recog.stop(); return; }
    recog = new SR();
    recog.lang = micLang;
    recog.interimResults = false; recog.maxAlternatives = 1;
    recog.onstart = function () {
      listening = true; micBtn.classList.add('listening');
      status.textContent = '🎙️ Listening… / শুনছি…';
    };
    recog.onresult = function (e) {
      var t = e.results[0][0].transcript;
      /* If Bengali was spoken but recognizer was in English, transcript still routes by keywords. */
      submitText(t);
    };
    recog.onerror = function (e) {
      status.textContent = e.error === 'not-allowed'
        ? 'Microphone permission denied — allow mic or type instead. / Mic permission দিন, নাহলে লিখুন।'
        : 'Mic error: '+e.error+' — Chrome/Edge browser-e try korun, ba likhe pathan. / আবার বলুন বা লিখুন।';
    };
    recog.onend = function () { listening = false; micBtn.classList.remove('listening'); };
    try { recog.start(); } catch (e) { status.textContent = 'Mic could not start — please type.'; }
  });
  panel.querySelector('#va-replay').addEventListener('click', function () {
    if (lastSpoken) speak(lastSpoken.text, lastSpoken.lang, lastSpoken.fallbackText);
    else speak(micLang === 'bn-BD' ? 'আসসালামু আলাইকুম! আমি Emon-এর Voice Assistant।' : 'Hello! I am Emon\u2019s Voice Assistant.', micLang, 'Hello! I am Emon\u2019s Voice Assistant. Ask about hang tags, labels, InDesign automation or Excel templates.');
  });
  if ('speechSynthesis' in window) {
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged = function () { speechSynthesis.getVoices(); };
  }
})();
