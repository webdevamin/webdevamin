'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link } from '../../src/i18n/navigation';
import { useLocale } from 'next-intl';

const bannerDismissedKey = 'webdevamin-webleadr-banner-dismissed';

/*
 * Rendert een lichte, responsive navigatie zonder Flowbite Navbar/Dropdown,
 * zodat de header minder client-side JavaScript nodig heeft.
 */
const Header = ({ pages, alternateLangs, locales, heroBannerData }) => {
    const locale = useLocale();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [openDropdownIndex, setOpenDropdownIndex] = useState(null);
    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const nonHiddenPages = pages.filter(p => !p.hideFromHeader);
    const { content } = heroBannerData || {};

    useEffect(() => {
        try {
            setIsAlertVisible(window.localStorage.getItem(bannerDismissedKey) !== 'true');
        } catch {
            setIsAlertVisible(true);
        }
    }, []);

    // The root layout keeps its first lang value when a visitor switches language without a full page load.
    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    const hideAlert = () => {
        setIsAlertVisible(false);
        try {
            window.localStorage.setItem(bannerDismissedKey, 'true');
        } catch {}
    };

    /*
     * Sluit het mobiele menu en alle dropdowns nadat een bezoeker navigeert.
     */
    const closeNavigation = () => {
        setIsMenuOpen(false);
        setOpenDropdownIndex(null);
    };

    /*
     * Toont de taalswitcher. Op desktop staat die rechts, op mobiel onderaan
     * in het menu zodat de hoofdlinks gecentreerd kunnen blijven.
     */
    // Opens the quote window (components/QuoteModal.jsx) on the current page.
    const quoteLink = (
        <a href="?offerte" onClick={closeNavigation}
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded border-2 border-dark bg-theme px-3 text-sm font-semibold uppercase tracking-wider text-dark shadow-bold_r_xs transition-shadow hover:shadow-zero focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme_darker sm:px-4">
            {locale === 'nl' ? 'Gratis offerte' : 'Free quote'}
        </a>
    );

    const LanguageSwitcher = ({ mobile = false }) => {
        if (!alternateLangs || alternateLangs.length === 0) return null;

        return (
            <div className={mobile
                ? 'mt-2 flex items-center gap-2 pt-3 lg:hidden px-3'
                : 'hidden items-center justify-end gap-2 lg:flex'}
            >
                {alternateLangs.map((alternateLang) => {
                    const { href, locale: alternateLocale } = alternateLang;
                    const localeLink = locales.find((loc) => loc.lang === alternateLocale);

                    if (!localeLink) return null;

                    const { flag, alt } = localeLink;

                    return (
                        <Link
                            key={alternateLocale}
                            href={href}
                            locale={alternateLocale}
                            onClick={closeNavigation}
                            className="relative flex h-10 w-10 items-center justify-center rounded transition-colors hover:bg-white"
                        >
                            <Image
                                src={flag}
                                fill={true}
                                alt={alt}
                                style={{ objectFit: 'contain' }}
                                sizes="40px"
                            />
                        </Link>
                    );
                })}
            </div>
        );
    };

    return (
        <header className="fixed top-0 z-50 w-full bg-light">
            {isAlertVisible && content && (
                <div className="m-1.5 text-center md:m-3">
                    <div className="flex items-center justify-center gap-3 rounded-lg bg-red-400 px-4 py-3 text-black">
                        <span
                            className="block font-medium"
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                        <button
                            type="button"
                            onClick={hideAlert}
                            aria-label={locale === 'nl' ? 'Melding sluiten' : 'Close alert'}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-black border-opacity-20 transition-colors hover:bg-black hover:bg-opacity-10"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}

            <nav className="relative mx-auto grid max-w-8xl grid-cols-[auto_auto] items-center justify-between px-4 py-4 lg:grid-cols-[auto_1fr_auto] lg:px-8 xl:px-16">
                <div className="flex justify-start">
                    <Link href="/" onClick={closeNavigation} aria-label="Webdevamin home" className="flex items-end gap-2">
                        <Image
                            src="/images/logo.png"
                            width={38}
                            height={23}
                            priority={true}
                            alt="Webdevamin Logo"
                        />
                        <span aria-hidden="true" className="hidden text-xl font-bold leading-none tracking-tight lg:inline">
                            ebdevamin
                        </span>
                    </Link>
                </div>

                <div className="flex items-center gap-3 lg:hidden">
                    {quoteLink}
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-expanded={isMenuOpen}
                        aria-label={locale === 'nl' ? 'Menu openen' : 'Open menu'}
                        className="inline-flex h-11 w-11 items-center justify-center rounded border border-dark border-opacity-20 text-dark transition-colors"
                    >
                        {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>

                <div
                    className={`${isMenuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-t border-dark border-opacity-10 bg-light px-4 pb-5 pt-3 shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:justify-center lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:gap-10`}
                >
                    {nonHiddenPages.map((page, index) => {
                        const { href, title, subs } = page;
                        const isSubsPresent = subs && subs.length > 0;
                        const isOpen = openDropdownIndex === index;

                        if (isSubsPresent) {
                            return (
                                <div
                                    key={title}
                                    className="group relative"
                                    onMouseEnter={() => setOpenDropdownIndex(index)}
                                    onMouseLeave={() => setOpenDropdownIndex(null)}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenDropdownIndex(isOpen ? null : index)}
                                        className="flex w-full items-center justify-between gap-2 rounded px-3 py-3 text-left font-semibold text-dark transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme_darker [@media(hover:hover)]:hover:text-theme lg:w-auto lg:px-0 lg:py-2"
                                        aria-expanded={isOpen}
                                    >
                                        <span>{title}</span>
                                        <ChevronDown className={`h-4 w-4 transition-transform lg:group-hover:rotate-180 lg:group-focus-within:rotate-180 ${isOpen ? 'rotate-180 lg:rotate-0' : ''}`} />
                                    </button>
                                    {/* Op gsm een ingesprongen lijst met lichtere tekst onder de knop, vanaf lg een zwevende kaart. */}
                                    <div
                                        className={`${isOpen ? 'block' : 'hidden'} lg:absolute lg:left-1/2 lg:top-full lg:hidden lg:min-w-56 lg:-translate-x-1/2 lg:pt-3 lg:group-hover:block lg:group-focus-within:block`}
                                    >
                                        <div className="pb-2 pl-7 pr-3 lg:rounded-lg lg:border lg:border-dark lg:border-opacity-10 lg:bg-white lg:p-2 lg:shadow-md">
                                            {subs.map((sub) => {
                                                const { title: subTitle, href: subHref, borderTop } = sub;

                                                return (
                                                    <Link
                                                        key={subTitle}
                                                        href={subHref}
                                                        onClick={closeNavigation}
                                                        className={`block py-3 text-15 font-medium text-dark/75 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme_darker [@media(hover:hover)_and_(max-width:1023px)]:hover:text-theme_darker lg:rounded lg:px-3 lg:py-2 lg:text-sm lg:font-semibold lg:text-dark lg:hover:bg-theme/10 ${borderTop ? 'border-t border-dark border-opacity-10' : ''}`}
                                                    >
                                                        {subTitle}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={title}
                                href={href}
                                onClick={closeNavigation}
                                className="rounded px-3 py-3 font-semibold text-dark transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme_darker [@media(hover:hover)]:hover:text-theme lg:px-0 lg:py-2"
                            >
                                {title}
                            </Link>
                        );
                    })}

                    <LanguageSwitcher mobile />
                </div>

                <div className="hidden items-center justify-end gap-4 lg:flex">
                    <LanguageSwitcher />
                    {quoteLink}
                </div>
            </nav>
        </header>
    );
};

export default Header;
