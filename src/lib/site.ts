export const SITE_URL = 'https://byseance.com'

/**
 * Where the contact form sends people. While this is null the page says the inbox is
 * being set up and hides the form, so nobody fills in something that cannot be sent.
 */
export const CONTACT_EMAIL: string | null = null

export type FilmId = 'lunira' | 'amato'

export const films: Record<FilmId, { src: string; poster: string; name: string; what: string; length: string }> = {
  lunira: {
    src: '/media/lunira.mp4',
    poster: '/media/img/poster-lunira.webp',
    name: 'Lunira',
    what: "Men's CORE, video ad",
    length: '25 s',
  },
  amato: {
    src: '/media/amato.mp4',
    poster: '/media/img/poster-amato.webp',
    name: 'Amato',
    what: 'Car import, video ad',
    length: '24 s',
  },
}

export type Service = {
  id: string
  name: string
  text: string
  get: string[]
  media:
    | { kind: 'video'; src: string; poster: string; alt: string }
    | { kind: 'image'; src: string[]; alt: string }
  films?: FilmId[]
}

export const services: Service[] = [
  {
    id: 'video-ads',
    name: 'Video ads',
    text: 'A script, a cast, a room and a punchline in under half a minute. For launches, paid social and the top of your site.',
    get: ['Script and storyboard', 'A cast that looks the same in every shot', 'Dialogue, sound and captions'],
    media: {
      kind: 'video',
      src: '/media/cut-4x5.mp4',
      poster: '/media/img/poster-cut-4x5.webp',
      alt: 'A man in a white T-shirt walks into a meeting holding a jar of Men’s CORE',
    },
    films: ['lunira', 'amato'],
  },
  {
    id: 'product-motion',
    name: 'Product motion',
    text: 'Your product is the only actor. It lands, turns and cuts in time with the type, in five to ten seconds.',
    get: ['Built from your product photos', 'On-screen type in your language', 'Vertical first, for Reels and TikTok'],
    media: {
      kind: 'video',
      src: '/media/motion.mp4',
      poster: '/media/img/poster-motion.webp',
      alt: 'A black jar of Men’s CORE between large lines of type',
    },
  },
  {
    id: 'static-ads',
    name: 'Static ads',
    text: 'One picture, one argument. Reasons not to buy, problem and solution, myth and fact. Made in sets, so you test the idea and not the button color.',
    get: ['A set of different angles', 'Sized for the feed', 'Your copy or ours'],
    media: {
      kind: 'image',
      src: ['/media/img/static-dont-buy.webp', '/media/img/static-problem.webp'],
      alt: 'Two static ads for Men’s CORE, one titled Don’t buy, one Problem and solution',
    },
  },
  {
    id: 'stills',
    name: 'Stills',
    text: 'Product and brand photography without the shoot. Any set, any light, scratches included. The lamp above and the phone below were made this way.',
    get: ['Campaign and product images', 'One look across the whole series', 'Large enough for print'],
    media: { kind: 'image', src: ['/media/img/phone.webp'], alt: 'A red rotary telephone on a red table in slatted window light' },
  },
]

export const steps = [
  { name: 'Script', text: 'You send the product and what it has to say. We write the scene, and you approve it before we generate anything.' },
  { name: 'Cast', text: 'Every character gets a sheet with front, side and face. It keeps them the same person in every shot.' },
  { name: 'Room', text: 'Then the set. This basement is a single picture. Nobody has ever stood in it.' },
  { name: 'Props', text: 'Then everything they touch. Three cars, a hammer, a pair of pliers and a phone with a green screen.' },
  { name: 'Action', text: 'Only now does anything move. Shots, dialogue, sound, captions and the cut.' },
]

export const faqs = [
  {
    q: 'Do you film anything?',
    a: 'No. People, rooms and light are generated. Your product is built from your own photos, so it looks like the one you ship.',
  },
  {
    q: 'What do you need from us?',
    a: 'Product photos, your brand guidelines if you have them, and a 30 minute call. We take it from there.',
  },
  {
    q: 'What if we don’t like it?',
    a: 'You approve the script before we generate anything. If the cut then misses the brief, we fix it.',
  },
  {
    q: 'What does it cost, and how long does it take?',
    a: 'It depends on the number of shots and pictures. Tell us what you need and you get a price and a date before any work starts.',
  },
  {
    q: 'Is there a contract?',
    a: 'No minimum term. Order one ad, or a new batch every month, and stop whenever you like.',
  },
]
