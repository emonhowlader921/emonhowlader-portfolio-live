# ছবি পরিবর্তন ও আপলোড করার সহজ বাংলা গাইড (Images Guide)

আপনার ওয়েবসাইটের সব ছবি একটিমাত্র কেন্দ্রীয় ফোল্ডারে (`public/images/`) পরিষ্কার ইংরেজি নামে রাখা হয়েছে এবং সব ছবির তালিকা একটি সেন্ট্রাল ফাইল (`content/images.json` + `src/config/siteImages.ts`) থেকে নিয়ন্ত্রিত হয়।

---

## ১. কোন ফাইলটি কোন ছবির জন্য ব্যবহার হচ্ছে

| ছবির স্লট | ফাইলের নাম (`public/images/`) | সাইটে কোথায় দেখা যায় |
|---|---|---|
| `heroPortrait` | `emon-howlader-portrait.jpg` | হোমপেজের উপরের আর্চ (Arch) ফ্রেম, ব্রাউজার ফ্যাভিকন ও প্রোফাইল ফ্লিপ কার্ড |
| `aboutPolyhedron` | `about-polyhedron-wireframe.png` | About সেকশনের নীল পলিহেড্রন ওয়্যারফ্রেম ভিজ্যুয়াল |
| `aboutInlineHangTag` | `gallery-hang-tag-foil.jpg` | About সেকশনের ইনলাইন হ্যাং ট্যাগ ছবি |
| `aboutInlineExcel` | `service-excel-automation.jpg` | About সেকশনের ইনলাইন এক্সেল ছবি |
| `serviceGraphicDesign` | `service-garments-accessories.jpg` | সার্ভিস ০১ (Graphic Design) প্রিভিউ ও সার্ভিস পেজ |
| `serviceGarmentsAccessories` | `gallery-hang-tag-foil.jpg` | সার্ভিস ০২ (Garments Accessories Design) প্রিভিউ ও সার্ভিস পেজ |
| `serviceExcelAutomation` | `service-excel-automation.jpg` | সার্ভিস ০৩ (Excel & Automation) প্রিভিউ ও সার্ভিস পেজ |
| `serviceInDesignAutomation` | `service-indesign-workflow.jpg` | সার্ভিস ০৪ (InDesign Automation) প্রিভিউ ও সার্ভিস পেজ |
| `servicePrepressProduction` | `service-prepress-production.jpg` | সার্ভিস ০৫ (Pre-press & Print Production) প্রিভিউ ও সার্ভিস পেজ |
| `workHangTag` | `work-hang-tag-system.webp` | পোর্টফোলিও কার্ড ০১ (Hang-Tag System) |
| `workCareLabel` | `work-care-label-automation.webp` | পোর্টফোলিও কার্ড ০২ (Care & Woven Label Suite) |
| `workBarcode` | `work-barcode-sticker-batch.webp` | পোর্টফোলিও কার্ড ০৩ (Barcode & QR Label Batch) |
| `workPriceCarton` | `work-price-tag-carton-set.webp` | পোর্টফোলিও কার্ড ০৪ (Carton, Price & Polybag Set) |
| `galleryCareLabelIso` | `gallery-care-label-iso.jpg` | ড্র্যাগ গ্যালারি — কেয়ার লেবেল |
| `galleryPriceTagGrid` | `gallery-price-tag-grid.jpg` | ড্র্যাগ গ্যালারি — প্রাইস ট্যাগ ও জার্নাল |
| `galleryBarcodeRoll` | `gallery-barcode-roll.jpg` | ড্র্যাগ গ্যালারি — থার্মাল বারকোড রোল |
| `galleryCartonStickers` | `gallery-carton-stickers.jpg` | ড্র্যাগ গ্যালারি — কার্টন স্টিকার ও পলিব্যাগ |
| `journalBengaliExcel` | `journal-bengali-excel-training.jpg` | বাংলা এক্সেল লেসন ও জার্নাল কার্ড |

---

## ২. কোড না ছুঁয়ে ছবি বদলানোর ২টি সহজ উপায়

### উপায় A: একদম একই নামে GitHub-এ ছবি রিপ্লেস করুন (সবচেয়ে সহজ)
১. আপনার নতুন ছবিটি প্রস্তুত করুন এবং **সাইজ ৩০০–৪০০ KB-এর নিচে** রাখুন (`JPG`, `PNG` বা `WEBP`)।
২. ফাইলের নাম ওপরের টেবিল অনুযায়ী **হুবহু একই** রাখুন (যেমন হিরো ছবির জন্য `emon-howlader-portrait.jpg`)।
৩. আপনার GitHub রিপোজিটরিতে (`emonhowlader921/emonhowlader-portfolio-live`, `branch: main`) গিয়ে `public/images/` ফোল্ডার খুলুন → **Add file → Upload files** এ ক্লিক করে নতুন ফাইলটি আপলোড করে **Commit changes** দিন।
৪. GitHub-এ Commit হওয়ামাত্র **Cloudflare Pages** স্বয়ংক্রিয়ভাবে নতুন বিল্ড তৈরি করে লাইভ সাইটে ছবি আপডেট করে দেবে।

### উপায় B: `/admin` ড্যাশবোর্ড থেকে ছবি ও Alt টেক্সট বদলান
১. ব্রাউজারে `https://emonhowlader.pages.dev/admin/` খুলুন এবং GitHub দিয়ে লগইন করুন।
২. বাম পাশের মেনু থেকে **Site SEO, Contact & Images → Central Image Registry** এ যান।
৩. যে ছবিটি বদলাতে চান সেখানে ক্লিক করে নতুন ছবি আপলোড করুন এবং **Alt Text** আপডেট করে **Publish** বাটনে ক্লিক করুন।

---

## ৩. ছবির মান ভালো রাখার পরামর্শ
- পোর্ট্রেট ও কার্ড ছবির জন্য কমপক্ষে `1000px–1400px` প্রস্থ রাখুন, তবে ফাইল যেন অযথা ভারী না হয়।
- প্রতিবার ছবি পরিবর্তন করলে সেটির **Alt Text** বাংলা বা ইংরেজিতে স্পষ্ট রাখুন (যেমন: *Hang tag and care label InDesign automation workflow in Bangladesh*) — এতে Google Image Search-এ আপনার কাজ র‍্যাঙ্ক করতে সুবিধা হবে।
