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
    { keys: ['hang tag', 'হ্যাং ট্যাগ', 'হ্যাংট্যাগ', 'হ্যান্ডট্যাগ', 'হ্যান্ড ট্যাগ', 'care label', 'কেয়ার লেবেল', 'woven', 'ওভেন', 'neck label', 'label design', 'লেবেল ডিজাইন', 'garments accessories', 'গার্মেন্টস অ্যাক্সেসরিজ', 'trim', 'ট্রিম'],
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
    return /\b(dam|koto|taka|kaj|korte|chai|lagbe|hobe|koren|korbo|amar|apnar|kivabe|kobe|din|mas|bochor|oviggota|jogajog|script banan|baniye|dekhun|bolun|assalamu|banate|kemon|achen|kajer|apnader|tomra|dao|niye|banan|kalke|ajke|thake|koren|koro|ki|hobe|lagbe|scrpit|prise|lebel|barcod|hangtag|accha|vai|bhai|ekta|jante|somporke|parben|thik|ache|janaben|upay|shuru|jabe|somvob|bistarito|bujhiye|sahajjo|pabo|dorkar|dharona|vabchi|dhonnobad|shunun|bolchilam|arekta|kotha|chotto|koutuhol|theke|ektu|apni|somoy|thakle|doya|kore|hobe|lagbe|bolben|janabo|pathan|pathabo|dekhte|chai|korbo|korben|holo|gulo)\b/i.test(t || '');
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

  /* Embedded Q&A bank (QUESTION-BANK.md, 34 deduped intents) */
  var QBANK=[
   {k:['leading zero','শূন্য হার','zero lost','check digit','চেক ডিজিট','sequential','serial number','ক্রমিক'],b:'Barcode-এ leading zero আর check digit ঠিক রেখে তৈরি করা হয়, sequential serial-ও condition অনুযায়ী বসে। আপনার number range আর sample পাঠান, proof-এ scan test করে দেখানো হবে।',e:'Barcodes are generated keeping leading zeros and the correct check digit, and sequential serials follow your condition. Send your number range and sample; the proof is scan-tested.'},
   {k:['qr code','qr','কিউআর'],b:'হ্যাঁ, Excel column থেকে QR code auto তৈরি করে label/tag-এ বসানো যায়। কোন data QR-এ থাকবে বলুন।',e:'Yes, QR codes can be generated automatically from an Excel column and placed on labels/tags. Tell me what data the QR should carry.'},
   {k:['conditional','condition অনুযায়ী logo','customer requirement','logo বদল'],b:'হ্যাঁ, customer/condition অনুযায়ী logo বা barcode বদলে যাবে এমন template বানানো যায়। Condition-গুলো পাঠান।',e:'Yes, a template can switch logo or barcode by customer/condition. Send the conditions.'},
   {k:['multiple records','এক পেজে অনেক','per page','update merged','data বদলালে'],b:'এক পেজে অনেক label বসানো যায়, আর data বদলালে template থেকে আবার bulk file তৈরি হয়। Sample আর page size পাঠান।',e:'Many labels can sit on one page, and when data changes the template regenerates the bulk file. Send a sample and page size.'},
   {k:['power query','without vba','vba ছাড়া'],b:'কাজ অনুযায়ী VBA ছাড়া Power Query/formula দিয়েও automation হতে পারে। আপনার file আর output বলুন, Emon সঠিক পদ্ধতি confirm করবেন।',e:'Depending on the job, Power Query/formulas can automate without VBA. Share your file and desired output; Emon will confirm the right method.'},
   {k:['large rows','অনেক row','performance','slow macro','macro slow','file slow','ধীরে চলে','slow হয়ে'],b:'বড় data-তেও চলার মতো করে macro/template বানানো হয়, test করে দেখানো হয়। আপনার row সংখ্যা আর sample পাঠান।',e:'Macros/templates are built and tested to handle large data. Send your row count and a sample.'},
   {k:['artboard rename','rename artboard','suffix','export png','variable data illustrator','jsx','script install','script run'],b:'Illustrator script দিয়ে artboard rename, নাম অনুযায়ী PNG/PDF export আর variable data বসানো যায়। Script কিভাবে চালাতে হয় guide-ও দেওয়া হয়। এটা paid service, file আর condition পাঠান।',e:'An Illustrator script can rename artboards, export PNG/PDF by name and place variable data. A guide on running the script is included. It is a paid service; send your file and conditions.'},
   {k:['po ','carton data','polybag data','data match','মিল থাক'],b:'হ্যাঁ, PO, hang tag, carton আর polybag-এর data এক source থেকে মিলিয়ে বসানো যায়, যাতে mismatch না হয়। Sample পাঠান।',e:'Yes, PO, hang tag, carton and polybag data can come from one source so nothing mismatches. Send a sample.'},
   {k:['approval','approve','অনুমোদন','sku'],b:'Bulk-এর আগে proof approval নেওয়া হয়, barcode, SKU, size মিলিয়ে দেখে তারপর final। আপনার artwork আর data পাঠান।',e:'Proof approval happens before bulk; barcode, SKU and size are checked, then final. Send your artwork and data.'}
  ];
  var QBANK2=[{k:["overset", "ওভারসেট", "text overflow", "লেখা বাইরে"],b:"হ্যাঁ, overset text check করে font size/box ঠিক করা হয়। Sample পাঠান।",e:"Yes, we check overset text and fix font size/box. Send a sample."},{k:["missing image", "missing link", "ছবি পাওয়া যাচ্ছে না", "link missing"],b:"Missing image/link ঠিক করে package করে দেওয়া হয়। Folderসহ file পাঠান।",e:"Missing images/links are fixed and packaged. Send the folder."},{k:["missing font", "font missing", "ফন্ট নেই"],b:"Font embed/outline করে print সমস্যা এড়ানো হয়। Font file থাকলে পাঠান।",e:"Fonts are embedded/outlined to avoid print problems. Send font files if you have them."},{k:["bleed", "ব্লিড"],b:"হ্যাঁ, print-এর জন্য bleedসহ file তৈরি হয়। Printer-এর size বলুন।",e:"Yes, files are made with bleed for print. Tell me the printer size."},{k:["cmyk", "সিএমওয়াইকে"],b:"হ্যাঁ, print-এর জন্য CMYK colour ঠিক করা হয়। Sample পাঠান।",e:"Yes, CMYK colour is set for print. Send a sample."},{k:["pdf export indesign", "indesign pdf", "প্রিন্ট pdf"],b:"হ্যাঁ, print-ready PDF export করে দেওয়া হয়। Size আর bleed বলুন।",e:"Yes, print-ready PDF is exported. Tell me size and bleed."},{k:["image per record", "প্রতি record ছবি", "photo per label", "ছবি বদলাবে"],b:"হ্যাঁ, প্রতি record-এ আলাদা ছবি auto বসে। ছবির folder আর data পাঠান।",e:"Yes, a different image places per record. Send image folder and data."},{k:["empty field", "খালি field", "blank field", "খালি থাকলে"],b:"খালি field থাকলে জায়গাটা ফাঁকা/skip রাখা যায়। Conditionটা বলুন।",e:"Empty fields can stay blank or be skipped. Tell me the condition."},{k:["long text", "বড় লেখা", "text shrink", "লেখা ছোট হবে"],b:"বড় লেখা হলে auto ছোট করে box-এ মানানো যায়। Sample পাঠান।",e:"Long text can shrink automatically to fit the box. Send a sample."},{k:["table merge", "টেবিল মার্জ", "indesign table"],b:"হ্যাঁ, InDesign table-এ Excel data auto বসানো যায়। Sample পাঠান।",e:"Yes, Excel data can fill an InDesign table. Send a sample."},{k:["master page", "parent page", "মাস্টার পেজ"],b:"হ্যাঁ, master/parent page দিয়ে সব page-এ একই design রাখা যায়। File পাঠান।",e:"Yes, master/parent pages keep one design on all pages. Send the file."},{k:["different page size", "আলাদা size page", "multiple size"],b:"হ্যাঁ, আলাদা আলাদা size-এর page এক file-এ করা যায়। Sizeগুলো বলুন।",e:"Yes, different page sizes can be in one file. Tell me the sizes."},{k:["data source update", "data update indesign", "নতুন data বসা"],b:"নতুন data দিলে template থেকে আবার file তৈরি হয়। Updated Excel পাঠান।",e:"With new data, the template regenerates the file. Send updated Excel."},{k:["enable content", "enable macro", "ম্যাক্রো চালু"],b:"File খুলে Enable Content চাপলেই macro চলবে। Guide-ও দেওয়া হয়।",e:"Open the file and click Enable Content. A guide is included."},{k:["blocked file", "unblock file", "file blocked", "ব্লক হয়ে আছে"],b:"File-এ right click, Properties, Unblock করলেই চলবে। না হলে email করুন।",e:"Right-click the file, Properties, then Unblock. Email us if stuck."},{k:["button not working", "বাটন কাজ করে না", "button কাজ"],b:"Button কাজ না করলে macro enable আর file location check করতে হয়। Fileটা পাঠান, দেখে দেবো।",e:"If a button fails, check macro enabling and file location. Send the file."},{k:["sheet password", "password protected sheet", "শিট পাসওয়ার্ড"],b:"Password জানা থাকলে sheet unlock করে কাজ করা যায়। Passwordটা email-এ জানান।",e:"With the password, the sheet can be unlocked. Email the password."},{k:["remove duplicate", "duplicate remove", "ডুপ্লিকেট বাদ"],b:"হ্যাঁ, duplicate row auto খুঁজে বাদ দেওয়া যায়। Sample file পাঠান।",e:"Yes, duplicate rows can be found and removed. Send a sample."},{k:["split sheet", "আলাদা sheet", "split into sheets"],b:"হ্যাঁ, এক sheet থেকে condition অনুযায়ী আলাদা sheet বানানো যায়। Sample পাঠান।",e:"Yes, one sheet can split into sheets by condition. Send a sample."},{k:["merge sheets", "sheet একসাথে", "combine sheets"],b:"হ্যাঁ, অনেক sheet একসাথে merge করা যায়। Fileগুলো পাঠান।",e:"Yes, many sheets can merge into one. Send the files."},{k:["excel to pdf", "pdf report excel", "এক্সেল pdf"],b:"হ্যাঁ, Excel report auto PDF করে দেওয়া যায়। Sample report পাঠান।",e:"Yes, Excel reports can auto-export to PDF. Send a sample."},{k:["send email excel", "email পাঠানো excel", "auto email"],b:"হ্যাঁ, Excel থেকে auto email পাঠানোর ব্যবস্থা করা যায়। কাকে, কি পাঠাবেন বলুন।",e:"Yes, auto email from Excel is possible. Tell me who and what."},{k:["dashboard excel", "ড্যাশবোর্ড", "excel dashboard"],b:"হ্যাঁ, Excel dashboard বানানো যায়, chartসহ। কোন data দেখাবেন বলুন।",e:"Yes, an Excel dashboard with charts is possible. Tell me the data."},{k:["pivot refresh", "pivot table", "পিভট"],b:"হ্যাঁ, Pivot Table auto refresh-এর ব্যবস্থা করা যায়। Sample পাঠান।",e:"Yes, Pivot Tables can auto-refresh. Send a sample."},{k:["value error", "#value", "formula error", "ফর্মুলা error"],b:"Formula error ঠিক করে দেওয়া যায়। File আর error-এর ছবি পাঠান।",e:"Formula errors can be fixed. Send the file and error screenshot."},{k:["date format excel", "তারিখ format", "date ঠিক"],b:"হ্যাঁ, date format ঠিক করে একই রকম করা যায়। Sample পাঠান।",e:"Yes, date formats can be fixed and unified. Send a sample."},{k:["outline text", "text outline", "লেখা outline"],b:"হ্যাঁ, print-এর আগে text outline করে দেওয়া হয়। File পাঠান।",e:"Yes, text is outlined before print. Send the file."},{k:["embed image illustrator", "image embed", "ছবি embed"],b:"হ্যাঁ, linked image embed করে file complete করা হয়। Folderসহ পাঠান।",e:"Yes, linked images are embedded. Send with the folder."},{k:["replace color", "colour replace", "রঙ বদলানো illustrator", "color change batch"],b:"হ্যাঁ, script দিয়ে সব file-এ রঙ auto বদলানো যায়। কোন রঙ থেকে কোন রঙ বলুন।",e:"Yes, a script can replace colour in all files. Tell me from-to colours."},{k:["find replace text illustrator", "text replace batch", "লেখা বদলানো batch"],b:"হ্যাঁ, অনেক file-এ লেখা auto find-replace করা যায়। পুরনো আর নতুন লেখা বলুন।",e:"Yes, text find-replace across many files is possible. Give old and new text."},{k:["layer rename", "layer নাম", "rename layer"],b:"হ্যাঁ, script দিয়ে layer-এর নাম auto বদলানো যায়। নামের নিয়মটা বলুন।",e:"Yes, layer names can auto-rename by script. Tell me the naming rule."},{k:["artboard size change", "artboard resize", "আর্টবোর্ড size"],b:"হ্যাঁ, অনেক artboard-এর size auto বদলানো যায়। নতুন size বলুন।",e:"Yes, many artboard sizes can change automatically. Tell me the new size."},{k:["export svg", "svg export", "এসভিজি"],b:"হ্যাঁ, batch SVG export করা যায়। Fileগুলো পাঠান।",e:"Yes, batch SVG export is possible. Send the files."},{k:["press pdf illustrator", "illustrator pdf print", "প্রেস pdf"],b:"হ্যাঁ, press-ready PDF export করে দেওয়া হয়। Bleed লাগবে কিনা বলুন।",e:"Yes, press-ready PDF export is done. Tell me if bleed is needed."},{k:["crop marks", "ক্রপ মার্ক", "trim marks"],b:"হ্যাঁ, crop/trim marksসহ print file দেওয়া যায়। Printer-এর নিয়ম বলুন।",e:"Yes, print files with crop marks are provided. Tell me printer rules."},{k:["pantone", "প্যান্টোন", "spot color"],b:"হ্যাঁ, Pantone/spot colour set করে দেওয়া হয়। Colour code পাঠান।",e:"Yes, Pantone/spot colour is set. Send the colour code."},{k:["save older version", "পুরনো version ai", "ai version save"],b:"হ্যাঁ, পুরনো Illustrator version-এ save করে দেওয়া যায়। কোন version বলুন।",e:"Yes, files can save for older Illustrator versions. Tell me the version."},{k:["batch save ai", "অনেক file save", "save all files illustrator"],b:"হ্যাঁ, অনেক file একসাথে save/export script দিয়ে হয়। Folderটা পাঠান।",e:"Yes, many files save/export together by script. Send the folder."},{k:["size label", "সাইজ লেবেল", "size sticker"],b:"হ্যাঁ, size label/sticker artwork করা হয়। Sizeগুলো আর sample পাঠান।",e:"Yes, size label/sticker artwork is done. Send sizes and sample."},{k:["woven vs printed", "woven না printed", "ওভেন নাকি প্রিন্ট"],b:"Woven label টেকসই, printed label সস্তা ও নরম। ব্যবহারটা বলুন, সাজেস্ট করবো।",e:"Woven is durable; printed is cheaper and softer. Tell me the use."},{k:["satin care label", "সাটিন লেবেল", "satin label"],b:"হ্যাঁ, satin care label-এর artwork করা হয়। লেখা আর size পাঠান।",e:"Yes, satin care label artwork is done. Send text and size."},{k:["heat transfer label", "হিট ট্রান্সফার", "neck print label"],b:"হ্যাঁ, heat transfer/neck print label artwork করা হয়। Sample পাঠান।",e:"Yes, heat transfer/neck print artwork is done. Send a sample."},{k:["price ticket", "প্রাইস টিকেট", "price tag"],b:"হ্যাঁ, price ticket/tag dataসহ বানানো যায়। Price list পাঠান।",e:"Yes, price tickets with data are made. Send the price list."},{k:["barcode sticker", "বারকোড স্টিকার", "sticker barcode"],b:"হ্যাঁ, barcode sticker artwork dataসহ করা হয়। Barcode list পাঠান।",e:"Yes, barcode sticker artwork with data is done. Send barcode list."},{k:["carton mark", "কার্টন মার্ক", "shipping mark"],b:"হ্যাঁ, carton/shipping mark artwork করা হয়। Mark-এর details পাঠান।",e:"Yes, carton/shipping mark artwork is done. Send mark details."},{k:["polybag warning", "পলিব্যাগ warning", "suffocation warning"],b:"হ্যাঁ, polybag warning লেখাসহ artwork করা হয়। Buyer-এর লেখাটা পাঠান।",e:"Yes, polybag warning artwork is done. Send buyer wording."},{k:["composition percent", "কম্পোজিশন", "fibre percent", "fabric composition"],b:"হ্যাঁ, composition % ঠিকভাবে label-এ বসানো হয়। Fibre-এর % পাঠান।",e:"Yes, composition % is placed correctly. Send fibre percentages."},{k:["wash symbol", "ওয়াশ সিম্বল", "care symbol"],b:"হ্যাঁ, wash/care symbol ঠিকভাবে বসানো হয়। কোন symbol লাগবে বলুন।",e:"Yes, wash/care symbols are placed correctly. Tell me which symbols."},{k:["country of origin", "origin label", "made in label"],b:"হ্যাঁ, country of origin label-এ বসানো হয়। দেশের নামটা বলুন।",e:"Yes, country of origin is placed on the label. Tell me the country."},{k:["rn number", "আরএন নম্বর", "ca number label"],b:"হ্যাঁ, RN/CA number label-এ বসানো হয়। Numberটা পাঠান।",e:"Yes, RN/CA number is placed on the label. Send the number."}];
  var QBANK3=[{"k": ["fixed price quote excel", "fixed-scope quote", "written quote before work"], "b": "হ্যাঁ, কাজ শুরুর আগে scope আর দাম email-এ confirm করা হয়। Sample file পাঠান।", "e": "Yes, scope and price are confirmed by email before work starts. Send a sample file."}, {"k": ["sales tax invoice us", "us sales tax", "tax on invoice usa"], "b": "Tax-এর ব্যাপারটা Emon নিজে confirm করবেন। আপনার state আর কাজটা email করুন।", "e": "Tax handling is confirmed by Emon himself. Email your state and the job."}, {"k": ["quickbooks excel import", "quickbooks export excel", "quickbooks reconciliation"], "b": "হ্যাঁ, QuickBooks export Excel-এ এনে reconcile করা যায়। Sample export পাঠান।", "e": "Yes, QuickBooks exports can be reconciled in Excel. Send a sample export."}, {"k": ["sharepoint excel file", "sharepoint workbook macro", "onedrive macro file"], "b": "SharePoint/OneDrive file-এ macro চলতে পারে, তবে location ঠিক রাখতে হয়। File-এর বিবরণ পাঠান।", "e": "Macros can work with SharePoint/OneDrive files if locations stay fixed. Send file details."}, {"k": ["upc barcode label", "upc-a hang tag", "us upc code"], "b": "হ্যাঁ, UPC barcode hang tag/label-এ বসানো যায়। আপনার UPC number list পাঠান।", "e": "Yes, UPC barcodes can go on hang tags/labels. Send your UPC number list."}, {"k": ["ftc care label", "fiber content label us", "textile fiber label"], "b": "FTC নিয়মে fibre % আর care wording buyer confirm করবেন, আমরা exactly বসাবো। Wordingটা পাঠান।", "e": "For FTC labels, you confirm fibre % and care wording; we place it exactly. Send the wording."}, {"k": ["rn number us label", "manufacturer rn label"], "b": "হ্যাঁ, RN number label-এ বসানো হয়। Number আর sample পাঠান।", "e": "Yes, the RN number is placed on the label. Send the number and sample."}, {"k": ["eastern time meeting", "us time zone call", "eastern meeting"], "b": "Meeting-এর সময় email-এ ঠিক করা যাবে, Bangladesh time অনুযায়ী জানানো হবে। আপনার সুবিধার সময় বলুন।", "e": "Meeting time can be set by email in Bangladesh time. Tell me your preferred time."}, {"k": ["w-9 form freelancer", "1099 contractor form"], "b": "Form-এর ব্যাপারটা Emon নিজে confirm করবেন। Email-এ বিস্তারিত জানান।", "e": "Forms are confirmed by Emon himself. Email the details."}, {"k": ["amazon fnsku label", "fnsku barcode sticker", "amazon seller label"], "b": "হ্যাঁ, FNSKU barcode label artwork dataসহ করা যায়। Label list পাঠান।", "e": "Yes, FNSKU barcode label artwork with data is possible. Send the label list."}, {"k": ["gdpr personal data excel", "uk gdpr file", "personal data spreadsheet"], "b": "Personal data শুধু আপনার কাজেই ব্যবহার হয়, share হয় না। দরকার হলে dummy data পাঠান।", "e": "Personal data is used only for your job, never shared. Send dummy data if needed."}, {"k": ["vat invoice uk", "uk vat on invoice", "vat registered invoice"], "b": "VAT-এর ব্যাপারটা Emon নিজে confirm করবেন। কাজের বিবরণ email করুন।", "e": "VAT handling is confirmed by Emon himself. Email the job details."}, {"k": ["hmrc excel report", "making tax digital excel", "mtd spreadsheet"], "b": "হ্যাঁ, HMRC/MTD-র জন্য Excel report সাজানো যায়। Sample report পাঠান।", "e": "Yes, Excel reports can be prepared for HMRC/MTD. Send a sample report."}, {"k": ["gbp payment pounds", "pay in pounds", "sterling payment"], "b": "Pound-এ payment হবে কিনা Emon confirm করবেন। Email করুন।", "e": "Payment in pounds is confirmed by Emon. Please email."}, {"k": ["uk size label", "uk eu size conversion label"], "b": "হ্যাঁ, UK/EU size conversion label-এ বসানো যায়। Size chart পাঠান।", "e": "Yes, UK/EU size conversions can go on labels. Send the size chart."}, {"k": ["fibre composition uk label", "uk fibre content label"], "b": "Fibre composition % buyer confirm করবেন, আমরা label-এ exactly বসাবো। Composition পাঠান।", "e": "You confirm fibre composition %; we place it exactly on the label. Send the composition."}, {"k": ["data deletion after job", "delete my data after", "data retention period"], "b": "কাজ শেষে চাইলে আপনার file delete করে দেওয়া হয়। Order-এর সময় জানিয়ে দেবেন।", "e": "Your files can be deleted after delivery on request. Tell us when ordering."}, {"k": ["london time meeting", "gmt meeting time", "uk time call"], "b": "Meeting-এর সময় email-এ ঠিক করা যাবে। আপনার সুবিধার UK সময় বলুন।", "e": "Meeting time can be set by email. Tell me your preferred UK time."}, {"k": ["sage excel export", "sage accounting spreadsheet"], "b": "হ্যাঁ, Sage export Excel-এ এনে report/reconcile করা যায়। Sample export পাঠান।", "e": "Yes, Sage exports can be reported/reconciled in Excel. Send a sample export."}, {"k": ["epr packaging label uk", "uk packaging label recycling"], "b": "Recycling/EPR wording buyer confirm করবেন, আমরা artwork-এ বসাবো। Wording পাঠান।", "e": "You confirm recycling/EPR wording; we place it in the artwork. Send the wording."}, {"k": ["gst bas workbook", "bas reconciliation excel", "gst workbook australia"], "b": "হ্যাঁ, GST/BAS workbook reconcile করে সাজানো যায়। Sample file পাঠান, lodgement accountant করবেন।", "e": "Yes, GST/BAS workbooks can be reconciled. Send a sample; lodgement stays with your accountant."}, {"k": ["xero excel reconciliation", "xero export spreadsheet", "myob excel report"], "b": "হ্যাঁ, Xero/MYOB export Excel-এ reconcile করা যায়। Sample export পাঠান।", "e": "Yes, Xero/MYOB exports can be reconciled in Excel. Send a sample export."}, {"k": ["abn on invoice", "australian tax invoice abn"], "b": "Invoice-এর ABN/tax ব্যাপারটা Emon confirm করবেন। Email করুন।", "e": "ABN/tax invoice details are confirmed by Emon. Please email."}, {"k": ["aud payment australian dollars", "pay in aud"], "b": "AUD payment হবে কিনা Emon confirm করবেন। Email করুন।", "e": "Payment in AUD is confirmed by Emon. Please email."}, {"k": ["superannuation payroll check", "super guarantee spreadsheet", "payroll award rates"], "b": "হ্যাঁ, payroll/super check-এর Excel template বানানো যায়। Sample payroll পাঠান।", "e": "Yes, payroll/super check templates are possible. Send sample payroll data."}, {"k": ["aest meeting time", "sydney time call", "australia time zone meeting"], "b": "Meeting-এর সময় email-এ ঠিক করা যাবে। আপনার সুবিধার AEST সময় বলুন।", "e": "Meeting time can be set by email. Tell me your preferred AEST time."}, {"k": ["au size label", "australian size conversion"], "b": "হ্যাঁ, AU size conversion label-এ বসানো যায়। Size chart পাঠান।", "e": "Yes, AU size conversions can go on labels. Send the size chart."}, {"k": ["care labelling australia", "as nzs care label", "australian care symbols"], "b": "Care symbol/wording buyer confirm করবেন, আমরা label-এ বসাবো। Wording পাঠান।", "e": "You confirm care symbols/wording; we place them on the label. Send the wording."}, {"k": ["30 june year end excel", "financial year end workbook au"], "b": "হ্যাঁ, 30 June year-end অনুযায়ী report সাজানো যায়। Sample file পাঠান।", "e": "Yes, reports can follow the 30 June year end. Send a sample file."}, {"k": ["privacy act australia data", "australian privacy spreadsheet"], "b": "আপনার data শুধু কাজেই ব্যবহার হয়, share হয় না। দরকার হলে dummy data পাঠান।", "e": "Your data is used only for your job, never shared. Send dummy data if needed."}, {"k": ["buyer approval artwork bd", "বায়ার approval artwork", "buyer approved sample"], "b": "হ্যাঁ, buyer approval-এর জন্য proof/sample artwork পাঠানো হয়। Buyer-এর comment পাঠান।", "e": "Yes, proof/sample artwork is sent for buyer approval. Send buyer comments."}, {"k": ["size colour breakdown label", "size color breakdown excel", "সাইজ কালার breakdown"], "b": "হ্যাঁ, size-colour breakdown Excel থেকে label/tag-এ auto বসে। Breakdown sheet পাঠান।", "e": "Yes, size-colour breakdown from Excel places automatically on labels/tags. Send the sheet."}, {"k": ["fsc board hang tag", "fsc certified hang tag", "এফএসসি বোর্ড"], "b": "FSC board লাগলে artwork-এ logo/wording বসানো যায়, certificate buyer confirm করবেন। Sample পাঠান।", "e": "FSC logo/wording can go in artwork; you confirm the certificate. Send a sample."}, {"k": ["golden sample label", "golden sample approval", "গোল্ডেন স্যাম্পল"], "b": "হ্যাঁ, golden sample অনুযায়ী artwork মিলিয়ে করা হয়। Golden sample-এর ছবি পাঠান।", "e": "Yes, artwork is matched to the golden sample. Send its photo."}, {"k": ["shipment deadline artwork", "শিপমেন্ট deadline", "shipment date label"], "b": "Shipment date জানালে সেই অনুযায়ী delivery confirm করা যাবে। Date আর quantity বলুন।", "e": "Tell me the shipment date and quantity; delivery can then be confirmed."}, {"k": ["dhaka factory visit", "factory visit dhaka", "ফ্যাক্টরি ভিজিট"], "b": "Factory visit লাগবে কিনা Emon নিজে confirm করবেন। Email-এ ঠিকানা আর কাজ জানান।", "e": "Factory visits are confirmed by Emon himself. Email address and job details."}, {"k": ["bkash payment design", "বিকাশ payment", "nagad payment"], "b": "Bkash/Nagad payment হবে কিনা Emon confirm করবেন। Email করুন।", "e": "Bkash/Nagad payment is confirmed by Emon. Please email."}, {"k": ["bangla care label", "বাংলা কেয়ার লেবেল", "bengali care instructions"], "b": "হ্যাঁ, বাংলায় care instruction label-এ বসানো যায়। লেখাটা পাঠান।", "e": "Yes, Bengali care instructions can go on the label. Send the text."}, {"k": ["po number carton label", "po carton match", "পিও নম্বর কার্টন"], "b": "হ্যাঁ, PO number carton/tag-এ data অনুযায়ী auto বসে। PO sheet পাঠান।", "e": "Yes, PO numbers place automatically on cartons/tags from data. Send the PO sheet."}, {"k": ["wash test label", "label wash durability", "ওয়াশ টেস্ট লেবেল"], "b": "Wash test print supplier-এর বিষয়, artwork-এ symbol/wording ঠিক বসানো হয়। Sample পাঠান।", "e": "Wash testing is the print supplier's part; symbols/wording are placed correctly in artwork. Send a sample."}, {"k": ["mrp label india", "mrp incl taxes label", "এমআরপি লেবেল"], "b": "হ্যাঁ, MRP (incl. of all taxes) hang tag-এ বসানো যায়। MRP list পাঠান।", "e": "Yes, MRP (incl. of all taxes) can go on hang tags. Send the MRP list."}, {"k": ["legal metrology label", "packaged commodity label india"], "b": "Legal Metrology wording আপনি confirm করবেন, আমরা label-এ বসাবো। Wording পাঠান।", "e": "You confirm Legal Metrology wording; we place it on the label. Send the wording."}, {"k": ["net quantity label", "1 n label garment", "net qty hang tag"], "b": "হ্যাঁ, net quantity label/tag-এ বসানো যায়। Quantity list পাঠান।", "e": "Yes, net quantity can go on labels/tags. Send the quantity list."}, {"k": ["manufacturer address label india", "importer address label"], "b": "হ্যাঁ, manufacturer/importer address label-এ বসানো যায়। Address পাঠান।", "e": "Yes, manufacturer/importer address can go on the label. Send the address."}, {"k": ["consumer care label india", "customer care number label"], "b": "হ্যাঁ, consumer care phone/email label-এ বসানো যায়। Details পাঠান।", "e": "Yes, consumer care phone/email can go on the label. Send details."}, {"k": ["month year manufacture label", "manufacture month label"], "b": "হ্যাঁ, month/year of manufacture label-এ বসানো যায়। Date list পাঠান।", "e": "Yes, month/year of manufacture can go on the label. Send the date list."}, {"k": ["gs1 barcode india", "gtin hang tag india"], "b": "হ্যাঁ, GS1/GTIN barcode hang tag-এ বসানো যায়। Number list পাঠান।", "e": "Yes, GS1/GTIN barcodes can go on hang tags. Send the number list."}, {"k": ["tiruppur label artwork", "tiruppur knitwear label"], "b": "হ্যাঁ, Tiruppur knitwear-এর label/tag artwork করা যায়। Sample পাঠান।", "e": "Yes, label/tag artwork for Tiruppur knitwear is possible. Send a sample."}, {"k": ["inr payment rupees", "pay in rupees india"], "b": "Rupee payment হবে কিনা Emon confirm করবেন। Email করুন।", "e": "Payment in rupees is confirmed by Emon. Please email."}, {"k": ["hindi care label", "hindi care instructions label"], "b": "হ্যাঁ, Hindi care instruction label-এ বসানো যায়। লেখাটা পাঠান।", "e": "Yes, Hindi care instructions can go on the label. Send the text."}, {"k": ["made in vietnam label", "vietnam origin label", "origin vietnam hang tag"], "b": "হ্যাঁ, Made in Vietnam origin label-এ বসানো যায়। Sample পাঠান।", "e": "Yes, Made in Vietnam origin can go on the label. Send a sample."}, {"k": ["vietnamese care label", "tieng viet care label", "vietnam language label"], "b": "হ্যাঁ, Vietnamese care wording label-এ বসানো যায়। লেখাটা পাঠান।", "e": "Yes, Vietnamese care wording can go on the label. Send the text."}, {"k": ["aql inspection label", "aql label checking"], "b": "AQL inspection factory/QC-এর বিষয়, artwork proof আগে approve করা যায়। Sample পাঠান।", "e": "AQL inspection is factory/QC work; artwork proof can be approved first. Send a sample."}, {"k": ["oeko tex label artwork", "oeko-tex logo label", "gots label artwork"], "b": "Certification logo বসানো যায়, certificate আছে কিনা buyer confirm করবেন। Logo file পাঠান।", "e": "Certification logos can be placed; you confirm the certificate. Send the logo file."}, {"k": ["eu label requirements vietnam", "eu fibre label export"], "b": "EU fibre/care wording buyer confirm করবেন, আমরা label-এ বসাবো। Wording পাঠান।", "e": "You confirm EU fibre/care wording; we place it on the label. Send the wording."}, {"k": ["zalo contact vietnam", "zalo number contact"], "b": "যোগাযোগ email-এ করলেই হবে, Zalo-র ব্যাপারটা Emon confirm করবেন। Email করুন।", "e": "Email works for contact; Zalo is confirmed by Emon. Please email."}, {"k": ["vnd payment dong", "pay in vietnam dong"], "b": "Dong payment হবে কিনা Emon confirm করবেন। Email করুন।", "e": "Payment in dong is confirmed by Emon. Please email."}, {"k": ["ho chi minh factory label", "hanoi garment label artwork"], "b": "হ্যাঁ, Vietnam factory-র label/tag artwork online করা যায়। Sample পাঠান।", "e": "Yes, label/tag artwork for Vietnam factories is done online. Send a sample."}, {"k": ["cpsia label children", "children garment label safety"], "b": "Children label-এর safety wording buyer confirm করবেন, আমরা বসাবো। Wording পাঠান।", "e": "You confirm children label safety wording; we place it. Send the wording."}, {"k": ["recycled polybag vietnam", "recycled packaging label vn"], "b": "Recycled wording/logo artwork-এ বসানো যায়, document buyer confirm করবেন। Sample পাঠান।", "e": "Recycled wording/logo can go in artwork; you confirm documents. Send a sample."}];
  var QBANK4=[{"k": ["show hide objects variable", "variable অনুযায়ী object hide"], "b": "হ্যাঁ, data অনুযায়ী object show/hide করা যায়। Condition আর sample পাঠান।", "e": "Yes, objects can show or hide by data. Send the condition and sample."}, {"k": ["hide glyphs indesign", "glyph hide হবে"], "b": "Glyph সমস্যা check করে ঠিক করা যায়। File পাঠান।", "e": "Glyph issues can be checked and fixed. Send the file."}, {"k": ["printer spreads imposition", "printer spread বানাবেন"], "b": "হ্যাঁ, reader spread থেকে printer spread সাজানো যায়। Page size বলুন।", "e": "Yes, printer spreads can be arranged from reader spreads. Tell me page size."}, {"k": ["export indesign as image", "indesign image export"], "b": "হ্যাঁ, page image হিসেবে export করা যায়। Format বলুন।", "e": "Yes, pages can export as images. Tell me the format."}, {"k": ["export all stories indesign", "সব story export"], "b": "হ্যাঁ, সব text story একসাথে export করা যায়। File পাঠান।", "e": "Yes, all text stories can export together. Send the file."}, {"k": ["paragraph styles formatting", "paragraph style সাজাবেন"], "b": "হ্যাঁ, paragraph style দিয়ে পুরো file-এর formatting এক রাখা যায়। Sample পাঠান।", "e": "Yes, paragraph styles keep formatting consistent. Send a sample."}, {"k": ["extendscript jsx script", "jsx script বানাবেন"], "b": "হ্যাঁ, InDesign/Illustrator-এর JSX script condition অনুযায়ী বানানো হয়। Details বলুন।", "e": "Yes, JSX scripts for InDesign/Illustrator are built to your condition. Share details."}, {"k": ["variable data printing vdp", "variable data printing হবে"], "b": "হ্যাঁ, variable data printing-এর file data থেকে auto তৈরি হয়। Sample পাঠান।", "e": "Yes, variable data printing files generate from data. Send a sample."}, {"k": ["cheaper alternative indesign", "indesign alternative আছে"], "b": "আমরা InDesign-এই কাজ করি, alternative software-এ নয়। File পাঠালে দেখবো।", "e": "We work in InDesign, not alternative software. Send the file to check."}, {"k": ["learn printing industry", "printing শিখতে চাই"], "b": "Printing শেখার guide দেওয়া যাবে, তবে কাজের জন্য sample পাঠান।", "e": "We can guide printing learning; for work, send a sample."}, {"k": ["macro run automatically event", "macro auto চলবে"], "b": "হ্যাঁ, cell বদলালে বা file খুললেই macro auto চলতে পারে। Condition বলুন।", "e": "Yes, a macro can run when a cell changes or file opens. Tell me the condition."}, {"k": ["pause resume macro", "macro pause করা যাবে"], "b": "হ্যাঁ, macro pause/resume-এর ব্যবস্থা রাখা যায়। File পাঠান।", "e": "Yes, macro pause/resume can be arranged. Send the file."}, {"k": ["macro shortcut key assign", "macro shortcut key হবে"], "b": "হ্যাঁ, macro-তে shortcut key বসানো যায়। কোন key চান বলুন।", "e": "Yes, a shortcut key can be assigned to the macro. Tell me which key."}, {"k": ["function key macro f5", "f5 দিয়ে macro চলবে"], "b": "হ্যাঁ, function key দিয়েও macro চালানো যায়। File পাঠান।", "e": "Yes, a function key can run the macro. Send the file."}, {"k": ["overtime report automation", "overtime report auto হবে"], "b": "হ্যাঁ, overtime report data থেকে auto তৈরি হয়। Sample file পাঠান।", "e": "Yes, overtime reports generate automatically from data. Send a sample."}, {"k": ["macro very slow speed up", "macro slow চলছে"], "b": "Macro speed বাড়ানো যায়, অপ্রয়োজনীয় refresh বন্ধ করে। File পাঠান।", "e": "Macro speed can improve by stopping needless refresh. Send the file."}, {"k": ["screen updating off macro", "screen flicker macro"], "b": "হ্যাঁ, macro চলার সময় screen flicker বন্ধ রাখা যায়। File পাঠান।", "e": "Yes, screen flicker can stop while the macro runs. Send the file."}, {"k": ["workbook open macro run", "file খুললেই macro"], "b": "হ্যাঁ, file খুললেই দরকারি macro auto চলতে পারে। কি হবে বলুন।", "e": "Yes, the needed macro can run on file open. Tell me what it should do."}, {"k": ["cell change macro trigger", "cell বদলালে macro"], "b": "হ্যাঁ, নির্দিষ্ট cell বদলালেই macro চলবে। Cell আর কাজটা বলুন।", "e": "Yes, the macro runs when that cell changes. Tell me the cell and task."}, {"k": ["selection change macro", "cell select করলে macro"], "b": "হ্যাঁ, cell select করলেই macro চলতে পারে। Condition বলুন।", "e": "Yes, selecting a cell can trigger the macro. Tell me the condition."}, {"k": ["hire illustrator script developer", "illustrator script developer লাগবে"], "b": "হ্যাঁ, Illustrator script এখানেই বানানো হয়। কি কাজ হবে বলুন।", "e": "Yes, Illustrator scripts are built here. Tell me the task."}, {"k": ["export visible layer svg", "visible layer svg export"], "b": "হ্যাঁ, শুধু visible layer SVG export করা যায়। File পাঠান।", "e": "Yes, only visible layers can export to SVG. Send the file."}, {"k": ["rename layer without mouse", "mouse ছাড়া layer rename"], "b": "হ্যাঁ, script দিয়ে layer rename auto করা যায়। নামের list পাঠান।", "e": "Yes, layers can rename automatically by script. Send the name list."}, {"k": ["spot color transparency warning", "spot color warning আসছে"], "b": "Spot colour আর transparency warning ঠিক করে print file দেওয়া যায়। File পাঠান।", "e": "Spot colour transparency warnings can be fixed for print. Send the file."}, {"k": ["spot colour change indesign", "স্পট থেকে প্রসেস"], "b": "হ্যাঁ, spot colour process-এ বদলানো যায়। কোন colour বলুন।", "e": "Yes, spot colours can convert to process. Tell me which colour."}, {"k": ["coreldraw vs illustrator file", "coreldraw file illustrator হবে"], "b": "CorelDraw file check করে Illustrator-এ সাজানো যায় কিনা দেখবো। File পাঠান।", "e": "We can check converting a CorelDraw file to Illustrator. Send the file."}, {"k": ["artboard export many files", "artboard আলাদা file export"], "b": "হ্যাঁ, প্রতি artboard আলাদা file export হয়। Format বলুন।", "e": "Yes, each artboard exports as its own file. Tell me the format."}, {"k": ["skills needed graphic designer hire", "designer hire skill কি"], "b": "Design কাজের জন্য sample পাঠান, আমরা কাজটা করে দেবো।", "e": "For design work, send a sample and we will do it."}, {"k": ["invoice pdf email indesign", "invoice pdf email হবে"], "b": "হ্যাঁ, invoice data থেকে PDF তৈরি করে email-এর জন্য সাজানো যায়। Sample পাঠান।", "e": "Yes, invoice PDFs can generate from data for email. Send a sample."}, {"k": ["move pages indesign bulk", "page সরানো bulk হবে"], "b": "হ্যাঁ, অনেক page একসাথে সাজানো যায়। File আর order পাঠান।", "e": "Yes, many pages can be reordered together. Send file and order."}, {"k": ["duplicate pages indesign", "page duplicate bulk"], "b": "হ্যাঁ, page duplicate করে data বসানো যায়। Sample পাঠান।", "e": "Yes, pages can duplicate with data placed. Send a sample."}, {"k": ["eyedropper text formatting", "text formatting match হবে"], "b": "হ্যাঁ, সব text-এর formatting style দিয়ে match করা যায়। File পাঠান।", "e": "Yes, text formatting can match via styles. Send the file."}, {"k": ["export to publisher indesign", "publisher file হবে"], "b": "Publisher-এ সরাসরি যায় না, rebuild লাগতে পারে। File পাঠান, দেখবো।", "e": "It does not go directly to Publisher; rebuild may be needed. Send the file."}, {"k": ["adobe subscription alternative", "adobe subscription ছাড়া হবে"], "b": "আমাদের কাছে Adobe আছে, আপনার subscription লাগবে না। Sample পাঠান।", "e": "We have Adobe; you do not need a subscription. Send a sample."}, {"k": ["excel career jobs automation", "excel job পাবো"], "b": "Job-এর জন্য নয়, আমরা Excel automation কাজ করে দিই। কাজটা বলুন।", "e": "We do Excel automation work, not job placement. Tell me the task."}, {"k": ["learn vba without accounting", "accounting ছাড়া vba শিখবো"], "b": "হ্যাঁ, accounting ছাড়াও Excel শেখা যায়। Smart Automation by Emon দেখুন।", "e": "Yes, Excel can be learned without accounting. See Smart Automation by Emon."}, {"k": ["addin xlam macro distribute", "xlam addin বানাবেন"], "b": "হ্যাঁ, macro add-in বানিয়ে team-এ দেওয়া যায়। Details বলুন।", "e": "Yes, a macro add-in can be built for your team. Share details."}, {"k": ["digitally sign macro", "macro sign করা যাবে"], "b": "Macro signing নিয়ে Emon confirm করবেন। Email করুন।", "e": "Macro signing is confirmed by Emon. Please email."}, {"k": ["enableevents macro loop", "macro loop হয়ে যাচ্ছে"], "b": "Macro loop বন্ধ করার ব্যবস্থা করা যায়। File পাঠান।", "e": "Macro loops can be stopped properly. Send the file."}, {"k": ["pivot refresh on open", "pivot auto refresh হবে"], "b": "হ্যাঁ, file খুললেই pivot refresh হতে পারে। File পাঠান।", "e": "Yes, pivots can refresh on file open. Send the file."}, {"k": ["waveform vector export", "waveform vector হবে"], "b": "Waveform vector artwork করা যায় কিনা sample দেখে বলবো। File পাঠান।", "e": "Send a sample and we will check waveform vector artwork."}, {"k": ["batch rename thousands files", "হাজার file rename হবে"], "b": "হ্যাঁ, হাজার file condition অনুযায়ী rename হয়। নামের নিয়ম বলুন।", "e": "Yes, thousands of files rename by your rule. Tell me the naming rule."}, {"k": ["loops repetitive task automate", "repetitive কাজ automate হবে"], "b": "হ্যাঁ, বারবার করা কাজ script দিয়ে auto হয়। কাজটা বলুন।", "e": "Yes, repetitive work can automate by script. Tell me the task."}, {"k": ["illustrator graph data script", "graph data illustrator হবে"], "b": "হ্যাঁ, Excel data থেকে Illustrator graph সাজানো যায়। Data পাঠান।", "e": "Yes, Illustrator graphs can build from Excel data. Send the data."}, {"k": ["pattern editor illustrator artwork", "pattern design illustrator হবে"], "b": "হ্যাঁ, seamless pattern artwork করা যায়। Sample পাঠান।", "e": "Yes, seamless pattern artwork can be made. Send a sample."}, {"k": ["image trace batch illustrator", "image trace batch হবে"], "b": "হ্যাঁ, অনেক image একসাথে trace করা যায়। Imageগুলো পাঠান।", "e": "Yes, many images can trace in batch. Send the images."}, {"k": ["large file batch export slow", "বড় file export slow"], "b": "বড় file batch export সাজিয়ে দেওয়া যায়। File size বলুন।", "e": "Large batch exports can be arranged. Tell me file size."}, {"k": ["print mis erp integration", "print mis integration হবে"], "b": "Integration নিয়ে details email করুন, Emon confirm করবেন।", "e": "Email integration details; Emon will confirm."}, {"k": ["personalization workflow print", "personalized print হবে"], "b": "হ্যাঁ, প্রতি customer-এর নাম/data দিয়ে personalized file হয়। Data পাঠান।", "e": "Yes, personalized files use each customer's data. Send the data."}, {"k": ["custom plugin indesign develop", "indesign plugin বানাবেন"], "b": "Plugin না script লাগবে, details দেখে Emon বলবেন। Email করুন।", "e": "Email details; Emon will say plugin or script."}];
  var QBANK5=[
   {k:['process colour','process color','spot to process','স্পট কালার'],b:'হ্যাঁ, spot colour process (CMYK)-এ বদলানো যায়। কোন colour বলুন।',e:'Yes, spot colours can convert to process (CMYK). Tell me which colour.'},
   {k:['source file পাবো','source file দেবেন','editable file','ai file পাবো','মূল file'],b:'Source/editable file দেওয়া হবে কিনা কাজ অনুযায়ী Emon confirm করবেন। Order-এর আগে email-এ ঠিক করে নিন।',e:'Whether source/editable files are included is confirmed by Emon per job. Agree it by email before ordering.'},
   {k:['discount','ডিসকাউন্ট','কম দামে','price কম'],b:'Discount-এর ব্যাপারটা কাজ আর quantity দেখে Emon নিজে confirm করবেন। Details email করুন।',e:'Discounts are confirmed by Emon himself based on the job and quantity. Email the details.'},
   {k:['advance payment','অগ্রিম টাকা','advance দিতে','deposit দিতে'],b:'Advance লাগবে কিনা Emon নিজে confirm করবেন। কাজের details email করুন।',e:'Whether an advance is needed is confirmed by Emon himself. Email the job details.'},
   {k:['sample work দেখ','portfolio দেখ','আগের কাজ দেখ','previous work','work sample'],b:'হ্যাঁ, page-এ আগের কাজ আর Excel demo দেখতে পারবেন। কোন ধরনের কাজ দেখতে চান বলুন।',e:'Yes, previous work and Excel demos are on this page. Tell me which kind of work you want to see.'},
   {k:['zoom call','video call','মিটিং হবে','call এ কথা','phone call'],b:'Call/meeting-এর সময় email-এ ঠিক করা যাবে। আপনার সুবিধার সময় আর কাজটা জানান।',e:'A call or meeting can be set up by email. Tell me your preferred time and the job.'},
   {k:['large file send','বড় file পাঠাবো','drive link পাঠা','file পাঠাবো কিভাবে','how to send file'],b:'বড় file Google Drive link করে email করুন: emonhowlader921@gmail.com। Sample আর detailsসহ পাঠান।',e:'Send large files as a Google Drive link by email to emonhowlader921@gmail.com, with sample and details.'},
   {k:['কয়বার revision','revision কয়বার','how many revisions','free revision'],b:'Revision কয়বার হবে সেটা কাজ অনুযায়ী Emon নিজে confirm করবেন। Order-এর আগে email-এ ঠিক করে নিন।',e:'How many revisions are included is confirmed by Emon per job. Agree it by email before ordering.'},
   {k:['same day delivery','আজকেই লাগবে','একদিনে হবে','rush job'],b:'ছোট কাজ সাধারণত 1 দিনে হয়, same-day হবে কিনা sample দেখে confirm করা যাবে। এখনই sample পাঠান।',e:'Small jobs usually take 1 day; same-day depends on the sample. Send it now and we will confirm.'},
   {k:['file format delivery','কোন format এ দেবেন','delivery format','eps file','ai eps pdf'],b:'Print-ready PDF দেওয়া হয়, AI/EPS লাগলে order-এর সময় বলুন। Printer-এর formatটা জানান।',e:'Print-ready PDF is delivered; tell us at order time if you need AI/EPS. Share your printer format.'}
  ];
  function qbank(s,bn){for(var i=0;i<QBANK5.length;i++)for(var j=0;j<QBANK5[i].k.length;j++)if(s.indexOf(QBANK5[i].k[j])!==-1)return bn?QBANK5[i].b:QBANK5[i].e;for(var i=0;i<QBANK4.length;i++)for(var j=0;j<QBANK4[i].k.length;j++)if(s.indexOf(QBANK4[i].k[j])!==-1)return bn?QBANK4[i].b:QBANK4[i].e;for(var i=0;i<QBANK3.length;i++)for(var j=0;j<QBANK3[i].k.length;j++)if(s.indexOf(QBANK3[i].k[j])!==-1)return bn?QBANK3[i].b:QBANK3[i].e;for(var i=0;i<QBANK2.length;i++)for(var j=0;j<QBANK2[i].k.length;j++)if(s.indexOf(QBANK2[i].k[j])!==-1)return bn?QBANK2[i].b:QBANK2[i].e;for(var i=0;i<QBANK.length;i++)for(var j=0;j<QBANK[i].k.length;j++)if(s.indexOf(QBANK[i].k[j])!==-1)return bn?QBANK[i].b:QBANK[i].e;return null;}
  function hasW(s, words){ for(var i=0;i<words.length;i++){ if(new RegExp('\\b'+words[i]+'\\b').test(s)) return true; } return false; }

  function short2(t){
    if(!t) return t;
    var prot=t.replace(/emonhowlader921@gmail\.com/g,'EMAILADDR');
    var parts=prot.match(/[^।.!?]+[।.!?]+|[^।.!?]+$/g)||[prot];
    var out=parts.slice(0,2).join(' ').trim().replace(/EMAILADDR/g,'emonhowlader921@gmail.com');
    return out;
  }

  /* Core spoken intents (retrain 2026-12-15): a specific question must get its
     exact answer before QBANK substring traps / generic moderator pattern. */
  function coreIntent(s, bn, priceQ) {
    function R(b,e){ return bn ? b : e; }
    var hang = has(s,['hang tag','হ্যাংট্যাগ','হ্যান্ডট্যাগ','label','লেবেল','care label','woven','ওভেন','neck label','carton','কার্টন','polybag','পলিব্যাগ']);
    var ind = has(s,['indesign','ইনডিজাইন']);
    var exc = has(s,['excel','এক্সেল','macro','ম্যাক্রো','spreadsheet']);
    var ill = has(s,['illustrator','ইলাস্ট্রেটর']);
    var auto = has(s,['automation','অটোমেশন','automate','template','টেমপ্লেট','script','স্ক্রিপ্ট']);
    /* 1) What information/files must the customer give? (user correction) */
    var infoAsk = has(s,['কি কি দিতে','কী কী দিতে','কি দিতে হবে','কী দিতে হবে','কি কি তথ্য','কী কী তথ্য','কি তথ্য','কী তথ্য','তথ্য দিতে','ইনফরমেশন দিতে','কি দিলে','কী দিলে','কি কি দিলে','কি পাঠাবো','কী পাঠাবো','কি কি পাঠাবো','কি পাঠাতে হবে','কি কি ফাইল','কোন ফাইল দিতে','কি রকম ডেটা','কি ধরনের ডেটা','কেমন ডেটা','কি ডেটা দিতে','কি কি ডেটা','শুরু করতে কি লাগবে','শুরু করতে কী লাগবে','কাজ শুরু করতে কি','ki ki dite','ki dite hobe','ki ki tottho','ki tottho','ki dile','ki pathabo','ki ki pathabo','ki file dite','ki data lagbe','shuru korte ki','what do i need to send','what do i need to provide','what should i send','what information','what files','need from me','what do you need from me','required information','required files','what to send','information do you need','files do you need'])
      || (has(s,['কি কি লাগবে','কী কী লাগবে','ki ki lagbe']) && (hang||ind||exc||ill||auto))
      || (has(s,['কি লাগবে','কী লাগবে']) && has(s,['শুরু','বানাতে','করতে','start','shuru']));
    if (infoAsk && !has(s,['বড় file','large file','drive link','how to send file','file পাঠাবো কিভাবে','কত দিন','কতদিন','how long'])) {
      if (hang) return R('আমাকে আপনার hangtag-এর sample file, customer-এর data file আর additional conditionগুলো দেবেন। আমরা একটা sample বানিয়ে পাঠাবো, সব ঠিক থাকলে আপনি approve করবেন, তারপর automationটা delivery দেবো।',
                         'Please send your hang tag sample file, the customer data file, and any additional conditions. We will make and send a sample; if everything is right, you approve it, then we deliver the automation.');
      if (ill && !ind) return R('আমাকে আপনার Illustrator sample file আর কি কি বদল বা output চান, সেই conditionগুলো দেবেন। আমরা sample বানিয়ে দেখাবো, আপনি approve করলে scriptটা delivery দেবো।',
                         'Please send your Illustrator sample file and the conditions for what should change or come out. We will show a sample; once you approve it, we deliver the script.');
      if (exc && !ind && !hang) return R('আমাকে আপনার Excel sample file, data আর কি নিয়মে কেমন output চান, সেটা দেবেন। আমরা test করে sample দেখাবো, আপনি approve করলে delivery দেবো।',
                         'Please send your Excel sample file, the data, and the rules and output you want. We will test and show a sample; once you approve it, we deliver.');
      if (ind || auto) return R('আমাকে আপনার sample/design file, Excel বা CSV data file আর size, colour, barcode-এর conditionগুলো দেবেন। আমরা একটা sample বানিয়ে পাঠাবো, আপনি approve করলে automationটা delivery দেবো।',
                         'Please send your sample/design file, the Excel or CSV data file, and the size, colour and barcode conditions. We will make and send a sample; once you approve it, we deliver the automation.');
      return R('আমাকে আপনার sample file, data file আর additional conditionগুলো দেবেন। আমরা একটা sample বানিয়ে পাঠাবো, আপনি approve করলে delivery দেবো।',
               'Please send your sample file, the data file, and any additional conditions. We will make and send a sample; once you approve it, we deliver.');
    }
    /* 2) Security (proper markers only; bare "ডেটা/data" is not security) */
    if (has(s,['nda','এনডিএ','গোপনীয়','confidential','সিকিউর','secure','security','নিরাপদ','data safe','safe থাকবে','share করবেন','data share','delete করে','ডিলিট'])) {
      if (has(s,['nda','এনডিএ'])) return R('আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, share করা হয় না। NDA লাগলে email করুন, Emon নিজে দেখে confirm করবেন।',
                         'Your data is used only for your job and is not shared. If you need an NDA, email us and Emon will confirm it himself.');
      return R('হ্যাঁ, নিরাপদ। আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, অন্য কারো সাথে share করা হয় না, কাজ শেষে চাইলে file delete করে দেওয়া হয়।',
               'Yes, it is safe. Your data is used only for your job, never shared with anyone else, and files can be deleted after the job if you wish.');
    }
    /* 3) Procedure / how we work */
    if ((has(s,['প্রসিডিউর','procedure','your process','the process','process কি','processটা','how do you work','workflow','কাজের ধাপ','কিভাবে কাজ করো','কীভাবে কাজ করো','কিভাবে কাজ করেন','কাজের নিয়ম','kivabe kaj koro','kajer process','process ta']) && !has(s,['colour','color','spot','cmyk']))
        || has(s,['অটোমেশন কিভাবে বানাও','অটোমেশনটা কিভাবে','automation কিভাবে বানাও','how do you build automation','কিভাবে বানাও তোমরা','কিভাবে বানাও','কীভাবে বানাও'])) {
      return R('আমাদের procedure হলো, প্রথমে আপনার sample, data আর condition বুঝি, তারপর template বা script বানাই। Test করে proof দেখাই, আপনি approve করলে print-ready file বা delivery দিই।',
               'Our process is simple: first we understand your sample, data and conditions, then build the template or script. We test it and show a proof; after your approval, we deliver the print-ready files.');
    }
    /* 4) Price split (discount/advance/refund stay with their specific answers) */
    if (priceQ && !has(s,['discount','ডিসকাউন্ট','advance','অগ্রিম','refund','রিফান্ড','payment method','পেমেন্ট কিভাবে'])) {
      if (has(s,['erp','ইআরপি'])) return R('ERP package-এর দাম $100। Demo download করে আগে দেখতে পারবেন, তারপর Order Now।',
                         'The ERP package is $100. You can download the demo first, then use Order Now.');
      if (has(s,['custom','কাস্টম','script','স্ক্রিপ্ট','hang tag','হ্যাংট্যাগ','হ্যান্ডট্যাগ','design','ডিজাইন','automation','অটোমেশন']) && !has(s,['excel template','এক্সেল টেমপ্লেট']))
        return R('Custom কাজের দাম কাজটা দেখে Emon নিজে confirm করবেন। Sample আর details email করুন, তাহলেই ঠিক দামটা বলা যাবে।',
                 'For custom work, Emon confirms the price himself after seeing the job. Email your sample and details, then the exact price can be given.');
      if (exc || has(s,['template','টেমপ্লেট']))
        return R('Excel template-এর দাম $5, $20 আর $50, ERP package $100। Demo download করে আগে দেখতে পারবেন।',
                 'Excel templates are $5, $20 and $50, and the ERP package is $100. You can download a demo first.');
      return R('কোন কাজের দাম জানতে চান বলুন, InDesign automation, Excel automation, নাকি Illustrator script? সেই অনুযায়ী দাম বলছি।',
               'Which work do you want the price for, InDesign automation, Excel automation, or an Illustrator script? I will tell you accordingly.');
    }
    /* 5) Deadline */
    if (has(s,['কত দিন','কতদিন','how long','deadline','ডেডলাইন','lead time','koto din','kotodin','kobe pabo','সময় লাগবে','সময় কত লাগবে','কত সময় লাগবে','জরুরি','urgent']) && !has(s,['same day','আজকেই','একদিনে হবে','rush'])) {
      return R('ছোট কাজ সাধারণত 1 দিনে, বড় কাজ 3 থেকে 7 কর্মদিবসে হয়। Sampleটা পাঠান, দেখে ঠিক সময়টা confirm করা যাবে।',
               'Small jobs usually take 1 day, bigger jobs 3 to 7 working days. Send the sample and we can confirm the exact time.');
    }
    /* 6) Services / tool work (short, ask which one) */
    var whatWork = has(s,['কি কি কাজ','কী কী কাজ','কি কাজ করো','কী কাজ করো','কি কি ধরনের কাজ','কী ধরনের কাজ','services','what do you do','what work','ki ki kaj','kaj koro','কাজ করো তোমরা','তোমরা কি করো','আসলে কি করো','কি করো তোমরা']);
    if (whatWork && ind && !has(s,['template','টেমপ্লেট','feature','ফিচার']))
      return R('InDesign-এ আমরা hang tag, label, barcodeসহ print-ready artwork করি, Excel থেকে data merge করে bulk file বানাই। Template আর script দিয়ে পুরো কাজটা automation করি, আপনার কোনটা লাগবে বলুন।',
               'In InDesign we make print-ready hang tags, labels and barcode artwork, and bulk files by merging Excel data. We automate the whole job with templates and scripts; tell me which one you need.');
    if (whatWork && exc)
      return R('Excel-এ আমরা macro template, অনেক file consolidation, reconciliation, payroll, inventory আর ERP-type system বানাই। আপনার কোন সমস্যাটা বলুন, সেই অনুযায়ী বলছি।',
               'In Excel we build macro templates, multi-file consolidation, reconciliation, payroll, inventory and ERP-type systems. Tell me your problem and I will guide you accordingly.');
    if (whatWork && ill)
      return R('Illustrator script দিয়ে repetitive design কাজ automate করি, size, colour, text বদল, batch export আর bulk artwork। আপনার কাজটা বলুন, সেই অনুযায়ী বলছি।',
               'With Illustrator scripts we automate repetitive design work: size, colour and text changes, batch export and bulk artwork. Tell me your job and I will guide you accordingly.');
    if (whatWork)
      return R('আমরা InDesign automation, Excel automation আর Illustrator script নিয়ে কাজ করি। আপনার আসলে কোন related কাজ দরকার, আমাকে বলুন, সেই অনুযায়ী বলছি।',
               'We work with InDesign automation, Excel automation and Illustrator scripts. Which kind of work do you actually need? Tell me, and I will guide you accordingly.');
    /* 7) Template features */
    if (has(s,['ফিচার','feature','benefit','সুবিধা কি','কি সুবিধা']) && (ind||has(s,['template','টেমপ্লেট'])||(auto&&!hang))) {
      return R('Template-এর feature হলো, Excel data auto বসে, barcode/QR auto তৈরি হয়, আর size, colour, serial condition অনুযায়ী বদলায়। আপনি শুধু data বদলাবেন, bulk কাজটা templateই করে দেবে।',
               'The template features are automatic Excel data placement, automatic barcode/QR generation, and size, colour and serial changes by condition. You only change the data; the template does the bulk work.');
    }
    /* 8) Script paid / do you make scripts */
    if (has(s,['script','স্ক্রিপ্ট']) && has(s,['free','ফ্রি','paid','বানাও','বানান','বানিয়ে','make script','generate','service','সার্ভিস','পাওয়া যাবে'])) {
      return R('হ্যাঁ, InDesign, Excel আর Illustrator-এর script আপনার condition অনুযায়ী বানিয়ে দেওয়া হয়, এটা paid service, free নয়। আপনার total details বলুন বা email করুন, দাম কাজ দেখে Emon নিজে confirm করবেন।',
               'Yes, scripts for InDesign, Excel and Illustrator are made to your exact condition; this is a paid service, not free. Share your total details by email and Emon will confirm the price himself.');
    }
    /* 9) Demo */
    if (has(s,['demo','ডেমো'])) {
      return R('হ্যাঁ, Excel template-এর demo download করে আগে দেখতে পারবেন। কোন templateটা দেখতে চান বলুন।',
               'Yes, you can download an Excel template demo and check it first. Tell me which template you want to see.');
    }
    /* 10) Revision / support */
    if (has(s,['revision','রিভিশন','support','সাপোর্ট','সমস্যা হলে','ভুল থাকলে','ঠিক করে দেবেন','after delivery','delivery এর পর']) && !has(s,['কয়বার','how many'])) {
      return R('Delivery-র পর সমস্যা হলে support দেওয়া হয়, revision-এর ব্যাপারটা কাজ অনুযায়ী Emon নিজে confirm করবেন। সমস্যাটা email করে জানান, ঠিক করে দেওয়া হবে।',
               'Support is available if a problem appears after delivery, and revisions are confirmed by Emon depending on the job. Email the problem and it will be fixed.');
    }
    /* 11) Barcode / QR capability */
    if (has(s,['barcode','বারকোড','qr code','কিউআর']) && has(s,['scan','স্ক্যান','তৈরি','বানাতে','generate','হবে','retail','auto']) && !has(s,['leading zero','check digit','sticker','স্টিকার'])) {
      return R('হ্যাঁ, real barcode/QR auto তৈরি হয়, আর proof-এ scan test করে দেওয়া হয়। আপনার number বা data আর sample পাঠান।',
               'Yes, real barcodes/QR codes are generated automatically and scan-tested on the proof. Send your numbers or data and a sample.');
    }
    /* 12) Data format / data merge */
    if (has(s,['data merge','ডাটা মার্জ','ডেটা মার্জ','csv','excel data','data format','কোন format এ data','কি format এ data'])) {
      return R('হ্যাঁ, Excel বা CSV data থেকে InDesign data merge হয়, bulk label/tag auto তৈরি হয়। আপনার data file আর design sample পাঠান।',
               'Yes, InDesign data merge works from Excel or CSV data, creating bulk labels/tags automatically. Send your data file and design sample.');
    }
    /* 13) Hang tag automation benefit */
    if (hang && auto && has(s,['সাহায্য','সুবিধা','help','কিভাবে কাজে','কীভাবে কাজে'])) {
      return R('Hang tag automation-এ Excel-এর style, size, price, barcode সরাসরি InDesign template-এ বসে যায়। একবার template তৈরি হলে শত শত tag ভুল ছাড়া দ্রুত print-ready হয়।',
               'With hang tag automation, style, size, price and barcode from Excel flow straight into the InDesign template. Once ready, hundreds of tags become print-ready quickly without typing mistakes.');
    }
    /* 14) Excel macro/template capability */
    if (exc && has(s,['macro','ম্যাক্রো','template','টেমপ্লেট']) && has(s,['বানাতে','বানান','পারো','পারেন','make','build','চাই','লাগবে','chai','lagbe'])) {
      return R('হ্যাঁ, আপনার condition অনুযায়ী Excel macro template বানানো হয়, demo-ও আগে দেখতে পারবেন। আপনার sample file আর কি output চান বলুন।',
               'Yes, Excel macro templates are built to your condition, and you can check a demo first. Send your sample file and tell me the output you want.');
    }
    /* 15) Start / order */
    if (has(s,['order','অর্ডার','কাজ দিতে চাই','কাজ শুরু করতে চাই','hire','kaj dite chai','start korte chai','শুরু করবো','কিনতে চাই','kinte chai']) || hasW(s,['buy'])) {
      return R('কাজ শুরু করতে আপনার কি কাজ, sample/data আর কি লাগবে সেটা বলুন বা email করুন। Template হলে Excel page থেকে Order Now চাপলেই হবে।',
               'To start, tell me your job, sample/data and what you need, or email them. For a template, just use Order Now on the Excel page.');
    }
    return null;
  }
  function buildReply(text, bnOverride) {
    var bn = bnOverride !== undefined ? bnOverride : isBengali(text), s = (text || '').toLowerCase().replace(/\s+/g,' ').replace(/indesgin|indesing|indesignn/g,'indesign').replace(/\bexel\b/g,'excel').replace(/scrpit/g,'script').replace(/\bprise\b/g,'price').replace(/automtion/g,'automation').replace(/hangtag|handtag|hang-tag/g,'hang tag').replace(/হ্যান্ডট্যাগ|হ্যান্ড ট্যাগ|হ্যাং ট্যাগ/g,'হ্যাংট্যাগ').replace(/barcod(?!e)/g,'barcode').replace(/lebel/g,'label').replace(/prosess/g,'process'), page = matchPage(s);
    var reply = null;
    function R(b,e){ reply = bn ? b : e; }
    var priceQ = !has(s,['experience','অভিজ্ঞতা','oviggota']) && has(s,['price','cost','দাম','কত টাকা','রেট কত','koto taka','rate koto','how much']) || hasW(s,['charge','dam','rate']);
    var qb=qbank(s,bn); var core=coreIntent(s,bn,priceQ); var procQ=has(s,['procedure','প্রসিডিউর','your process','the process','process কি','processটা','kajer process','কাজের process','process ta']) && !has(s,['colour','color','spot','cmyk']); if(core){reply=core;} else if(qb && !procQ){reply=qb;}
    else if (has(s,['কেমন আছো','কেমন আছেন','how are you','kemon achen','kemon acho'])) {
      R('ভালো আছি, ধন্যবাদ। বলুন, আপনার কি কাজ লাগবে?','I am well, thank you. Tell me, what work do you need?'); page=null;
    } else if (has(s,['তোমার নাম','who are you','your name'])) {
      R('আমি Emon Howlader-এর Voice Assistant। বলুন, আপনার কি কাজ লাগবে?','I am Emon Howlader\u2019s Voice Assistant. Tell me, what work do you need?'); page=null;
    } else if (has(s,['আবহাওয়া','weather'])) {
      R('ওটা আমি বলতে পারবো না, তবে কাজের ব্যাপারে সাহায্য করতে পারি। আপনার কি কাজ লাগবে বলুন।','I cannot tell the weather, but I can help with work. Tell me what you need.'); page=null;
    } else if (has(s,['nda','এনডিএ','গোপনীয়','confidential'])) {
      R('আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, share করা হয় না। NDA লাগলে email করুন, Emon নিজে দেখে confirm করবেন।','Your data is used only for your job and never shared. If you need an NDA, email us and Emon will confirm himself.'); page=null;
    } else if (has(s,['সিকিউর','secure','security','নিরাপদ','safe','data after','share করবেন','data share'])) {
      R('হ্যাঁ, নিরাপদ। আপনার data শুধু আপনার কাজের জন্যই ব্যবহার হয়, অন্য কারো সাথে share করা হয় না, কাজ শেষে চাইলে file delete করে দেওয়া হয়। Macro enable কেন লাগে তার guide-ও দেওয়া হয়, আগে demo দেখে নিতে পারবেন।','Yes, it is safe. Your data is used only for your job, never shared, and files can be deleted after delivery. You also get a guide on why macros need enabling, and you can see a demo first.');
    } else if (has(s,['প্রসিডিউর','procedure','your process','the process','process কি','processটা','how do you work','workflow','কাজের ধাপ','steps','কিভাবে কাজ করো','কীভাবে কাজ করো','কিভাবে কাজ করেন','kaj kivabe','kajer process','কাজ কিভাবে হয়'])) {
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
    } else if (has(s,['কালকে','আজকে','জরুরি','urgent','tomorrow','today','lead time','how long','কত দিন','কতদিন','deadline','ডেডলাইন','koto din','kotodin','kobe pabo','সময় লাগবে','সময় কত লাগবে','কত সময় লাগবে','কবে পাবো','kalke','ajke','কবে দেবেন','কবে হবে'])) {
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
      R('হ্যাঁ, InDesign, Excel আর Illustrator-এর script আপনার condition অনুযায়ী বানিয়ে দেওয়া হয়, এটা paid service, free নয়। আপনার total details বলুন বা email করুন, দাম কাজ দেখে Emon নিজে confirm করবেন।','Yes, scripts for InDesign, Excel and Illustrator are made to your exact condition; this is a paid service, not free. Share your total details by email and Emon will confirm the price himself.');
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
      R('কাজ শুরু করতে আপনার কি কাজ, sample/data আর কি লাগবে সেটা বলুন বা email করুন। Template হলে Excel page থেকে Order Now চাপলেই হবে।','To start, tell me your need or email your sample/data. For a template, use Order Now on the Excel page.');
    } else if (has(s,['hello','হ্যালো','আসসালামু','salam']) || hasW(s,['hi'])) {
      R('আসসালামু আলাইকুম! আমি সাহায্য করতে আছি। বলুন, আপনার কি লাগবে, কি সমস্যা face করছেন?','Hello! I am here to help. Tell me what you need and what problem you are facing.');
      page=null;
    } else if (page) {
      R('হ্যাঁ, এই কাজটা Emon করেন। আপনার কাজের বিবরণটা একটু বলুন, sample থাকলে পাঠান, তাহলে ঠিকভাবে বলতে পারবো।','Yes, Emon does this work. Tell me a little about your job and send a sample if you have one, then I can guide you properly.');
    } else {
      R('হ্যাঁ, আমি সাহায্য করতে ইচ্ছুক আছি। বলুন, আপনার কি লাগবে? কি সমস্যা face করছেন, কি চাচ্ছেন, একটু বিস্তারিত বলুন, তাহলে আপনার problem অনুযায়ী solution বলতে পারবো।','Yes, I am happy to help. Tell me, what do you need? What problem are you facing and what are you looking for? Share a little detail and I will suggest the right solution.');
      page = null;
    }
    return { reply: short2(reply), page: page, lang: bn ? 'bn-BD' : 'en-US' };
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
        u.lang = useLang; u.pitch = 1.05; u.rate = 0.84; /* sweet, soft voice */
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
        if (false && data && data.reply && String(data.reply) !== local.reply && (local.lang.indexOf('bn') !== 0 || /[\u0980-\u09FF]/.test(String(data.reply)))) {
          addMsg(String(data.reply).slice(0, 800), 'bot');
          speak(String(data.reply).slice(0, 800), local.lang, null);
        }
      }).catch(function () {});
  }
  var _lastQ='',_lastT=0; function submitText(text) {
    text = (text || '').trim(); if (!text) return;
    var now=Date.now(); if(text===_lastQ && now-_lastT<4000) return; _lastQ=text; _lastT=now;
    try{speechSynthesis.cancel();}catch(e){}
    addMsg(text, 'user'); input.value = ''; answer(text);
  }

  btn.addEventListener('click', function () {
    panel.classList.toggle('open'); try{var pu=new SpeechSynthesisUtterance('');speechSynthesis.speak(pu);}catch(e){}
    if (panel.classList.contains('open') && !greeted) {
      greeted = true;
      addMsg('আসসালামু আলাইকুম, বলুন কি কাজ লাগবে? / Hello, what work do you need?', 'bot');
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
      if(recog._done)return; recog._done=true; try{recog.stop();}catch(x){}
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
