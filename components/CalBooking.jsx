'use client';

import { useEffect, useRef, useState } from 'react';
import posthog from 'posthog-js';

const CAL_ORIGIN = 'https://app.cal.com';
export const CAL_LINK = 'webdevamin/meeting';
const NAMESPACE = 'meeting';

// Cal.com's official loader: it queues calls until embed.js has loaded.
function loadCal() {
    if (window.Cal) return;
    window.Cal = function () {
        const cal = window.Cal;
        const args = arguments;
        if (!cal.loaded) {
            cal.ns = {};
            cal.q = cal.q || [];
            const script = document.createElement('script');
            script.src = `${CAL_ORIGIN}/embed/embed.js`;
            document.head.appendChild(script);
            cal.loaded = true;
        }
        if (args[0] === 'init') {
            const api = function () { api.q.push(arguments); };
            const namespace = args[1];
            api.q = [];
            if (typeof namespace === 'string') {
                cal.ns[namespace] = cal.ns[namespace] || api;
                cal.ns[namespace].q.push(args);
                cal.q.push(['initNamespace', namespace]);
            } else {
                cal.q.push(args);
            }
            return;
        }
        cal.q.push(args);
    };
}

// Shows the Cal.com booking calendar inline. Cal.com picks the language from the visitor's browser.
const CalBooking = ({ calLink = CAL_LINK, title, loadingText, fallbackText }) => {
    const container = useRef(null);
    const started = useRef(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        loadCal();
        if (!window.Cal.ns?.[NAMESPACE]) {
            window.Cal('init', NAMESPACE, { origin: CAL_ORIGIN });
            // Registered once, so revisiting the page in the same visit does not count a booking twice.
            window.Cal.ns[NAMESPACE]('on', {
                action: 'bookingSuccessfulV2',
                callback: () => {
                    if (posthog.__loaded) posthog.capture('meeting_booked');
                },
            });
        }
        const cal = window.Cal.ns[NAMESPACE];

        cal('inline', {
            elementOrSelector: container.current,
            calLink,
            config: { layout: 'month_view', theme: 'light' },
        });
        cal('ui', {
            theme: 'light',
            layout: 'month_view',
            hideEventTypeDetails: false,
            cssVarsPerTheme: { light: { 'cal-brand': '#e91122' } },
        });
        cal('on', {
            action: 'linkReady',
            callback: () => {
                // Cal.com names every iframe "Book a call", also on the Dutch page.
                container.current?.querySelector('iframe')?.setAttribute('title', title);
                setReady(true);
            },
        });
    }, [calLink, title]);

    return (
        <div className="relative min-h-[34rem]">
            {!ready && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                    <span role="status" className="block !text-base font-semibold text-dark/60">{loadingText}</span>
                    <a href={`https://cal.com/${calLink}`} target="_blank" rel="noopener noreferrer nofollow"
                        className="!text-sm text-dark/60 underline hover:text-theme_dark">
                        {fallbackText}
                    </a>
                </div>
            )}
            <div ref={container} className="w-full" />
        </div>
    );
};

export default CalBooking;
