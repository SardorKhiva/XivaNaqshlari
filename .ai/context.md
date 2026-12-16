# AI Yordamchi Konteksti — Xiva naqshlari

Ushbu fayl AI dasturlash yordamchilari (Claude, Gemini, Cursor, Copilot va boshqalar) loyihani tez tushunishi va xatosiz oʻzgartirishi uchun yozilgan.

## Loyiha maqsadi
- **Brend:** Xiva naqshlari (Xiva milliy yogʻoch oʻymakorligi buyumlari)
- **Tur:** React 19 + TypeScript + Vite PWA (Progressive Web App)
- **Aloqa telefoni:** `+998912752880` (`tel:+998912752880`)
- **Instagram:** `https://www.instagram.com/khiva.naqshlari?avpt=aXMyMXRzeXg0dnh3`

## Asosiy fayllar xaritasi
- `src/data/catalog.ts` — Barcha mahsulotlar, yogʻoch turlari, narxlar, Instagram media kartochkalari va aloqa maʼlumotlari.
- `src/ai/promptCache.ts` & `.ai/prompts.json` — Keshlangan AI promptlar va tizim koʻrsatmalari.
- `src/App.tsx` — Asosiy landing sahifa, GSAP scroll animatsiyalari, PWA oʻrnatish tugmasi, telefon va Instagram bogʻlanishlari, savat (drawer).
- `src/webgl/heroCanvas.ts` — WebGL2 yogʻoch tolasi (wood grain) shader foni.
- `src/webgl/specsCanvas.ts` — Aylanuvchi 3D Xiva laganchasi va Girih yulduzi chizmasi.
- `src/styles/main.css` — Yorugʻ (`light`) va qorongʻi (`dark`) rang tizimi, yogʻoch filtrlari va moslashuvchan dizayn.
- `public/manifest.webmanifest` & `public/sw.js` — PWA manifest va oflayn keshlash xizmati.

## AI uchun muhim qoidalar
1. Yangi rasm `public/assets/images/` ga qoʻshilganda, albatta `public/sw.js` dagi `PRECACHE_URLS` va `CACHE_NAME` ni yangilang.
2. Narx va mahsulot oʻzgarishlarini faqat `src/data/catalog.ts` orqali bajaring.
3. Har qanday tahrirdan soʻng `npm run lint` (`tsc --noEmit`) va `npm run build` ni tekshiring.
4. Matnlar oʻzbek lotin alifbosida (`ʻ` belgisi bilan toʻgʻri imloda) boʻlishi shart.
