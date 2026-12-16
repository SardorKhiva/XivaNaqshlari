/**
 * @ai-context Xiva naqshlari — Ilova kirish nuqtasi va PWA Service Worker ro'yxatdan o'tkazish
 * @ai-guide
 * - Agar offline/PWA keshlashni o'zgartirmoqchi bo'lsangiz, `public/sw.js` faylini tahrirlang.
 * - Global uslublar `src/styles/main.css` faylidan yuklanadi.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css';
import App from './App';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration failed silently in unsupported environments
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
