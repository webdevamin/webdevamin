'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ButtonOne from './Buttons/ButtonOne';
import Alert from './Alert';
import Turnstile from './Turnstile';
import { useLocale } from 'next-intl';
import { Link } from '../src/i18n/navigation';
import posthog from 'posthog-js';

const getInitForm = (message = '') => {
    return {
        name: '',
        email: '',
        message,
        website: '',
        callback: false,
        phone: '',
    };
};

const ContactForm = ({ content, formText, initialMessage = '', businessEnquiry = false }) => {
    const [form, setForm] = useState(() => getInitForm(initialMessage));
    const [afterSubmit, setAfterSubmit] = useState(null);
    const [sending, setSending] = useState(false);
    const inFlight = useRef(false);
    const feedbackBox = useRef(null);
    const turnstile = useRef(null);
    const id = useId();
    const locale = useLocale();

    // Keeps the result in view, also when the button sits at the bottom edge of the screen or popup.
    useEffect(() => {
        if (afterSubmit) feedbackBox.current?.scrollIntoView({ block: 'nearest' });
    }, [afterSubmit]);

    const initAfterSubmit = (status, ok = false) => {
        // 403: the bot check failed. Sending again usually works, so it is not shown as a mistake in the details.
        const title = ok ? 'success' : status >= 400 && status < 500 && status !== 403 ? 'clienterror' : 'servererror';
        setAfterSubmit(content.find(block => block.title === title));
    };

    const handleChange = (e) => {
        const { target } = e;
        const { name, value, type, checked } = target;
        setForm(previous => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    }

    /*
     * Stuurt het formulier naar de mail-API en zet het daarna terug naar de
     * beginstaat na een geslaagde verzending.
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (inFlight.current) return;
        inFlight.current = true;
        setSending(true);
        setAfterSubmit(null);
        const turnstileToken = await turnstile.current?.token();

        const options = {
            method: `POST`,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(businessEnquiry ? { ...form, phone: form.callback ? form.phone : '', turnstileToken } : { name: form.name, email: form.email, message: form.message, website: form.website, turnstileToken })
        }

        try {
            const res = await fetch(`/api/send`, options);
            initAfterSubmit(res.status, res.ok);
            if (res.ok) {
                if (posthog.__loaded) posthog.capture('contact_form_sent', { callback: Boolean(businessEnquiry && form.callback), source: businessEnquiry ? 'hero' : 'contact' });
                setForm(getInitForm());
            }
        } catch {
            initAfterSubmit(500);
        } finally {
            inFlight.current = false;
            setSending(false);
        }
    }

    const messageField = (
        <label htmlFor={`${id}-message`}>
            <span className={businessEnquiry ? 'mb-2 block font-semibold' : 'sr-only'}>{formText.message}</span>
            {businessEnquiry && <span id={`${id}-hint`} className="mb-3 block text-sm">{formText.hint}</span>}
            <textarea name="message" id={`${id}-message`}
                rows={businessEnquiry ? 5 : 8} value={form.message}
                maxLength={businessEnquiry ? 4000 : undefined}
                aria-describedby={businessEnquiry ? `${id}-hint` : undefined}
                placeholder={formText.placeholder || formText.message}
                onChange={handleChange} required
                onInput={e => e.currentTarget.setCustomValidity(e.currentTarget.value.trim() ? '' : formText.message)}
                className="w-full rounded border-dark border-opacity-25 sm:py-3 bg-slate-50 focus:border-theme_darker focus:ring-theme_darker" />
        </label>
    );

    return (
        <div className="ph-no-capture ph-mask">
            <form onSubmit={handleSubmit} className={businessEnquiry ? '' : 'mt-7 md:mt-10'} aria-busy={sending}>
                <fieldset disabled={sending} className="min-w-0">
                    <div className='flex flex-col gap-3 sm:gap-4'>
                        {businessEnquiry && messageField}
                        <label>
                            <span className={businessEnquiry ? "mb-2 block font-semibold" : "sr-only"}>{formText.name}</span>
                            <input type="text" maxLength="30" required
                                name='name' autoComplete='name' placeholder={formText.name}
                                value={form.name} onChange={handleChange}
                                className={`w-full rounded border-dark border-opacity-25 sm:py-3 bg-slate-50`} />
                        </label>
                        <label>
                            <span className={businessEnquiry ? "mb-2 block font-semibold" : "sr-only"}>{formText.email}</span>
                            <input type="email" maxLength="90" required
                                name='email' autoComplete='email' placeholder={formText.email}
                                value={form.email} onChange={handleChange}
                                className={`w-full rounded border-dark border-opacity-25 sm:py-3 bg-slate-50`} />
                        </label>
                        {!businessEnquiry && messageField}
                        {businessEnquiry && <>
                            <label className="flex items-center gap-3 rounded-lg border border-dark/15 p-3">
                                <input type="checkbox" name="callback" checked={form.callback} onChange={handleChange}
                                    className="h-5 w-5 rounded text-theme_darker focus:ring-theme_darker" />
                                <span>{formText.callback}</span>
                            </label>
                            {form.callback && <label>
                                <span className="mb-2 block font-semibold">{formText.phone}</span>
                                <input type="tel" name="phone" required autoComplete="tel" maxLength={40}
                                    pattern={String.raw`(?=.*[0-9])[+0-9\(\). \/\-]{5,40}`}
                                    value={form.phone} onChange={handleChange}
                                    className="w-full rounded border-dark border-opacity-25 sm:py-3 bg-slate-50" />
                            </label>}
                        </>}
                        {/* Honeypot field - hidden from humans, bots will fill it */}
                        <input
                            type="text"
                            name="website"
                            value={form.website}
                            onChange={handleChange}
                            autoComplete="off"
                            tabIndex={-1}
                            aria-hidden="true"
                            aria-label="Website"
                            style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
                        />
                    </div>
                    <Turnstile ref={turnstile} className="mt-6" />
                    {/* Right above the button, where the visitor is looking after sending. */}
                    <div ref={feedbackBox} role="status" aria-live="polite" className="scroll-mb-5">
                        {afterSubmit && (
                            <Alert text={afterSubmit.text} classes="mt-6" bgColor={afterSubmit.backgroundColor} />
                        )}
                    </div>
                    <ButtonOne input={{ value: sending ? (formText.sending || formText.send) : formText.send }} classes={businessEnquiry ? 'w-full mt-6 disabled:opacity-60 disabled:cursor-wait' : 'w-full sm:w-1/3 md:w-1/4 mt-10 sm:mt-12 sm:flex sm:justify-center'} />
                    <p className="!mb-0 mt-4 text-sm">
                        {locale === 'nl' ? 'Ik gebruik je gegevens alleen om je bericht te beantwoorden.' : 'I only use your details to answer your message.'}{' '}
                        <Link href="/policy" target="_blank" className="text-sm font-semibold underline underline-offset-4">
                            {locale === 'nl' ? 'Privacybeleid' : 'Privacy policy'}
                        </Link>
                    </p>
                </fieldset>
            </form>
        </div>
    );
}

export default ContactForm;
