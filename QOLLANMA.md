# Qoʻllanma — Xiva naqshlari PWA saytini boshqarish

Ushbu qoʻllanma **Xiva naqshlari** saytida mahsulotlar, narxlar, rasmlar, telefon raqami va Instagram kontentlarini mustaqil tahrirlash hamda PWA ilova sifatida oʻrnatish tartibini tushuntiradi.

---

## 1. Aloqa raqami va Instagram manzilini oʻzgartirish

Barcha asosiy kontaktlar bir joyda — `src/data/catalog.ts` faylidagi `STORE_INFO` obyektida saqlanadi:

```ts
export const STORE_INFO = {
  brandName: 'Xiva naqshlari',
  phoneRaw: '+998912752880',
  phoneDisplay: '+998 91 275 28 80',
  phoneHref: 'tel:+998912752880',
  instagramHandle: '@khiva.naqshlari',
  instagramUrl: 'https://www.instagram.com/khiva.naqshlari?avpt=aXMyMXRzeXg0dnh3',
};
```

Raqam yoki Instagram havolasi oʻzgartirilganda barcha tugmalar (Header, Hero, Buyurtma, Savat, Footer va Floating Call button) avtomatik yangilanadi.

---

## 2. Yangi mahsulot, narx yoki yogʻoch turini qoʻshish

1. `src/data/catalog.ts` faylini oching.
2. **Mahsulot qoʻshish:** `PieceId` turiga yangi kalit qoʻshing va `PIECE_META` obyektida nomi, rasmi (`public/assets/images/...`) va qoʻshimcha narxini kiriting.
3. **Oʻlcham va bazaviy narx:** `SIZE_OPTIONS` massivida `basePrice` qiymatlarini `soʻm` hisobida oʻzgartiring.
4. **Instagram galereyasi:** `@khiva.naqshlari` sahifasidan olingan yangi rasmlarni `public/assets/images/` papkasiga joylashtiring va `INSTAGRAM_MEDIA` massiviga yangi obyekt qoʻshing.

---

## 3. PWA keshini yangilash (yangi rasm yoki matn qoʻshilganda)

Sayt oflayn ishlashi uchun `public/sw.js` rasmlarni keshda saqlaydi. Yangi rasm qoʻshganingizda:

1. `public/sw.js` faylini oching.
2. `PRECACHE_URLS` roʻyxatiga yangi rasm manzilini qoʻshing (masalan, `'/assets/images/yangi-lavh.jpg'`).
3. `CACHE_NAME` versiyasini oshiring (masalan, `'xiva-naqshlari-v1'` -> `'xiva-naqshlari-v2'`).

---

## 4. Saytni telefon yoki kompyuterga ilova (PWA) qilib oʻrnatish

- **Android (Chrome):** Sayt ochilganda *"Ilovani oʻrnatish"* tugmasini bosing yoki brauzer menyusidan **"Add to Home screen"** ni tanlang.
- **iPhone / iPad (Safari):** Pastdagi **"Share" (Ulashish)** tugmasini bosib, **"Add to Home Screen"** ni tanlang.
- **Kompyuter (Chrome / Edge):** Manzil satrining oʻng tomonidagi **Install** belgisini yoki sayt menyusidagi *"Ilovani oʻrnatish"* tugmasini bosing.

---

## 5. AI yordamida loyihani rivojlantirish

Loyihada AI token keshlash (prompt caching) va tezkor kontekst uchun maxsus fayllar tayyorlangan:
- `.ai/prompts.json` va `src/ai/promptCache.ts` — bir xil tizim prefiksidan foydalanadigan tayyor keshlangan prompt shablonlari.
- `.ai/context.md` va `AI_GUIDE.md` — har qanday AI assistentga loyihani bir zumda tushuntirish uchun yoʻriqnoma.

---

## 6. GitHub Pages da deploy qilish (muhim!)

Sayt **Vite + React + TypeScript** asosida yozilgani uchun GitHub Pages da oddiy `main` branch papkasini emas, balki **GitHub Actions** orqali yigʻilgan `dist/` papkasini deploy qilish kerak (aks holda oq sahifa chiqadi):

1. Loyihani GitHub repository ga yuklang (`git push`).
2. GitHub repository → **Settings** → **Pages** boʻlimiga kiring.
3. **Build and deployment → Source** qismida **"GitHub Actions"** ni tanlang.
4. `.github/workflows/deploy.yml` avtomatik ishga tushib, `npm run build` qiladi va saytni jonli efirga chiqaradi (`vite.config.ts` dagi `base: './'` tufayli har qanday `/repo-nomi/` manzilida toʻliq ishlaydi).

## 7. Boshqa hosting va ishga tushirish

Saytni **Vercel**, **Netlify** yoki **Cloudflare Pages** ga joylashtirish uchun:
- Build buyrugʻi: `npm run build`
- Chiqish papkasi: `dist`
- HTTPS yoqilgan boʻlishi shart (PWA Service Worker faqat HTTPS yoki `localhost` da ishlaydi).
