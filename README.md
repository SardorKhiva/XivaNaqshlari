# Xiva naqshlari — Yogʻoch oʻymakorligi PWA sayti

**Xiva naqshlari** — Xiva milliy yogʻoch oʻymakorligi ustaxonasi uchun yaratilgan zamonaviy **Progressive Web App (PWA)** landing page va interaktiv buyurtma platformasi.

- **Telefon:** [+998 91 275 28 80](tel:+998912752880)
- **Instagram:** [@khiva.naqshlari](https://www.instagram.com/khiva.naqshlari?avpt=aXMyMXRzeXg0dnh3)

---

## Asosiy imkoniyatlar

- **PWA (Progressive Web App):** `public/manifest.webmanifest` va `public/sw.js` orqali telefon hamda kompyuterga ilova sifatida oʻrnatiladi va oflayn rejimda ham ishlaydi.
- **Tezkor qoʻngʻiroq tugmachalari:** Yuqori menyu, asosiy boʻlim, buyurtma paneli, savat va ekran burchagidagi doimiy (`tel:+998912752880`) qoʻngʻiroq tugmasi.
- **Instagram media galereyasi:** `@khiva.naqshlari` sahifasiga bogʻlangan maxsus koʻrgazma boʻlimi.
- **WebGL2 yogʻoch tolasi va 3D chizma:** Kursor harakatiga javob beruvchi WebGL2 yogʻoch tolasi foni (`src/webgl/heroCanvas.ts`) va aylanuvchi Xiva lagancha/Girih chizmasi (`src/webgl/specsCanvas.ts`).
- **Interaktiv solishtirish va konstruktor:** Xom taxtadan tayyor naqshgacha solishtirish slayderi, yogʻoch turi (*Qora Yongʻoq*, *Oltin Chinor*, *Kuydirilgan Tut*), buyum va oʻlcham tanlash hamda buyurtma savati.
- **AI bilan ishlashga mos tuzilma:** `.ai/prompts.json`, `.ai/context.md`, `src/ai/promptCache.ts` va barcha asosiy fayllarda `@ai-context` / `@ai-guide` izohlari.

---

## Texnologiyalar

- **Frontend:** React 19, TypeScript, Vite
- **Animatsiyalar:** GSAP (ScrollTrigger), Lenis Smooth Scroll
- **Grafika:** WebGL2 GLSL shaderlar va HTML5 Canvas 2D
- **PWA:** Web App Manifest + Service Worker (`Network-First` va `Stale-While-Revalidate`)

---

## Loyiha tuzilmasi

```text
├── .ai/
│   ├── context.md              # AI yordamchilar uchun loyiha konteksti
│   └── prompts.json            # Keshlangan tayyor prompt shablonlari
├── public/
│   ├── assets/
│   │   ├── fonts/              # DM Sans va DM Mono shriftlari
│   │   ├── icons/              # PWA ikonalari (192x192, 512x512, maskable)
│   │   └── images/             # Yogʻoch oʻymakorligi fotosuratlari
│   ├── favicon.svg             # Xiva Girih logotipi
│   ├── manifest.webmanifest    # PWA manifest fayli
│   └── sw.js                   # Oflayn keshlash uchun Service Worker
├── src/
│   ├── ai/
│   │   └── promptCache.ts      # Keshlangan AI promptlar registri
│   ├── data/
│   │   └── catalog.ts          # Mahsulotlar, narxlar, telefon va Instagram
│   ├── styles/
│   │   └── main.css            # Yorugʻ va qorongʻi mavzu uslublari
│   ├── webgl/
│   │   ├── heroCanvas.ts       # WebGL2 yogʻoch tolasi foni
│   │   └── specsCanvas.ts      # 3D aylanuvchi lagancha va Girih yulduzi
│   ├── App.tsx                 # Asosiy sahifa komponenti
│   └── main.tsx                # Kirish nuqtasi va SW roʻyxatdan oʻtkazish
├── AI_GUIDE.md                 # AI dasturlash qoʻllanmasi
├── QOLLANMA.md                 # Foydalanuvchi va admin qoʻllanmasi
└── README.md                   # Loyiha haqida umumiy maʼlumot
```

---

## Ishga tushirish va yigʻish

```bash
# Kutubxonalarni oʻrnatish
npm install

# Ishlab chiqish rejimida ishga tushirish
npm run dev

# Tip tekshiruvi (lint)
npm run lint

# Ishlab chiqarish (production) uchun yigʻish
npm run build
```

Yigʻilgan tayyor PWA fayllar `dist/` papkasiga chiqariladi. Batafsil koʻrsatmalar uchun `QOLLANMA.md` va `AI_GUIDE.md` fayllarini koʻring.
