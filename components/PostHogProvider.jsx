'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import useConsentStore from '../utils/store';
import posthog from 'posthog-js';
import { PostHogProvider as Provider } from 'posthog-js/react';

const key = `wda-consent`;

export default function PostHogProvider({ children }) {
  const { consent } = useConsentStore();
  const [posthogInstance, setPosthogInstance] = useState(null);

  useEffect(() => {
    const enableInDev = process.env.NEXT_PUBLIC_ENABLE_POSTHOG_DEV === 'true';
    const isProd = process.env.NODE_ENV === 'production';

    if (!isProd && !enableInDev) return;

    const currentConsent = Cookies.get(key) || consent;

    if (currentConsent === 'enable') {
      if (!posthogInstance) {
        posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
          api_host: "/ingest",
          ui_host: 'https://eu.posthog.com',
          person_profiles: 'identified_only',
          loaded: (ph) => {
            // Undo an earlier withdrawal, since this only runs after a new Accept.
            if (ph.has_opted_out_capturing()) ph.opt_in_capturing();
            setPosthogInstance(ph);
            if (typeof window !== 'undefined') {
              window.posthog = ph;
            }
          }
        });
      }
    } else {
      if (posthogInstance) {
        posthogInstance.opt_out_capturing();
        posthogInstance.reset();
        setPosthogInstance(null);
        if (typeof window !== 'undefined' && window.posthog) {
          try { delete window.posthog } catch (_) { window.posthog = undefined }
        }
      }
    }
  }, [consent, posthogInstance]);

  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (posthogInstance && pathname) {
      let url = window.origin + pathname;
      if (searchParams.toString()) {
        url = url + `?${searchParams.toString()}`;
      }
      posthogInstance.capture('$pageview', {
        '$current_url': url,
      });
    }
  }, [pathname, searchParams, posthogInstance]);

  useEffect(() => {
    if (!posthogInstance) return;
    const methods = [['tel:', 'phone'], ['https://wa.me', 'whatsapp'], ['https://cal.com', 'video'], ['mailto:', 'email']];
    const onClick = (e) => {
      const href = e.target.closest?.('a[href]')?.getAttribute('href') || '';
      const method = methods.find(([prefix]) => href.startsWith(prefix))?.[1];
      if (method) posthogInstance.capture('contact_click', { method, page: window.location.pathname });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [posthogInstance]);

  if ((process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_ENABLE_POSTHOG_DEV === 'true') && posthogInstance && consent === 'enable') {
    return <Provider client={posthogInstance}>{children}</Provider>;
  }

  return <>{children}</>;
}
