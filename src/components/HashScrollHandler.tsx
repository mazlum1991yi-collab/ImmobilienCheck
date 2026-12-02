'use client';

import { useEffect } from 'react';

export function HashScrollHandler() {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const targetId = window.location.hash.slice(1);
    const align = () => {
      const el = document.getElementById(targetId);
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    };

    if (document.readyState === 'complete') {
      align();
    } else {
      window.addEventListener('load', align, { once: true });
      const t = setTimeout(align, 60);
      return () => {
        window.removeEventListener('load', align);
        clearTimeout(t);
      };
    }
  }, []);

  return null;
}
