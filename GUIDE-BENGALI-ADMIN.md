# `/admin` প্যানেল (Decap CMS) ব্যবহার ও সেটআপ করার বাংলা গাইড

আপনার ওয়েবসাইটে একটি বিনামূল্যের Open-Source **Decap CMS (`/admin`)** প্যানেল যোগ করা হয়েছে। এর জন্য কোনো মাসিক বিল, আলাদা সার্ভার বা পেইড ডাটাবেস লাগে না — সব পরিবর্তন সরাসরি আপনার **GitHub রিপোজিটরি**-তে সেভ হয় এবং **Cloudflare Pages** স্বয়ংক্রিয়ভাবে সাইট রিবিল্ড করে।

---

## ১. প্রথমবার সেটআপ (মাত্র ৫ মিনিটের কাজ)

### ধাপ ১: GitHub-এ কোড আপলোড ও Cloudflare Pages কানেক্ট করুন
১. আপনার প্রোজেক্টের সব ফাইল GitHub-এ একটি নতুন বা বিদ্যমান রিপোজিটরিতে পুশ করুন।
২. Cloudflare Dashboard-এ গিয়ে **Workers & Pages → Create → Pages → Connect to Git** নির্বাচন করুন।
৩. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Deploy করে আপনার সাইটের URL নিন (যেমন `https://emonhowlader.pages.dev` বা আপনার কাস্টম ডোমেইন)।

### ধাপ ২: GitHub OAuth App তৈরি করুন (বিনামূল্যে লগইনের জন্য)
১. GitHub-এ লগইন করে যান: **Settings → Developer settings → OAuth Apps → New OAuth App**
2. নিচের তথ্যগুলো দিন:
   - **Application name:** `Emon Portfolio CMS`
   - **Homepage URL:** `https://emonhowlader.pages.dev`
   - **Authorization callback URL:** `https://emonhowlader.pages.dev/api/callback`
3. তৈরি হলে **Client ID** কপি করুন এবং **Generate a new client secret** ক্লিক করে **Client Secret** কপি করুন।

### ধাপ ৩: Cloudflare Pages-এ Keys বসান (কোডে নয়, Dashboard-এ)
১. Cloudflare Pages প্রোজেক্ট → **Settings → Environment variables → Production** এ যান।
2. নিচের ২টি ভ্যারিয়েবল যোগ করুন:
   - `GITHUB_CLIENT_ID` = আপনার কপি করা GitHub Client ID
   - `GITHUB_CLIENT_SECRET` = আপনার কপি করা GitHub Client Secret (Encrypt অন রাখুন)
3. প্রোজেক্টের `public/admin/config.yml` ফাইলে আপনার রিপোজিটরি (`emonhowlader921/emonhowlader-portfolio-live`, `branch: main`) ও লাইভ URL (`https://emonhowlader.pages.dev`) ইতিমধ্যেই সেট করা আছে — কোনো Secret কোডে রাখা হয়নি।
4. Cloudflare-এ একটি **Retry deployment** দিন।

---

## ২. `/admin` থেকে যা যা এডিট করতে পারবেন (কোড ছাড়াই)

ব্রাউজারে `https://emonhowlader.pages.dev/admin/` ভিজিট করে **Login with GitHub** চাপুন। লগইন করার পর পাবেন:

### (ক) SEO ও কন্টাক্ট সেটিংস (`Site SEO, Contact & Images → SEO & Contact Settings`)
- সাইটের মূল Title, Meta Description, Keywords, OG Share Title/Description/Image, Canonical URL, ইমেইল ও WhatsApp Brief লিংক বদলাতে পারবেন।

### (খ) ছবি ও Alt Text পরিবর্তন (`Central Image Registry`)
- হোমপেজের পোর্ট্রেট, সার্ভিস প্রিভিউ, পোর্টফোলিও এবং গ্যালারির যেকোনো ছবি নতুন করে আপলোড ও Alt টেক্সট পরিবর্তন করা যাবে।

### (গ) সার্ভিস ও FAQ এডিট (`Services & FAQ`)
- ৫টি সার্ভিসের শিরোনাম, ট্যাগ, বিস্তারিত বর্ণনা, Deliverables, নিজস্ব SEO Title/Description ও FAQ যোগ/পরিবর্তন করতে পারবেন।
- মেইন **FAQ সেকশন** থেকে নতুন প্রশ্ন-উত্তর যোগ বা এডিট করা যাবে।

### (ঘ) নতুন জার্নাল / বাংলা এক্সেল লেসন যোগ (`Journal Posts`)
- **Add Posts** এ ক্লিক করে নতুন আর্টিকেল লিখুন:
  - `Title`, `Slug` (ইংরেজিতে ছোট হাতের অক্ষর ও হাইফেন দিয়ে, যেমন `bengali-excel-vlookup-guide`), `SEO Title`, `SEO Description`, `Hero Image` ও `Alt Text`, `Body` (বিস্তারিত লেখা), `FAQ`, `CTA Button Label` এবং `Status` (`published` অথবা `draft`)।

### (ঙ) নতুন কাস্টম পেজ তৈরি (`Custom Pages`)
- **Add Custom Pages** থেকে যেকোনো নতুন পেজ তৈরি করতে পারবেন (যেমন `/trim-checklist`):
  - `Page Title`, `URL Slug`, `SEO Title`, `SEO Description`, `Hero Image`, `Body`, `FAQ`, `CTA Label`
  - **Status:** `published` রাখলে লাইভ হবে; `draft` রাখলে লুকানো থাকবে।
  - **Show in Navigation Menu?:** চালু করলে মেনু ও ড্রপডাউনে স্বয়ংক্রিয়ভাবে পেজের লিংক দেখাবে!

---

## ৩. সেভ করার পর কী হয়?
আপনি যখনই `/admin`-এ **Publish** ক্লিক করবেন:
1. Decap CMS স্বয়ংক্রিয়ভাবে আপনার GitHub রিপোজিটরিতে নতুন JSON/ছবি সেভ করে।
2. Cloudflare Pages প্রায় ৩০–৬০ সেকেন্ডের মধ্যে সাইট রিবিল্ড করে।
3. `npm run build`-এর ভেতরে থাকা স্ট্যাটিক SEO স্ক্রিপ্ট **স্বয়ংক্রিয়ভাবে `sitemap.xml`, `robots.txt`, JSON-LD এবং নতুন পেজগুলোর HTML জেনারেট করে ফেলে**।
