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
    return /\b(dam|koto|taka|kaj|korte|chai|lagbe|hobe|koren|korbo|amar|apnar|kivabe|kobe|din|mas|bochor|oviggota|jogajog|script banan|baniye|dekhun|bolun|assalamu|banate|kemon|achen|kajer|apnader|tomra|dao|niye|banan|kalke|ajke|thake|koren|koro|ki|hobe|lagbe|scrpit|prise|lebel|barcod|hangtag)\b/i.test(t || '');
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

  function hasW(s, words){ for(var i=0;i<words.length;i++){ if(new RegExp('\\b'+words[i]+'\\b').test(s)) return true; } return false; }
  function buildReply(text, bnOverride) {
    var bn = bnOverride !== undefined ? bnOverride : isBengali(text), s = (text || '').toLowerCase().replace(/indesgin|indesing|indesignn/g,'indesign').replace(/\bexel\b/g,'excel').replace(/scrpit/g,'script').replace(/\bprise\b/g,'price').replace(/automtion/g,'automation').replace(/hangtag/g,'hang tag').replace(/barcod(?!e)/g,'barcode').replace(/lebel/g,'label').replace(/prosess/g,'process'), page = matchPage(s);
    var reply = null;
    function R(b,e){ reply = bn ? b : e; }
    var priceQ = !has(s,['experience','অভিজ্ঞতা','oviggota']) && has(s,['price','cost','দাম','কত টাকা','রেট','dam','koto taka','rate koto','how much']) || hasW(s,['charge']);
    if (has(s,['কেমন আছো','কেমন আছেন','how are you','kemon achen','kemon acho'])) {
      R('ভালো আছি, ধন্যবাদ। বলুন, আপনার কি কাজ লাগবে?','I am well, thank you. Tell me, what work do you need?'); page=null;
    } else if (has(s,['তোমার নাম','who are you','your name'])) {
      R('আমি Emon Howlader-এর Voice Assistant। বলুন, আপনার কি কাজ লাগবে?','I am Emon Howlader\u2019s Voice Assistant. Tell me, what work do you need?'); page=null;
    } else if (has(s,['আবহাওয়া','weather'])) {
      R('ওটা আমি বলতে পারবো না, তবে কাজের ব্যাপারে সাহায্য করতে পারি। আপনার কি কাজ লাগবে বলুন।','I cannot tell the weather, but I can help with work. Tell me what you need.'); page=null;
    } else if (has(s,['nda','এনডিএ','গোপনীয়','confidential'])) {
      R('আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, share করা হয় না। NDA লাগলে email করুন, Emon নিজে দেখে confirm করবেন।','Your data is used only for your job and never shared. If you need an NDA, email us and Emon will confirm himself.'); page=null;
    } else if (has(s,['সিকিউর','secure','security','নিরাপদ','safe','data after','share করবেন','data share','ডেটা','my data'])) {
      R('হ্যাঁ, নিরাপদ। আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, অন্য কারো সাথে share করা হয় না, কাজ শেষে চাইলে file delete করে দেওয়া হয়। Macro enable কেন লাগে তার guide-ও দেওয়া হয়, আগে demo দেখে নিতে পারবেন।','Yes, it is safe. Your data is used only for your job, never shared, and files can be deleted after delivery. You also get a guide on why macros need enabling, and you can see a demo first.');
    } else if (has(s,['প্রসিডিউর','procedure','process','how do you work','workflow','কাজের ধাপ','steps','কিভাবে কাজ করো','কীভাবে কাজ করো','কিভাবে কাজ করেন','kaj kivabe','kajer process','কাজ কিভাবে হয়'])) {
      R('আমাদের procedure হলো: প্রথমে আপনার sample, data আর condition বুঝি, তারপর template বা script বানাই, test করে proof দেখাই, আপনি approve করলে print-ready file বা delivery দিই। আপনার কাজটা কোন ধরনের বলুন।','Our process: first we understand your sample, data and conditions, then build the template or script, test it and show you a proof, and after your approval we deliver print-ready files. Tell me what kind of job yours is.');
    } else if (has(s,['proof','প্রুফ']) && has(s,['approve','অনুমোদন','bulk','আগে','না হলে'])) {
      R('হ্যাঁ, bulk-এর আগে proof দেখে approve করতে পারবেন। Proof approve না হলে ঠিক করে আবার দেখানো হয়, approve-এর পরই final delivery।','Yes, you approve the proof before bulk. If the proof is not approved, we fix it and show it again; final delivery comes after approval.');
    } else if (has(s,['revision','রিভিশন','support','সাপোর্ট','breaks','broken after','সমস্যা হলে','delivery এর পর','after delivery'])) {
      R('Delivery-র পর সমস্যা হলে support দেওয়া হয়, revision-এর ব্যাপারটা কাজ অনুযায়ী Emon নিজে confirm করবেন। সমস্যাটা email করে জানান, ঠিক করে দেওয়া হবে।','Support is available if something goes wrong after delivery; revision terms are confirmed by Emon for each job. Email the problem and it will be fixed.');
    } else if (has(s,['fix','repair','ঠিক করে','error দেয়','error দিচ্ছে','ভাঙা','not working','কাজ করছে না'])) {
      R('হ্যাঁ, পুরনো macro বা file error দিলে fix/repair করে দেখা যায়। File-টা আর error-এর বিবরণ email করুন, দেখে বলা যাবে।','Yes, we can fix or repair an existing macro or file. Email the file and the error details and we will check it.');
    } else if (hasW(s,['mac']) || has(s,['ম্যাক','windows','version','ভার্সন','excel 2016','excel 365','2016','365','চলবে'])) {
      R('Windows Excel-এ সবচেয়ে ভালো চলে। Mac বা পুরনো version-এ কিছু feature সীমিত হতে পারে, তাই আপনার Excel version-টা বলুন, order-এর আগে Emon confirm করে দেবেন।','It runs best on Windows Excel. On Mac or older versions some features may be limited, so tell us your Excel version and Emon will confirm before you order.');
    } else if (has(s,['payment কিভাবে','payment method','pay by','how to pay','পেমেন্ট','টাকা দেবো','refund','রিফান্ড','টাকা ফেরত'])) {
      R('Payment আর refund-এর নিয়মটা কাজ অনুযায়ী Emon নিজে confirm করবেন। Email করুন, তিনি বিস্তারিত জানিয়ে দেবেন।','Payment and refund terms are confirmed by Emon himself for each job. Please email and he will explain.');
      page=null;
    } else if (has(s,['moq','minimum order','সর্বনিম্ন'])) {
      R('Minimum order-এর ব্যাপারটা কাজ আর quantity অনুযায়ী Emon নিজে confirm করবেন। আপনার quantity আর কাজটা বলুন।','Minimum order depends on the job and quantity; Emon will confirm himself. Tell me your quantity and job.');
    } else if (has(s,['print','প্রিন্ট']) && has(s,['only design','or design','করো','করেন','সহ','লাগবে'])) {
      R('আমরা মূলত design, automation আর print-ready pre-press file বানাই। Printসহ লাগবে কিনা সেটা Emon নিজে confirm করবেন, আপনার quantity আর artwork পাঠান।','We mainly do design, automation and print-ready pre-press files. Whether printing is included is confirmed by Emon himself; send your quantity and artwork.');
    } else if (has(s,['অফিস কোথায়','where are you','located','location','কোথায় থাকো','কোথায় আছেন'])) {
      R('Emon Bangladesh থেকে কাজ করেন, আর online-এ সারা বিশ্বের client-এর কাজ করা হয়।','Emon works from Bangladesh and serves clients online worldwide.');
    } else if (has(s,['online','us এ','usa','আমেরিকা','বিদেশ'])) {
      R('হ্যাঁ, কাজটা online-এই হবে, আপনি US বা যেকোনো দেশে থাকলেও সমস্যা নেই। Sample আর details email করলেই শুরু করা যাবে।','Yes, the work is done online, wherever you are, including the USA. Email your sample and details to start.');
    } else if (has(s,['শেখাও','শেখান','teach','course','কোর্স','class','ক্লাস','training'])) {
      R('হ্যাঁ, Smart Automation by Emon-এ বাংলায় Excel আর automation শেখানো হয়। কোন topic শিখতে চান বলুন।','Yes, Excel and automation are taught in Bengali at Smart Automation by Emon. Tell me which topic you want to learn.');
    } else if (has(s,['guide','documentation','ডকুমেন্ট','নির্দেশিকা'])) {
      R('হ্যাঁ, কাজ শেষে file কিভাবে চালাবেন তার guide দেওয়া হয়, যাতে নিজেই ব্যবহার করতে পারেন।','Yes, you receive a guide on how to run the file yourself after delivery.');
    } else if (has(s,['test','টেস্ট']) && has(s,['number','সংখ্যা','correct','ঠিক','কিভাবে','how'])) {
      R('Delivery-র আগে আপনার data দিয়ে test করা হয়, সংখ্যা মিলিয়ে দেখা হয়, তারপর proof দেখিয়ে delivery দেওয়া হয়।','Before delivery we test with your data, check the numbers match, and show you a proof.');
    } else if (has(s,['own the code','locked','ownership','code locked'])) {
      R('Code locked থাকবে কিনা আর ownership-এর ব্যাপারটা কাজ অনুযায়ী Emon নিজে confirm করবেন, order-এর আগেই email-এ পরিষ্কার করে নেওয়া যাবে।','Whether the code stays locked and the ownership terms are confirmed by Emon himself; we can clear it by email before you order.');
    } else if (has(s,['demo','ডেমো'])) {
      R('হ্যাঁ, Excel template-এর demo download করে আগে দেখতে পারবেন। কোন template-টা দেখতে চান বলুন।','Yes, you can download an Excel template demo first. Tell me which template you want to see.');
    } else if (has(s,['erp','ইআরপি']) && (priceQ || hasW(s,['buy']) || has(s,['কিনতে','kinte']))) {
      R('ERP package-এর দাম $100। Demo download করে আগে দেখতে পারবেন, তারপর Order Now।','The ERP package is $100. Download the demo first, then use Order Now.');
    } else if (has(s,['কালকে','আজকে','জরুরি','urgent','tomorrow','today','lead time','how long','কত দিন','কতদিন','deadline','ডেডলাইন','koto din','kotodin','kobe pabo','সময় লাগবে','কবে পাবো','kalke','ajke','কবে দেবেন','কবে হবে'])) {
      R('ছোট কাজ সাধারণত 1 দিনে, বড় কাজ 3 থেকে 7 কর্মদিবসে হয়। জরুরি হলে sample-টা পাঠান, দেখে confirm করা যাবে আজকে বা কালকে হবে কিনা।','Small jobs usually take 1 day, bigger jobs 3 to 7 working days. If it is urgent, send the sample and we will confirm if today or tomorrow is possible.');
    } else if (has(s,['combine','মেলাতে','একসাথে মেলা','reconcile','consolidat'])) {
      R('হ্যাঁ, অনেক Excel file একসাথে combine করে reconcile করা আমাদের main কাজ। আপনার file কয়টা আর sample পাঠান, demo-ও দেখতে পারবেন।','Yes, combining many Excel files and reconciling them is our main work. Tell me how many files and send a sample; you can also see the demo.');
    } else if (has(s,['data merge','ডাটা মার্জ','csv','data indesign','excel data'])) {
      R('হ্যাঁ, CSV বা Excel থেকে InDesign data merge হয়, bulk label/tag auto তৈরি হয়। আপনার data আর design sample পাঠান।','Yes, InDesign data merge from CSV or Excel works, creating bulk labels and tags automatically. Send your data and design sample.');
    } else if (has(s,['barcode','বারকোড']) && has(s,['scan','স্ক্যান','retail'])) {
      R('হ্যাঁ, real barcode তৈরি হয় আর proof-এ scan test করে দেওয়া হয়, যাতে retail-এ scan হয়।','Yes, real barcodes are generated and scan-tested on the proof so they scan at retail.');
    } else if (has(s,['care label','কেয়ার লেবেল','কেয়ার লেবেলে']) && has(s,['কি কি','কী কী','থাকতে','contents','what','কি থাকে','thake'])) {
      R('Care label-এ সাধারণত Fibre content, care symbol, country of origin আর size থাকে। Buyer/market অনুযায়ী wording আপনি confirm করবেন, আমরা exactly বসিয়ে দেবো।','A care label usually carries fibre content, care symbols, country of origin and size. You confirm the wording for your buyer/market and we place it exactly.');
    } else if (has(s,['buyer']) && has(s,['artwork','data'])) {
      R('হ্যাঁ, buyer-এর artwork-এ Excel data auto বসিয়ে bulk print-ready করা যায়। Artwork আর data পাঠান।','Yes, Excel data can be placed automatically into the buyer artwork for bulk print-ready files. Send the artwork and data.');
    } else if (has(s,['illustrator','ইলাস্ট্রেটর']) && has(s,['resize','rename','export','batch','নাম বসা','artboard'])) {
      R('হ্যাঁ, Illustrator script দিয়ে batch resize, rename আর export (PDF/PNG/SVG) auto করা যায়, Excel থেকে নামও বসানো যায়। এটা paid service, আপনার file আর condition পাঠান, দাম Emon confirm করবেন।','Yes, an Illustrator script can batch resize, rename and export (PDF/PNG/SVG), and place names from Excel. It is a paid service; send your file and conditions and Emon will confirm the price.');
    } else if (has(s,['invoice','ইনভয়েস']) || has(s,['report','রিপোর্ট']) && has(s,['automate','অটোমেট','প্রতি মাসে','monthly','same'])) {
      R('হ্যাঁ, Excel থেকে invoice বা monthly report automation করা যায়, একই কাজ বারবার হাতে করতে হবে না। আপনার sample report/file পাঠান।','Yes, invoice or monthly report automation from Excel is possible, so the same work is not done by hand again. Send your sample file.');
    } else if (has(s,['ইনফরমেশন','information','কি কি দিতে হবে','কী কী দিতে','need from me','কি লাগবে শুরু','start করতে','শুরু করতে কি লাগবে','শুরু করতে','start korte'])) {
      R('শুরু করতে লাগবে আপনার sample/design file, Excel/CSV data, আর size-colour-barcode-এর condition। Excel কাজ হলে এখন কিভাবে করেন আর কেমন output চান সেটাও বলুন।','To start we need your sample or design file, Excel/CSV data, and size, colour and barcode conditions. For Excel work, also tell us how you do it now and what output you want.');
    } else if (has(s,['ফিচার','feature','benefit','সুবিধা'])) {
      R('Template-এর feature: Excel data auto বসে, barcode/QR auto তৈরি হয়, size-colour-serial condition অনুযায়ী বদলায়, ভুল কমে আর bulk কাজ মিনিটে হয়। আপনি শুধু data বদলাবেন, বাকিটা template করবে।','Template features: Excel data flows in automatically, barcodes/QR generate themselves, size, colour and serial follow your conditions, mistakes drop and bulk work takes minutes.');
    } else if (has(s,['hang tag','হ্যাং ট্যাগ']) && has(s,['automation','help','কীভাবে','কিভাবে','সাহায্য','সুবিধা'])) {
      R('Hang tag automation-এ Excel-এর data, style, size, price, barcode, সরাসরি InDesign template-এ বসে যায়। একবার template তৈরি হলে শত শত tag ভুল ছাড়া দ্রুত print-ready হয়।','In hang tag automation, Excel data like style, size, price and barcode flows straight into the InDesign template. Once ready, hundreds of tags become print-ready quickly without typing mistakes.');
    } else if (has(s,['অটোমেশনটা','automation কিভাবে','কিভাবে বানাও','কীভাবে বানাও','automation বানাতে','automate করা','automate my','automation চাই'])) {
      R('আমরা প্রথমে আপনার কাজটা বুঝি, sample আর data দেখি, তারপর template আর script বানাই যাতে data নিজে নিজে design বা report-এ বসে যায়। Test করে proof দেখিয়ে তারপর delivery দিই। আপনার কাজটা বলুন।','First we understand your job and look at the sample and data, then build the template and script so data flows into the design or report by itself. We test it, show a proof, then deliver. Tell me about your job.');
    } else if (has(s,['indesign','ইনডিজাইন']) && has(s,['কি কি','কী কী','কি কাজ','নিয়ে','what','ki kaj','niye']) && !has(s,['template','টেমপ্লেট','feature','ফিচার'])) {
      R('InDesign-এ আমরা hang tag, label, barcodeসহ print-ready artwork করি, Excel থেকে data merge করে bulk file বানাই, আর template/script দিয়ে পুরো কাজটা automation করি।','In InDesign we make print-ready hang tags and labels with barcodes, merge Excel data for bulk files, and automate the whole job with templates and scripts.');
    } else if (has(s,['excel','এক্সেল']) && has(s,['কি কি','কী কী','কি কাজ','নিয়ে','what','ki kaj','niye']) && !priceQ) {
      R('Excel-এ আমরা macro template, অনেক file consolidation, reconciliation, payroll, inventory আর ERP-type system বানাই। আপনার কোন সমস্যাটা বলুন।','In Excel we build macro templates, multi-file consolidation, reconciliation, payroll, inventory and ERP-type systems. Tell me your problem.');
    } else if (has(s,['illustrator','ইলাস্ট্রেটর']) && has(s,['কি','কী','what','নিয়ে','কাজ','ki kaj','niye','kaj'])) {
      R('Illustrator script দিয়ে repetitive design কাজ automate করি, size, colour, text বদল, batch export আর bulk artwork। আপনার কাজটা বলুন।','With Illustrator scripts we automate repetitive design work: size, colour and text changes, batch export and bulk artwork. Tell me about your job.');
    } else if (has(s,['script','স্ক্রিপ্ট'])) {
      R('হ্যাঁ, InDesign, Excel আর Illustrator-এর script আপনার condition অনুযায়ী বানিয়ে দেওয়া হয়। এটা paid service, free নয়। আপনার total details বলুন বা email করুন, দাম কাজ দেখে Emon নিজে confirm করবেন।','Yes, scripts for InDesign, Excel and Illustrator are made to your exact condition. This is a paid service, not free. Share your total details by email and Emon will confirm the price himself.');
    } else if (has(s,['indesign template','ইনডিজাইন টেমপ্লেট','template নিয়ে','টেমপ্লেট নিয়ে','টেমপ্লেট বানাও'])) {
      R('InDesign template দিয়ে Excel/CSV data থেকে একসাথে অনেক hang tag, label, barcodeসহ print-ready file auto তৈরি হয়। Size, colour, barcode, QR, serial, সব condition অনুযায়ী set করে দেওয়া হয়।','With an InDesign template, Excel or CSV data automatically creates many print-ready hang tags and labels with barcodes. Size, colour, barcode, QR and serial are set to your condition.');
    } else if (priceQ) {
      if (has(s,['custom','কাস্টম','macro','ম্যাক্রো','script','স্ক্রিপ্ট','hang tag','হ্যাং','design','ডিজাইন']))
        R('Custom কাজের দাম কাজটা দেখে Emon নিজে confirm করবেন। Sample আর details email করুন। Excel template হলে দাম $5, $20, $50, ERP $100।','For custom work Emon confirms the price himself after seeing the job. Email your sample and details. Excel templates are $5, $20 and $50, ERP $100.');
      else if (has(s,['excel','এক্সেল','template','টেমপ্লেট']))
        R('Excel template-এর দাম $5, $20 আর $50, ERP package $100। Demo download করে আগে দেখতে পারবেন।','Excel templates are $5, $20 and $50, and the ERP package is $100. You can download a demo first.');
      else
        R('কোন কাজের দাম জানতে চান বলুন, InDesign automation, Excel automation, নাকি Illustrator script? সেই অনুযায়ী দাম বলছি।','Which work do you want the price for, InDesign automation, Excel automation, or Illustrator script? Tell me and I will tell you.');
    } else if (has(s,['কি কি কাজ','কী কী কাজ','কি কাজ করো','কী কাজ','services','what do you do','what work','কাজ করো','সার্ভিস','offer','ki ki kaj','ki ki service','kaj koro'])) {
      R('আমরা InDesign automation, Excel automation আর Illustrator script নিয়ে কাজ করি। আপনার আসলে কোন related কাজ দরকার, আমাকে বলুন, সেই অনুযায়ী বলছি।','We work with InDesign automation, Excel automation and Illustrator scripts. Which kind of work do you actually need? Tell me, and I will guide you accordingly.');
    } else if (has(s,['হ্যাং ট্যাগ','hang tag']) && has(s,['লাগবে','need','৫০০০','5000','quantity'])) {
      R('হ্যাঁ, hang tag-এর artwork আর data automation করা হয়। Printসহ লাগবে নাকি শুধু print-ready file, সেটা বলুন, আর style, size, barcode data পাঠান।','Yes, hang tag artwork and data automation is done. Tell me if you need printing included or only print-ready files, and send style, size and barcode data.');
    } else if (has(s,['carton','কার্টন','polybag','পলিব্যাগ','woven','ওভেন','neck label','label design','লেবেল','garments accessories','designer','ডিজাইনার'])) {
      R('হ্যাঁ, carton, polybag, woven label, neck labelসহ garments accessories design আর print-ready artwork করা হয়। আপনার sample আর size/colour details পাঠান।','Yes, garments accessories design and print-ready artwork is done, including carton, polybag, woven and neck labels. Send your sample and size/colour details.');
    } else if (has(s,['experience','অভিজ্ঞতা','who is','কে তিনি','about emon','oviggota','koto bochor','কত বছর'])) {
      R('Emon Howlader একজন Senior Graphic Designer, 19 বছরের বেশি অভিজ্ঞতা, garments accessories design আর InDesign ও Excel automation-এ।','Emon Howlader is a Senior Graphic Designer with 19+ years in garments accessories design and InDesign and Excel automation.');
    } else if (has(s,['contact','যোগাযোগ','email','ইমেইল','whatsapp','হোয়াটসঅ্যাপ','jogajog','number','নম্বর'])) {
      R('Email করুন ' + EMAIL + ' ঠিকানায়, অথবা page-এর WhatsApp button ব্যবহার করুন।','Email ' + EMAIL + ', or use the WhatsApp button on this page.');
    } else if (has(s,['order','অর্ডার','কিনতে','hire','কাজ দিতে','kaj dite','kaj korte chai','kinte chai','start করবো','শুরু করবো','spreadsheet','কাজ আছে']) || hasW(s,['buy','start'])) {
      R('কাজ শুরু করতে আপনার কি কাজ, sample/data আর কি লাগবে সেটা বলুন বা email করুন। Template হলে Excel page থেকে Order Now চাপলেই হবে। আপনার spreadsheet বা কাজের সমস্যাটা বলুন, আমি শুনছি।','To start, tell me your need or email your sample/data. For a template, use Order Now on the Excel page. Tell me about your spreadsheet or job problem, I am listening.');
    } else if (has(s,['hello','হ্যালো','আসসালামু','salam']) || hasW(s,['hi'])) {
      R('আসসালামু আলাইকুম! আমি সাহায্য করতে আছি। বলুন, আপনার কি লাগবে, কি সমস্যা face করছেন?','Hello! I am here to help. Tell me what you need and what problem you are facing.');
      page=null;
    } else if (page) {
      R('হ্যাঁ, এই কাজটা Emon করেন। আপনার কাজের বিবরণটা একটু বলুন, sample থাকলে পাঠান, তাহলে ঠিকভাবে বলতে পারবো।','Yes, Emon does this work. Tell me a little about your job and send a sample if you have one, then I can guide you properly.');
    } else {
      R('হ্যাঁ, আমি সাহায্য করতে ইচ্ছুক আছি। বলুন, আপনার কি লাগবে? কি সমস্যা face করছেন, কি চাচ্ছেন, একটু বিস্তারিত বলুন, তাহলে আপনার problem অনুযায়ী solution বলতে পারবো।','Yes, I am happy to help. Tell me, what do you need? What problem are you facing and what are you looking for? Share a little detail and I will suggest the right solution.');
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
        status.textContent = '⚠️ এই device-এ বাংলা voice নেই, তাই শোনা যাবে English-এ, কিন্তু উপরের লেখা reply বাংলাতেই আছে।';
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
        if (data && data.reply && String(data.reply) !== local.reply && (local.lang.indexOf('bn') !== 0 || /[\u0980-\u09FF]/.test(String(data.reply)))) {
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
