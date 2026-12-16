/**
 * @ai-context Xiva naqshlari — Asosiy PWA Landing Page komponenti
 * @ai-guide
 * - Mahsulotlar, narxlar, Instagram media va aloqa raqamlari `src/data/catalog.ts` dan keladi.
 * - WebGL2 yog'och tolasi foni: `src/webgl/heroCanvas.ts`.
 * - Aylanuvchi Xiva lagancha/Girih chizmasi: `src/webgl/specsCanvas.ts`.
 * - Keshlangan AI prompt shablonlari: `src/ai/promptCache.ts` va `.ai/prompts.json`.
 */
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  formatSum,
  INSTAGRAM_MEDIA,
  PIECE_META,
  PieceId,
  SHOWCASE_STAGES,
  SIZE_OPTIONS,
  SizeLabel,
  STORE_INFO,
  WOOD_META,
  WoodId,
} from './data/catalog';

gsap.registerPlugin(ScrollTrigger);

interface BagItem {
  piece: PieceId;
  wood: WoodId;
  size: SizeLabel;
  price: number;
  qty: number;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [wood, setWood] = useState<WoodId>('yongoq');
  const [piece, setPiece] = useState<PieceId>('lagancha');
  const [size, setSize] = useState<SizeLabel>('38 sm');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const checkoutTimerRef = useRef<number | null>(null);

  const currentBasePrice =
    SIZE_OPTIONS.find((s) => s.size === size)?.basePrice ?? 580000;
  const currentPrice = currentBasePrice + PIECE_META[piece].baseAdd;

  const selectedConfigRef = useRef<{
    piece: PieceId;
    wood: WoodId;
    size: SizeLabel;
    price: number;
  }>({
    piece: 'lagancha',
    wood: 'yongoq',
    size: '38 sm',
    price: 580000,
  });

