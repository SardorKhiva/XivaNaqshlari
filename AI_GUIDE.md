# AI_GUIDE.md — AI Dasturlash Yordamchilari Uchun Qoʻllanma

Ushbu hujjat AI agentlar va LLM yordamchilari uchun **Xiva naqshlari** kod bazasida aniq, tez va keshlangan promptlar asosida ishlash qoidalarini belgilaydi.

## 1. Prompt Keshlash (Prompt Caching) Arxitekturasi

Token sarfini kamaytirish va izchil natija olish uchun barqaror tizim prefiksi (`SHARED_BRAND_SYSTEM_PREFIX`) ajratib qoʻyilgan:
- **TypeScript manba:** `src/ai/promptCache.ts`
- **JSON manifest:** `.ai/prompts.json`
- **Kontekst fayli:** `.ai/context.md`

### Keshlangan promptlardan foydalanish
`src/ai/promptCache.ts` ichidagi `renderCachedPrompt(key, vars)` funksiyasi har doim oʻzgarmas `system` prefiksini birinchi oʻringa qoʻyadi. Bu Gemini/Claude/OpenAI kabi modellarda **prefix caching** ni faollashtirish uchun eng qulay tuzilmadir.

Mavjud kesh kalitlari:
- `xiva-naqshlari:v1:product-copy` — Yangi mahsulot tavsifi va xususiyatlari
- `xiva-naqshlari:v1:instagram-caption` — `@khiva.naqshlari` uchun post matni
- `xiva-naqshlari:v1:wood-care` — Yogʻochni parvarishlash qoʻllanmasi
- `xiva-naqshlari:v1:code-extension` — Yangi funksiya qoʻshish shabloni

## 2. Kod Bazasi Qoidalari (Invariants)

1. **Maʼlumot va UI ajratilgan:** Mahsulotlar, narxlar, telefon (`+998912752880`) va Instagram (`https://www.instagram.com/khiva.naqshlari?avpt=aXMyMXRzeXg0dnh3`) faqat `src/data/catalog.ts` da saqlanadi.
2. **Dizayn tokenlari:** `src/styles/main.css` da `:root` (light) va `:root[data-theme='dark']` ranglari ishlatiladi. Komponentlarda rang kodlarini hardcode qilmang.
3. **WebGL tozalash:** `heroCanvas.ts` va `specsCanvas.ts` har ikkisi cleanup funksiya (`() => void`) qaytaradi; React `useEffect` da xotira oqishini oldini olish uchun chaqirilishi shart.
4. **PWA muvofiqligi:** `public/manifest.webmanifest` va `public/sw.js` mavjud. Yangi rasm qoʻshilsa, `sw.js` dagi `CACHE_NAME` va `PRECACHE_URLS` ni yangilang.
5. **Tekshirish:** Oʻzgarishlardan keyin doimo `npm run lint` va `npm run build` bajaring.
