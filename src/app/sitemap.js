import blogsEn from '../../messages/en/blogs.json';
import blogsNl from '../../messages/nl/blogs.json';
import prijzen from '../../messages/nl/pages/prijzen.json';
import offerte from '../../messages/nl/pages/offerte.json';
import meetingEn from '../../messages/en/pages/meeting.json';
import meetingNl from '../../messages/nl/pages/meeting.json';
import industriesPage from '../../messages/nl/pages/industries.json';
import taxi from '../../messages/nl/industries/taxi.json';
import kapper from '../../messages/nl/industries/kapper.json';
import restaurant from '../../messages/nl/industries/restaurant.json';
import isolatiebedrijf from '../../messages/nl/industries/isolatiebedrijf.json';
import aannemer from '../../messages/nl/industries/aannemer.json';

const baseUrl = 'https://webdevamin.com';

const staticPaths = [
  '',
  '/contact',
  '/projects',
  '/policy',
  '/terms',
  '/processing-agreement',
  '/blogs',
  '/nl',
  '/nl/contact',
  '/nl/projects',
  '/nl/policy',
  '/nl/terms',
  '/nl/processing-agreement',
  '/nl/blogs',
];

export default function sitemap() {
  const urls = [
    ...staticPaths.map((path) => `${baseUrl}${path}`),
    ...blogsEn.map((blog) => blog.seo.canonical),
    ...blogsNl.map((blog) => blog.seo.canonical),
    prijzen.seo.canonical,
    offerte.seo.canonical,
    meetingEn.seo.canonical,
    meetingNl.seo.canonical,
    industriesPage.seo.canonical,
    taxi.seo.canonical,
    kapper.seo.canonical,
    restaurant.seo.canonical,
    isolatiebedrijf.seo.canonical,
    aannemer.seo.canonical,
  ];

  return urls.map((url) => ({ url }));
}
