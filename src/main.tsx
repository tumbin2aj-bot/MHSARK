import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const swUrl = '/sw.js';
      const response = await fetch(swUrl, {
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'manual',
      });
      if (
        response.status === 200 &&
        !response.redirected &&
        response.type !== 'opaqueredirect'
      ) {
        await navigator.serviceWorker.register(swUrl, {scope: '/'});
      }
    } catch {
      // Ignore ServiceWorker registration failures in redirected or restricted previews
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
