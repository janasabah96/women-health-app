import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.DEV) {
  void Promise.all([import('./game/store'), import('./game/world'), import('./world/shared')]).then(([g, w, sh]) => {
    Object.assign(window, { __mew: { useGame: g.useGame, useWorld: w.useWorld, playerPos: sh.playerPos } });
  });
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    try {
      navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    } catch {
      /* sandboxed frames (e.g. an artifact viewer) refuse service workers */
    }
  });
}
