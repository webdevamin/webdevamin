'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Link } from '../src/i18n/navigation';
import CalBooking from './CalBooking';

// The booking window, on every page. It opens from any link with ?meeting in it (for example the buttons on the
// homepage and the contact page, or https://webdevamin.com/nl?meeting), like the quote window opens with ?offerte.
// The page's canonical URL stays without ?meeting, so search engines see no extra pages.

const PARAM = 'meeting';

const meetingParam = () => new URL(window.location.href).searchParams.has(PARAM);

export default function MeetingModal({ texts }) {
    const dialog = useRef(null);
    const opener = useRef(null);
    const previousOverflow = useRef(null);
    const id = useId();
    // The calendar only loads the first time the window opens, not on every page visit.
    const [loaded, setLoaded] = useState(false);

    const show = useCallback(() => {
        const element = dialog.current;
        if (!element || element.open) return;
        setLoaded(true);
        opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        element.showModal();
        previousOverflow.current = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
    }, []);

    // Puts ?meeting in the address, so the back button closes the window and the link can be shared.
    const openWithUrl = useCallback(() => {
        const url = new URL(window.location.href);
        url.searchParams.set(PARAM, '');
        if (url.href !== window.location.href) window.history.pushState({ meeting: true }, '', url);
        show();
    }, [show]);

    useEffect(() => {
        if (meetingParam()) show();

        // In the capture phase, before Next.js handles the link, so the page stays where it is.
        const onClick = event => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
            if (!link || (link.target && link.target !== '_self')) return;
            const url = new URL(link.href, window.location.href);
            if (url.origin !== window.location.origin || !url.searchParams.has(PARAM)) return;
            event.preventDefault();
            openWithUrl();
        };
        const onPopState = () => {
            if (meetingParam()) show();
            else if (dialog.current?.open) dialog.current.close();
        };
        window.addEventListener('click', onClick, true);
        window.addEventListener('popstate', onPopState);
        return () => {
            window.removeEventListener('click', onClick, true);
            window.removeEventListener('popstate', onPopState);
            if (previousOverflow.current !== null) document.body.style.overflow = previousOverflow.current;
        };
    }, [show, openWithUrl]);

    const onClose = () => {
        if (previousOverflow.current !== null) {
            document.body.style.overflow = previousOverflow.current;
            previousOverflow.current = null;
        }
        opener.current?.focus();
        // Closed with the back button: the address is already right.
        if (!meetingParam()) return;
        if (window.history.state?.meeting) window.history.back();
        else {
            const url = new URL(window.location.href);
            url.searchParams.delete(PARAM);
            window.history.replaceState(null, '', url);
        }
    };

    const close = () => dialog.current?.close();

    // Going to another page: drop ?meeting first, so closing does not also step back in the history.
    const leave = () => {
        const url = new URL(window.location.href);
        url.searchParams.delete(PARAM);
        window.history.replaceState(null, '', url);
        close();
    };

    return (
        <dialog ref={dialog} aria-labelledby={`${id}-title`} aria-describedby={`${id}-intro`} onClose={onClose}
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto overscroll-contain rounded-xl border-2 border-dark bg-white p-0 text-left text-dark shadow-bold_r_sm backdrop:bg-dark/60 backdrop:backdrop-blur-sm">
            <div className="relative border-b border-dark/15 bg-theme/10 p-5 pr-16 sm:px-8 sm:py-6 sm:pr-20">
                <h2 id={`${id}-title`} className="!m-0 !text-3xl sm:!text-4xl font_mohave">{texts.heading}</h2>
                <p id={`${id}-intro`} className="!mb-0 mt-2 text-base">{texts.points.join(' · ')}</p>
                <button type="button" onClick={close} aria-label={texts.close}
                    className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-dark/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme_darker">
                    <X aria-hidden="true" className="h-5 w-5" />
                </button>
            </div>
            <div className="p-2 sm:p-4">
                {loaded && (
                    <CalBooking
                        title={texts.calendar.title}
                        loadingText={texts.calendar.loading}
                        fallbackText={texts.calendar.fallback}
                    />
                )}
            </div>
            <p className="!mb-0 border-t border-dark/15 px-5 py-4 !text-sm text-dark/70 sm:px-8">
                {texts.contactText}{' '}
                <Link href="/contact" onClick={leave} className="font-semibold underline hover:text-theme_dark">{texts.contactLink}</Link>
                {' · '}{texts.privacy}{' '}
                <Link href="/policy" onClick={leave} className="underline hover:text-theme_dark">{texts.privacyLink}</Link>.
            </p>
        </dialog>
    );
}

