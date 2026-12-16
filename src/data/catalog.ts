/**
 * @ai-context Xiva naqshlari — Markaziy katalog va aloqa ma'lumotlari
 * @ai-guide
 * - Yangi mahsulot qo'shish uchun `PieceId` turini va `PIECE_META` obyektini kengaytiring.
 * - Yangi yog'och turini qo'shish uchun `WoodId`, `WOOD_META` va `src/styles/main.css` ichidagi
 *   `[data-finish='...']` CSS filtrlarini yangilang.
 * - Instagram media kontentlarini almashtirish uchun `INSTAGRAM_MEDIA` massividagi rasm
 *   manzillarini `public/assets/images/` dagi fayllarga yo'naltiring va `public/sw.js` keshini yangilang.
 */

export type WoodId = 'yongoq' | 'chinor' | 'tut';
export type PieceId = 'lagancha' | 'quticha' | 'lavh';
export type SizeLabel = '28 sm' | '38 sm' | '48 sm';

export const STORE_INFO = {
  brandName: 'Xiva naqshlari',
  tagline: 'Qoʻl mehnati bilan yaratilgan Xiva yogʻoch sanʼati.',
  phoneRaw: '+998912752880',
  phoneDisplay: '+998 91 275 28 80',
  phoneHref: 'tel:+998912752880',
  instagramHandle: '@khiva.naqshlari',
  instagramUrl: 'https://www.instagram.com/khiva.naqshlari?avpt=aXMyMXRzeXg0dnh3',
  city: 'Xiva, Oʻzbekiston',
} as const;

export const WOOD_META: Record<WoodId, { name: string; dot: string }> = {
  yongoq: { name: 'Qora Yongʻoq', dot: '#5C3A21' },
  chinor: { name: 'Oltin Chinor', dot: '#A6733C' },
  tut: { name: 'Kuydirilgan Tut', dot: '#2D231C' },
};

export const PIECE_META: Record<
  PieceId,
  { name: string; previewSrc: string; baseAdd: number; subtitle: string }
> = {
  lagancha: {
    name: 'Bezakli Lagancha',
    previewSrc: './assets/images/hero-vessel.jpg',
    baseAdd: 0,
    subtitle: 'Xiva anʼanaviy islimiy naqshli lagancha',
  },
  quticha: {
    name: 'Zargarlik Qutisi',
    previewSrc: './assets/images/showcase-workshop.jpg',
    baseAdd: 90000,
    subtitle: 'Girih bezakli qoʻl mehnati sandiqchasi',
  },
  lavh: {
    name: 'Oʻymakor Lavh',
    previewSrc: './assets/images/carved-relief.jpg',
    baseAdd: 60000,
    subtitle: 'Yaxlit yogʻochdan oʻyilgan yigʻma kitob lavhi',
  },
};

export const SIZE_OPTIONS: {
  size: SizeLabel;
  label: string;
  basePrice: number;
  scale: number;
}[] = [
  { size: '28 sm', label: 'Kichik · 28 sm', basePrice: 420000, scale: 0.94 },
  { size: '38 sm', label: 'Oʻrta · 38 sm', basePrice: 580000, scale: 1.0 },
  { size: '48 sm', label: 'Katta · 48 sm', basePrice: 740000, scale: 1.05 },
];

export const SHOWCASE_STAGES = [
  {
    src: './assets/images/showcase-studio.jpg',
    alt: 'Xiva naqshlari — qora yongʻoq yogʻochidan oʻyilgan bezakli lagancha galereya toshida',
    title: 'Chuqur Islimiy Naqsh',
    sub: 'Xiva ustalari qoʻlida qora yongʻoqdan oʻyilgan bezakli lagancha',
  },
  {
    src: './assets/images/showcase-courtyard.jpg',
    alt: 'Quyoshli milliy hovlida anorlar va choy piyolalari bilan bezatilgan yogʻoch lagancha',
    title: 'Hovli va Dasturxon Fayzi',
    sub: 'Tabiiy zigʻir moyi bilan namlikdan himoyalangan yuza',
  },
  {
    src: './assets/images/showcase-workshop.jpg',
    alt: 'Ustaxonada oʻymakorlik iskanalari, naqshinkor zargarlik qutisi va lavh',
    title: 'Xiva Ustaxona Anʼanasi',
    sub: 'Qoʻlda bolgʻalangan iskana izlari bilan yaratilgan lavh va quticha',
  },
  {
    src: './assets/images/showcase-interior.jpg',
    alt: 'Zamonaviy yorugʻ xonadonda travertin javon ustidagi yogʻoch bezak buyumi',
    title: 'Zamonaviy Interyer Uchun',
    sub: 'Har bir xonadonga iliqlik va tabiiy koʻrk bagʻishlaydi',
  },
];

export interface InstagramMediaItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  tag: string;
}

/**
 * @ai-guide Instagram (@khiva.naqshlari) media namoyish kartochkalari.
 * Yangi post rasmlarini qo'shish uchun ushbu ro'yxatga yangi element qo'shing.
 */
export const INSTAGRAM_MEDIA: InstagramMediaItem[] = [
  {
    id: 'ig-lagancha',
    src: './assets/images/showcase-studio.jpg',
    alt: 'Xiva naqshlari Instagram — chuqur oʻyilgan yongʻoq lagancha',
    title: 'Ichan Qalʼa Islimiy Laganchasi',
    caption: 'Yaxlit qora yongʻoqdan 48 soatlik qoʻl mehnati bilan oʻyilgan.',
    tag: 'Lagancha',
  },
  {
    id: 'ig-workshop',
    src: './assets/images/showcase-workshop.jpg',
    alt: 'Xiva naqshlari Instagram — ustaxona jarayoni, lavh va zargarlik qutisi',
    title: 'Lavh va Zargarlik Qutichalari',
    caption: 'Iskana bilan qoʻlda chizilgan va oʻyilgan sovgʻabop toʻplamlar.',
    tag: 'Ustaxona',
  },
  {
    id: 'ig-wax',
    src: './assets/images/bento-wax.jpg',
    alt: 'Xiva naqshlari Instagram — asalari mumi bilan pardozlash',
    title: 'Tabiiy Asalari Mumi Pardozi',
    caption: 'Har bir buyum zigʻir moyi va tabiiy mum bilan himoyalanadi.',
    tag: 'Pardoz',
  },
  {
    id: 'ig-interior',
    src: './assets/images/showcase-interior.jpg',
    alt: 'Xiva naqshlari Instagram — interyer uchun milliy yogʻoch buyumlar',
    title: 'Interyer va Mehmonxona Bezaklari',
    caption: 'Buyurtma asosida istalgan oʻlcham va yogʻoch turida tayyorlanadi.',
    tag: 'Buyurtma',
  },
];

export function formatSum(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} soʻm`;
}
