'use client';

import { useId, useRef } from 'react';
import { CalendarDays, Mail, Phone, X } from 'lucide-react';
import ButtonOne from '../Buttons/ButtonOne';
import { Link } from '../../src/i18n/navigation';

const optionClass = 'flex min-h-14 items-center gap-4 rounded-lg border-2 border-dark/15 px-4 py-3 font-semibold transition-colors hover:border-dark hover:bg-theme/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme_darker';
const iconClass = 'h-5 w-5 shrink-0 text-theme_darker';

const ContactChoice = ({ content }) => {
    const dialog = useRef(null);
    const id = useId();

    const open = () => dialog.current.showModal();
    const close = () => dialog.current.close();

    // Safari has no closedby yet, so a click on the backdrop closes the window here.
    const onClick = (e) => {
        if ('closedBy' in HTMLDialogElement.prototype || e.target !== dialog.current) return;
        const r = dialog.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    };

    return (
        <>
            <ButtonOne onClick={open} text={content.button} outline noMargin classes="sm:px-14 md:text-center" />
            <dialog ref={dialog} aria-labelledby={`${id}-title`} closedby="any" onClick={onClick}
                className="m-auto w-[calc(100%-2rem)] max-w-sm overscroll-contain rounded-xl border-2 border-dark bg-light p-5 text-left text-dark shadow-bold_r_sm backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-dark/60 backdrop:backdrop-blur-sm sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 id={`${id}-title`} className="!m-0 !text-2xl font_mohave">{content.title}</h2>
                    <button type="button" onClick={close} aria-label={content.close}
                        className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-dark/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme_darker">
                        <X aria-hidden="true" className="h-5 w-5" />
                    </button>
                </div>
                <div className="flex flex-col gap-3">
                    <a href="tel:+32470930916" className={optionClass}>
                        <Phone aria-hidden="true" className={iconClass} />
                        <span>
                            {content.call}
                            <span className="block text-sm font-normal text-dark/70">{content.phone}</span>
                        </span>
                    </a>
                    <Link href="/contact#contact" className={optionClass}>
                        <Mail aria-hidden="true" className={iconClass} />
                        {content.message}
                    </Link>
                    <a href="https://cal.com/webdevamin/meeting" target="_blank" rel="noopener noreferrer nofollow" className={optionClass}>
                        <CalendarDays aria-hidden="true" className={iconClass} />
                        {content.video}
                    </a>
                </div>
            </dialog>
        </>
    );
};

export default ContactChoice;
