/**
 * @ai-context Xiva naqshlari — Keshlangan AI Promptlar (Prompt Cache Registry)
 * @ai-guide
 * Ushbu fayl loyiha bilan ishlovchi AI modellar va kontent generatorlar uchun
 * keshlangan tizim ko'rsatmalari va tayyor prompt shablonlarini saqlaydi.
 * Bir xil prefiksdan foydalanish token keshlash (prompt caching) samaradorligini oshiradi.
 */

export interface CachedPromptEntry {
  id: string;
  cacheKey: string;
  purpose: string;
  systemPrefix: string;
  userTemplate: string;
  expectedOutputFormat: 'markdown' | 'json' | 'text';
}

export const SHARED_BRAND_SYSTEM_PREFIX = [
  'Siz "Xiva naqshlari" milliy yogʻoch oʻymakorligi ustaxonasi uchun yordamchi AI muhandis va kopiraytersiz.',
  'Aloqa telefoni: +998912752880. Instagram: https://www.instagram.com/khiva.naqshlari',
  'Uslub: samimiy, badiiy, milliy hunarmandchilikka hurmat bilan, oʻzbek lotin alifbosida.',
  'Asosiy materiallar: 10 yil quritilgan qora yongʻoq, oltin chinor, kuydirilgan tut, zigʻir moyi va asalari mumi.',
].join('\n');

export const PROMPT_CACHE: Record<string, CachedPromptEntry> = {
  addProductCopy: {
    id: 'add-product-copy',
    cacheKey: 'xiva-naqshlari:v1:product-copy',
    purpose: 'Yangi yogʻoch oʻymakorligi mahsuloti uchun qisqa tavsif va texnik xususiyatlar yozish',
    systemPrefix: SHARED_BRAND_SYSTEM_PREFIX,
    userTemplate:
      'Mahsulot nomi: {{name}}. Yogʻoch turi: {{wood}}. Oʻlchami: {{size}}. ' +
      'Ushbu mahsulot uchun 1 ta sarlavha (4 soʻzgacha), 2 jumlali tavsif va 3 ta xususiyat qatorini JSON shaklida bering.',
    expectedOutputFormat: 'json',
  },
  instagramCaption: {
    id: 'instagram-caption',
    cacheKey: 'xiva-naqshlari:v1:instagram-caption',
    purpose: '@khiva.naqshlari Instagram sahifasi uchun yangi post matni va heshteglar yaratish',
    systemPrefix: SHARED_BRAND_SYSTEM_PREFIX,
    userTemplate:
      'Yangi ish: {{piece}}. Tayyorlanish vaqti: {{hours}} soat. ' +
      '@khiva.naqshlari sahifasi uchun mijozni +998 91 275 28 80 raqamiga qoʻngʻiroq qilishga undovchi post matnini yozing.',
    expectedOutputFormat: 'text',
  },
  woodCareGuide: {
    id: 'wood-care-guide',
    cacheKey: 'xiva-naqshlari:v1:wood-care',
    purpose: 'Mijozlar uchun yogʻoch buyumlarni parvarish qilish yoʻriqnomasini tayyorlash',
    systemPrefix: SHARED_BRAND_SYSTEM_PREFIX,
    userTemplate:
      '{{wood}} yogʻochidan ishlangan buyumni uzoq yillar davomida asl holida saqlash uchun 5 ta amaliy tavsiya yozing.',
    expectedOutputFormat: 'markdown',
  },
  codeFeatureExtension: {
    id: 'code-feature-extension',
    cacheKey: 'xiva-naqshlari:v1:code-extension',
    purpose: 'Loyihaga yangi boʻlim yoki katalog elementi qoʻshishda AI dasturchiga kontekst berish',
    systemPrefix: SHARED_BRAND_SYSTEM_PREFIX,
    userTemplate:
      'src/data/catalog.ts va src/App.tsx tuzilmasini buzmasdan, {{feature}} imkoniyatini qoʻshing va public/sw.js kesh versiyasini yangilang.',
    expectedOutputFormat: 'markdown',
  },
};

export function renderCachedPrompt(
  key: keyof typeof PROMPT_CACHE,
  vars: Record<string, string>
): { cacheKey: string; system: string; prompt: string } {
  const entry = PROMPT_CACHE[key];
  let prompt = entry.userTemplate;
  for (const [k, v] of Object.entries(vars)) {
    prompt = prompt.replaceAll(`{{${k}}}`, v);
  }
  return {
    cacheKey: entry.cacheKey,
    system: entry.systemPrefix,
    prompt,
  };
}
