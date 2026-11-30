import Image from 'next/image'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Link } from '../../../../src/i18n/navigation'
import { getSocialImageMetadata } from '../../../../utils/social-images';
import CookieConsent from '../../../../components/CookieConsent'

const CAL_URL = 'https://cal.com/webdevamin/meeting'

async function getData(locale) {
  const pageData = (await import(`../../../../messages/${locale}/pages/meeting.json`)).default

  return { pageData }
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const { pageData } = await getData(locale)
  const { seo, alternates } = pageData
  const { title, description, canonical, ogTitle, ogDescription, keywords } = seo
  const socialImage = await getSocialImageMetadata(canonical);

  return {
    title: `${title}`,
    description: description,
    keywords: keywords,
    canonical: canonical,
    alternates: {
      canonical: canonical,
      languages: alternates.reduce((acc, alt) => {
        acc[alt.hreflang] = alt.href
        return acc
      }, {}),
    },
    openGraph: {
      title: `${ogTitle || title}`,
      description: ogDescription || description,
      url: canonical,
      siteName: 'Webdevamin',
      images: [socialImage],
      locale: locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${ogTitle || title}`,
      description: ogDescription || description,
      creator: '@Webdevamin',
      images: [socialImage.url],
    },
    other: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-UA-Compatible': 'IE=edge',
    },
  }
}

// Like the quote page: only the logo and one button to the Cal.com calendar, for sharing on social media.
const MeetingPage = async ({ params }) => {
  const { locale } = await params;
  const { pageData } = await getData(locale)

  return (
    <>
      <div className="min-h-[100dvh] bg-white">
        <header className="border-b border-dark/10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
            <Link href="/" aria-label={pageData.homeLabel} className="flex items-end gap-2">
              <Image src="/images/logo.png" width={38} height={23} priority alt="Webdevamin Logo" />
              <span aria-hidden="true" className="text-xl font-bold leading-none tracking-tight">ebdevamin</span>
            </Link>
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 !text-sm font-semibold text-dark/70 hover:text-dark sm:!text-base">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />{pageData.homeLink}
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 md:py-14">
          <h1 className="!m-0 !text-3xl font-bold !normal-case tracking-tight font_quicksand sm:!text-4xl">{pageData.heading}</h1>
          <p className="!mb-0 mt-4 max-w-3xl !opacity-90">{pageData.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {pageData.points.map((point) => (
              <li key={point} className="flex items-center gap-2 font-semibold">
                <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-theme_dark" strokeWidth={3} />{point}
              </li>
            ))}
          </ul>
          <div className="mt-8 md:mt-10">
            <a href={CAL_URL} target="_blank" rel="noopener noreferrer nofollow"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded border-2 border-dark bg-theme_dark px-8 py-3 font-bold uppercase tracking-wider text-white shadow-bold_r_sm transition-colors hover:bg-theme_darker focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme_darker sm:w-auto">
              {pageData.button}<ArrowRight aria-hidden="true" className="h-5 w-5" />
            </a>
            <p className="!mb-0 mt-3 !text-sm text-dark/60">{pageData.buttonNote}</p>
          </div>
          <div className="mt-10 space-y-2 !text-sm text-dark/70">
            <p className="!mb-0 !text-sm">
              {pageData.contactText}{' '}
              <Link href="/contact" className="font-semibold underline hover:text-theme_dark">{pageData.contactLink}</Link>
            </p>
            <p className="!mb-0 !text-sm">
              {pageData.privacy}{' '}
              <Link href="/policy" className="underline hover:text-theme_dark">{pageData.privacyLink}</Link>.
            </p>
          </div>
        </main>
      </div>
      <CookieConsent />
    </>
  )
}

export default MeetingPage