  useEffect(() => {
    selectedConfigRef.current = {
      piece,
      wood,
      size,
      price: currentPrice,
    };
  }, [piece, wood, size, currentPrice]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 12;
      targetRotX = -ny * 8;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
        checkoutTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const selectWood = (nextWood: WoodId) => {
    setWood(nextWood);
  };

  const cancelPendingCheckout = () => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
      setCheckedOut(false);
    }
  };

  const addToBag = () => {
    cancelPendingCheckout();
    const activeCfg = selectedConfigRef.current;
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.piece === activeCfg.piece &&
          item.wood === activeCfg.wood &&
          item.size === activeCfg.size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          piece: activeCfg.piece,
          wood: activeCfg.wood,
          size: activeCfg.size,
          price: activeCfg.price,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    cancelPendingCheckout();
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleCheckout = () => {
    if (checkedOut) return;
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
    }
    setCheckedOut(true);
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      setBag([]);
      setCheckedOut(false);
      setDrawerOpen(false);
    }, 1200);
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const activeScale =
    SIZE_OPTIONS.find((s) => s.size === size)?.scale ?? 1.0;

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a
            href="#hero"
            className="brand-lockup"
            aria-label="Xiva naqshlari bosh sahifa"
          >
            <svg
              className="brand-mark"
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="6"
                y="6"
                width="16"
                height="16"
                stroke="currentColor"
                strokeWidth="2"
              />
              <rect
                x="6"
                y="6"
                width="16"
                height="16"
                transform="rotate(45 14 14)"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="14" cy="14" r="3" fill="currentColor" />
            </svg>
            <span className="brand-wordmark">{STORE_INFO.brandName}</span>
          </a>

          <nav className="header-nav" aria-label="Asosiy menyu">
            <a href="#showcase" className="nav-link">
              Namoyish
            </a>
            <a href="#craft" className="nav-link">
              Mahorat
            </a>
            <a href="#instagram" className="nav-link">
              Instagram
            </a>
            <a href="#order" className="nav-link">
              Buyurtma
            </a>

            {installPrompt && (
              <button
                type="button"
                className="pwa-install-btn"
                id="pwa-install-btn"
                onClick={handleInstallPwa}
              >
                Ilovani oʻrnatish
              </button>
            )}

            <a
              href={STORE_INFO.phoneHref}
              className="header-call-btn"
              id="header-call-btn"
              aria-label={`Telefon qilish: ${STORE_INFO.phoneDisplay}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M222.37 158.46l-47.11-21.11-.13-.06a16 16 0 0 0-15.17 1.4 8.12 8.12 0 0 0-.75.56L134.87 160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16 16 0 0 0 1.32-15.06l0-.12L97.54 33.64a16 16 0 0 0-16.62-9.52A56.26 56.26 0 0 0 32 80c0 79.4 64.6 144 144 144a56.26 56.26 0 0 0 55.88-48.92 16 16 0 0 0-9.51-16.62Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="header-call-text">{STORE_INFO.phoneDisplay}</span>
            </a>

            <button
              type="button"
              className="icon-btn theme-toggle"
              id="theme-toggle"
              aria-label="Yorugʻ va qorongʻi rejimni almashtirish"
              title="Mavzuni almashtirish"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <svg
                id="theme-icon-sun"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="128" cy="128" r="56" stroke="currentColor" strokeWidth="18" />
                <line x1="128" y1="24" x2="128" y2="44" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="128" y1="212" x2="128" y2="232" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="24" y1="128" x2="44" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="212" y1="128" x2="232" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="54" x2="68" y2="68" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="188" x2="202" y2="202" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="202" x2="68" y2="188" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="68" x2="202" y2="54" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              </svg>
              <svg
                id="theme-icon-moon"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn bag-trigger"
              id="bag-trigger"
              aria-label="Buyurtma savatini ochish"
              onClick={() => setDrawerOpen(true)}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="32"
                  y="72"
                  width="192"
                  height="144"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <path
                  d="M88 72V64a40 40 0 0 1 80 0v8"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <span className="bag-count" id="bag-count">
                {totalQty}
              </span>
            </button>
          </nav>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">Xiva naqshlari. Tirik yogʻoch.</h1>
              <p className="hero-sub">
                Xiva ustalari qoʻlida sayqallangan qora yongʻoq, chinor va tut
                yogʻochidan oʻyilgan lagancha, lavh va bezak buyumlari —
                xonadoningizga iliqlik va maʼno olib kiradi.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary magnetic-btn">
                  Buyurtma berish
                </a>
                <a
                  href={STORE_INFO.phoneHref}
                  className="btn btn-ghost"
                  id="hero-call-btn"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M222.37 158.46l-47.11-21.11-.13-.06a16 16 0 0 0-15.17 1.4 8.12 8.12 0 0 0-.75.56L134.87 160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16 16 0 0 0 1.32-15.06l0-.12L97.54 33.64a16 16 0 0 0-16.62-9.52A56.26 56.26 0 0 0 32 80c0 79.4 64.6 144 144 144a56.26 56.26 0 0 0 55.88-48.92 16 16 0 0 0-9.51-16.62Z"
                      stroke="currentColor"
                      strokeWidth="18"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Qoʻngʻiroq qilish
                </a>
              </div>

              <div className="hero-meta-bar">
                <a href={STORE_INFO.phoneHref} className="hero-meta-link">
                  Tel: {STORE_INFO.phoneDisplay}
                </a>
                <a
                  href={STORE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-meta-link"
                >
                  Instagram: {STORE_INFO.instagramHandle}
                </a>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="flask-tilt-wrap"
                ref={tiltWrapRef}
                id="flask-tilt-wrap"
              >
                <img
                  src="./assets/images/hero-vessel.jpg"
                  alt="Xiva naqshlari — yongʻoq yogʻochidan qoʻlda oʻyilgan milliy naqshli kosa va qadah"
                  className="flask-hero-img"
                  id="hero-flask-img"
                  data-finish={wood}
                  width={519}
                  height={692}
                />
              </div>
              <div className="flask-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="Yogʻoch turini tanlang"
              >
                {(Object.keys(WOOD_META) as WoodId[]).map((key) => {
                  const meta = WOOD_META[key];
                  const isActive = wood === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      data-finish={key}
                      aria-checked={isActive}
                      aria-label={`${meta.name} yogʻochi`}
                      onClick={() => selectWood(key)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ background: meta.dot }}
                      />
                      <span className="swatch-label">{meta.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Angle Environmental Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.src}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <img
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Namoyish bosqichlari"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`Koʻrinish ${i + 1}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Craft Transformation Comparison Slider */}
        <section id="process" className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <img
                  src="./assets/images/carved-relief.jpg"
                  alt="Chuqur islimiy va girih naqshlari oʻyilgan tayyor yongʻoq taxta"
                  className="comparison-img"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src="./assets/images/raw-slab.jpg"
                  alt="Chizilgan katakchalar va oʻymakorlik iskanalari bilan xom yongʻoq taxta"
                  className="comparison-img"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Xom yogʻoch va tayyor oʻymakorlikni solishtirish"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="thermal-copy">
              <h2 className="section-title">Xom taxtadan sanʼat asarigacha.</h2>
              <p className="section-sub">
                Har bir buyum kamida 10 yil tabiiy quritilgan yongʻoq yogʻochidan
                boshlanadi. Xivalik usta qoʻlida chizilgan girih va islimiy naqshlar
                oʻnlab soat davomida chuqur relyefga aylanadi.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Jarayon bosqichlari"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Xom yogʻoch
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Tayyor naqsh
                </button>
              </div>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <span className="metric-value">48 soat</span>
                  <span className="metric-label">Qoʻl mehnati vaqti</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">100%</span>
                  <span className="metric-label">Tabiiy yogʻoch va mum</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">Xiva ustaxona mahorati.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <img
                  src="./assets/images/carved-relief.jpg"
                  alt="Chuqur oʻyilgan oʻzbek milliy islimiy va girih naqshlari"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Girih va Islimiy</h3>
                  <p className="bento-sub">
                    Anʼanaviy geometrik va oʻsimliksimon naqshlarning nozik uygʻunligi
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <img
                  src="./assets/images/bento-wax.jpg"
                  alt="Oʻyilgan yongʻoq yuzasiga tabiiy asalari mumi va zigʻir moyi surtish jarayoni"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Asalari Mumi Qoplamasi</h3>
                  <p className="bento-sub">
                    Namlikdan asraydigan va tola goʻzalligini ochadigan tabiiy moy
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">38 sm · Lagancha</h3>
                    <p className="bento-sub">10 yil quritilgan qora yongʻoq</p>
                  </div>
                  <span className="spec-badge">Qoʻl ishi</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4.5: Instagram Media Gallery (@khiva.naqshlari) */}
        <section id="instagram" className="instagram-section">
          <div className="container">
            <div className="instagram-head">
              <div>
                <h2 className="section-title">Instagram sahifamizdan.</h2>
                <p className="section-sub">
                  Yangi oʻymakorlik ishlari, ustaxona jarayonlari va maxsus
                  buyurtmalarni {STORE_INFO.instagramHandle} sahifamizda kuzating.
                </p>
              </div>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                id="instagram-cta-btn"
              >
                Instagramda koʻrish ({STORE_INFO.instagramHandle})
              </a>
            </div>

            <div className="instagram-grid">
              {INSTAGRAM_MEDIA.map((item) => (
                <a
                  key={item.id}
                  href={STORE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ig-card"
                >
                  <div className="ig-media-wrap">
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="ig-media"
                      loading="lazy"
                    />
                    <span className="ig-tag">{item.tag}</span>
                  </div>
                  <div className="ig-body">
                    <h3 className="ig-title">{item.title}</h3>
                    <p className="ig-caption">{item.caption}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Finish & Size Configurator + Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <div className="order-plinth" aria-hidden="true" />
              <img
                src={PIECE_META[piece].previewSrc}
                alt={`${PIECE_META[piece].name} — ${WOOD_META[wood].name}`}
                className="order-flask-img"
                id="order-flask-img"
                data-finish={wood}
                width={519}
                height={692}
                style={{ transform: `scale(${activeScale})` }}
              />
            </div>

            <div className="order-panel">
              <h2 className="section-title">{PIECE_META[piece].name}</h2>
              <p className="order-price" id="order-price">
                {formatSum(currentPrice)}
              </p>

              <div className="config-group">
                <span className="config-label">Buyum turi</span>
                <div className="option-row" id="order-piece-row">
                  {(Object.keys(PIECE_META) as PieceId[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`pill-option${piece === key ? ' is-active' : ''}`}
                      onClick={() => setPiece(key)}
                    >
                      {PIECE_META[key].name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Yogʻoch turi</span>
                <div className="option-row" id="order-finish-row">
                  {(Object.keys(WOOD_META) as WoodId[]).map((key) => {
                    const meta = WOOD_META[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`pill-option${
                          wood === key ? ' is-active' : ''
                        }`}
                        onClick={() => selectWood(key)}
                      >
                        <span
                          className="dot"
                          style={{ background: meta.dot }}
                        />
                        {meta.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Oʻlcham</span>
                <div className="option-row" id="order-size-row">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.size}
                      type="button"
                      className={`pill-option${
                        size === opt.size ? ' is-active' : ''
                      }`}
                      onClick={() => setSize(opt.size)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Yogʻoch</span>
                  <span className="spec-val">10 yil tabiiy quritilgan</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Pardoz</span>
                  <span className="spec-val">Zigʻir moyi va asalari mumi</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Aloqa</span>
                  <span className="spec-val">{STORE_INFO.phoneDisplay}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full magnetic-btn"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                <span className="btn-label" id="add-to-bag-label">
                  Savatga qoʻshish — {formatSum(currentPrice)}
                </span>
              </button>

              <a
                href={STORE_INFO.phoneHref}
                className="btn btn-ghost btn-full order-direct-call"
                id="order-call-btn"
              >
                Telefon orqali buyurtma: {STORE_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">{STORE_INFO.brandName}</span>
          <div className="footer-links">
            <a href={STORE_INFO.phoneHref} className="footer-link">
              {STORE_INFO.phoneDisplay}
            </a>
            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              Instagram ({STORE_INFO.instagramHandle})
            </a>
            {installPrompt && (
              <button
                type="button"
                className="footer-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                onClick={handleInstallPwa}
              >
                Ilovani oʻrnatish (PWA)
              </button>
            )}
          </div>
          <span className="footer-copy">© 2026 {STORE_INFO.brandName}</span>
        </div>
      </footer>

      {/* Floating Quick-Call Button */}
      <a
        href={STORE_INFO.phoneHref}
        className="fab-call-btn"
        id="fab-call-btn"
        aria-label={`Qoʻngʻiroq qilish: ${STORE_INFO.phoneDisplay}`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 256 256"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M222.37 158.46l-47.11-21.11-.13-.06a16 16 0 0 0-15.17 1.4 8.12 8.12 0 0 0-.75.56L134.87 160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16 16 0 0 0 1.32-15.06l0-.12L97.54 33.64a16 16 0 0 0-16.62-9.52A56.26 56.26 0 0 0 32 80c0 79.4 64.6 144 144 144a56.26 56.26 0 0 0 55.88-48.92 16 16 0 0 0-9.51-16.62Z"
            stroke="currentColor"
            strokeWidth="20"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="fab-call-label">Qoʻngʻiroq qilish</span>
      </a>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Buyurtma savati
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Savatni yopish"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          <div className="drawer-empty" id="drawer-empty" hidden={bag.length > 0}>
            <p>Savatingiz hozircha boʻsh.</p>
            <a
              href="#order"
              className="btn btn-primary btn-sm"
              id="drawer-empty-cta"
              onClick={() => setDrawerOpen(false)}
            >
              Buyum tanlash
            </a>
          </div>

          <div className="drawer-items" id="drawer-items" hidden={bag.length === 0}>
            {bag.map((item, idx) => (
              <div
                key={`${item.piece}-${item.wood}-${item.size}`}
                className="bag-item"
              >
                <img
                  src={PIECE_META[item.piece].previewSrc}
                  alt={PIECE_META[item.piece].name}
                  className="bag-item-thumb"
                  data-finish={item.wood}
                />
                <div className="bag-item-info">
                  <div className="bag-item-name">
                    {PIECE_META[item.piece].name}
                  </div>
                  <div className="bag-item-meta">
                    {WOOD_META[item.wood].name} · {item.size} ({formatSum(item.price)})
                  </div>
                  <div className="bag-qty-row">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Miqdorni kamaytirish"
                      onClick={() => updateBagQty(idx, -1)}
                    >
                      -
                    </button>
                    <span className="bag-qty">{item.qty}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Miqdorni oshirish"
                      onClick={() => updateBagQty(idx, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="drawer-footer" id="drawer-footer" hidden={bag.length === 0}>
          <div className="drawer-total-row">
            <span>Jami</span>
            <span className="drawer-total" id="drawer-total">
              {formatSum(totalPrice)}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            disabled={checkedOut}
            onClick={handleCheckout}
          >
            {checkedOut ? 'Buyurtma qabul qilindi!' : 'Buyurtmani tasdiqlash'}
          </button>
          <a href={STORE_INFO.phoneHref} className="drawer-call-link">
            Qoʻngʻiroq qilish: {STORE_INFO.phoneDisplay}
          </a>
        </div>
      </aside>
    </>
  );
}
