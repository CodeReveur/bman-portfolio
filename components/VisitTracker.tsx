'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Tells BMan a page was viewed, for the Visitors page in the console.
 * No cookie and nothing personal: the site, the page and the site that sent
 * the visitor. Sent as a beacon, so it never slows a page down.
 */
const ENDPOINT = `${process.env.NEXT_PUBLIC_BACKEND_URL || 'https://mobile.bman.rw'}/api/public/visits`;

export function VisitTracker() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === last.current) return;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return;
    // The first page keeps the site that sent the visitor; later ones were reached from here.
    const referrer = last.current === null ? document.referrer : '';
    last.current = pathname;
    const body = JSON.stringify({ site: 'PORTFOLIO', path: pathname, referrer });
    try {
      if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: 'text/plain' }))) return;
      void fetch(ENDPOINT, {
        method: 'POST',
        body,
        keepalive: true,
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
      });
    } catch {
      // Not counted; nothing the visitor needs to know.
    }
  }, [pathname]);

  return null;
}
