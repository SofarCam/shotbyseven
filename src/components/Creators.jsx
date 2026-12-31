import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useCreatorsMotion, { animateAnswer } from '../hooks/useCreatorsMotion'
import { HiArrowRight, HiCamera, HiFilm, HiSparkles, HiRefresh } from 'react-icons/hi'
import useSEO from '../hooks/useSEO'
import Navbar from './Navbar'
import Footer from './Footer'
import CustomCursor from './CustomCursor'
import FilmGrain from './FilmGrain'
import Breadcrumbs from './Breadcrumbs'
import { sendContactEmail } from '../utils/emailService'
import { trackLead } from '../utils/analytics'

const BREADCRUMBS = [{ name: 'Home', path: '/' }, { name: 'Creators', path: '/creators' }]

// Stripe Payment Links, set in Vercel. When a link isn't configured yet the
// button scrolls to the request form instead, so the page never dead-ends.
const CHECKOUT = {
  mini: import.meta.env.VITE_STRIPE_CREATOR_MINI_URL,
  seven77: import.meta.env.VITE_STRIPE_777_URL,
  membership: import.meta.env.VITE_STRIPE_MEMBERSHIP_URL,
  motion: import.meta.env.VITE_STRIPE_MOTION_URL,
  reels: import.meta.env.VITE_STRIPE_REELS_URL,
  starter: import.meta.env.VITE_STRIPE_STARTER_URL,
  starterPortfolio: import.meta.env.VITE_STRIPE_STARTER_PORTFOLIO_URL,
  starterBrand: import.meta.env.VITE_STRIPE_STARTER_BRAND_URL,
}

// Client promise shown under the packages and in the FAQ.
const GUARANTEE =
  "Love your photos, or I'll reshoot one look free within 30 days of your gallery delivery."

const offers = [
  {
    id: 'seven77',
    icon: HiSparkles,
    name: 'The 777',
    outcome: 'A month of brand-level content from one day',
    price: '$1,777',
    cadence: 'one session · only 7 booked a month',
    pitch: 'The signature experience: a full editorial shoot plus a month of content written in your voice.',
    includes: [
      '30-min creative call and custom moodboard',
      'Half-day editorial shoot (4 hrs), studio plus one location',
      'Up to 5 looks',
      '77 edited images',
      '7 high-end retouched selects',
      '7 edited vertical reels',
      'Behind-the-scenes clip',
      '30 days of captions in your voice and a posting calendar',
      'Sneak peeks in 72 hours, full gallery in 7 days',
      "Guaranteed spot in that month's concept shoot",
    ],
    cta: 'Book The 777',
    featured: true,
  },
  {
    id: 'membership',
    icon: HiRefresh,
    name: 'Creator Membership',
    outcome: 'Never run out of content again',
    founding: 'Founding offer: the first 5 members keep $597 a month for as long as they stay.',
    price: '$597',
    cadence: 'per month · 3-month minimum',
    pitch: 'Fresh content every month without thinking about it. For creators who post constantly.',
    includes: [
      'Two 1-hour shoots per month, studio time included',
      'Up to 2 looks per shoot',
      '50 edited photos per month',
      '5 edited vertical reels per month',
      '5 raw vertical clips for your own edits',
      'Monthly shot plan and posting calendar',
      'Monthly caption pack in your voice',
      'First access to the monthly concept shoot',
      'Priority booking',
    ],
    cta: 'Start a Membership',
  },
  {
    id: 'mini',
    icon: HiCamera,
    name: 'Creator Mini',
    outcome: 'A fresh set for your feed, fast',
    price: '$149',
    cadence: 'one session',
    pitch: 'A fast refresh for your feed. Walk in, get directed, walk out with a new set.',
    includes: ['30-minute session', '15 edited photos', '1 look', 'Online gallery within 7 days'],
    cta: 'Book a Creator Mini',
  },
]

const addOns = [
  { id: 'motion', name: 'Motion', price: '+$75', desc: '5 raw vertical clips from your session: ready to cut into reels in CapCut.' },
  { id: 'reel', name: 'Single Reel', price: '+$100', desc: '1 fully edited vertical reel filmed during your session, cut to music with captions.' },
  { id: 'reels', name: '3 Reels', price: '+$200', desc: '3 fully edited vertical reels filmed during your session, cut to music with captions.' },
]

// Creator Starter Session: portfolio day for new UGC creators and models.
const starterTiers = [
  {
    id: 'starter',
    name: 'Starter',
    outcome: 'Your first pitch-ready set',
    price: '$295',
    pitch: 'Your first real set. Enough to update your profile and send your first pitches.',
    includes: [
      '1 hour in the studio',
      '2 looks',
      'Model digitals: front, side, full body, headshot',
      '15 edited photos',
      '1 short vertical video',
      '1 product or prop',
      'Delivered in 5 days',
    ],
    cta: 'Book Starter',
  },
  {
    id: 'starterPortfolio',
    name: 'Portfolio',
    outcome: 'The portfolio brands ask for',
    price: '$495',
    pitch: 'Everything brands ask a new creator for: a clean headshot, product shots, and video of you on camera.',
    includes: [
      '2 hours in the studio',
      '3 looks',
      'Model digitals: front, side, full body, headshot',
      '30 edited photos',
      '3 short vertical videos',
      '2 products or props',
      'Comp card layout, front and back',
      'Delivered in 7 days',
    ],
    cta: 'Book Portfolio',
    featured: true,
  },
  {
    id: 'starterBrand',
    name: 'Brand-Ready',
    outcome: 'A sample for every brand you want',
    price: '$850',
    pitch: 'A full portfolio day. Leave with a sample for every kind of brand you want to work with.',
    includes: [
      '4 hours in the studio',
      '5 looks',
      'Model digitals: front, side, full body, headshot',
      '45 edited photos',
      '6 short vertical videos with captions',
      'Up to 4 products or props',
      'Comp card layout, front and back',
      'Delivered in 10 days',
    ],
    cta: 'Book Brand-Ready',
  },
]

// Monthly concept shoot: one themed set a month. Fill these in each month;
// until then the page shows the fallback text.
const CONCEPT = {
  theme: 'Announced on Instagram each month',
  date: 'Set each month',
  spots: 'Limited',
  price: 'Ask for this month\'s rate',
}

const conceptPoints = [
  { title: 'One theme a month', text: 'Every month gets its own concept: the set, styling direction and lighting are planned before you arrive.' },
  { title: 'Show up and shoot', text: 'You bring yourself and your look. The concept is built, so your time goes into getting the shots.' },
  { title: 'Limited spots', text: 'Only a few creators shoot each concept, so every set stays fresh in your feed.' },
]

const starterAddOns = [
  { name: 'Extra edited photo', price: '$20 each' },
  { name: 'Extra short video', price: '$75 each' },
  { name: 'Extra look', price: '$50' },
  { name: 'Rush delivery in 72 hours', price: '$100' },
]

const starterBring = [
  { title: 'Outfits', text: 'A plain fitted look for digitals (solid top, fitted jeans, no logos), an everyday look, and a dressed-up look. Steamed, on hangers.' },
  { title: 'Products', text: 'The products you want to work with: skincare, a drink, tech, a bag. Real products in your hands make the best UGC samples.' },
  { title: 'You', text: 'Hair and makeup done, or bring your artist. Plus two or three lines about a product you love, for your talking video.' },
]

const faqs = [
  {
    q: 'What is the Creator Starter Session?',
    a: 'A portfolio day for people starting out in UGC, content creation or modeling. You book the studio, bring your looks and a product, and leave with model digitals, headshots, product shots and short videos you can send to brands. Studio time is included.',
  },
  {
    q: 'How do I book a Starter Session?',
    a: 'Pick your package and send a request. A $100 deposit holds your date and comes off your total; the rest is due on shoot day. Under 18? A parent or guardian stays for the whole session.',
  },
  {
    q: 'Where do sessions happen?',
    a: 'Studio A at NoDa Art House (3109 Cullman Ave, Charlotte) or on location around Charlotte. Studio time on regular sessions is billed separately at $70/hr.',
  },
  {
    q: 'What does "captions in your voice" mean?',
    a: 'You share a handful of your past posts. Shot by Seven\'s Content Engine studies how you write, then drafts captions, hooks, and post ideas from your new photos that sound like you, not like a generic AI.',
  },
  {
    q: 'How does the membership work?',
    a: 'You\'re billed monthly with a 3-month minimum. Each month we book two 1-hour shoots, and your photos, reels, and captions arrive together. After three months it continues month to month until you cancel. The first 5 founding members keep $597 a month for as long as they stay.',
  },
  {
    q: "What if I don't love my photos?",
    a: GUARANTEE + ' Tell me what missed, and we plan the reshoot together.',
  },
  {
    q: 'Can I add video to a single session?',
    a: 'Yes. Add Motion for raw vertical clips you edit yourself, a Single Reel for $100, or 3 finished reels for $200.',
  },
  {
    q: 'Do you do free collabs?',
    a: 'A limited number each month, with creators whose audience is a genuine fit. Apply below; every application gets read.',
  },
]

// Motion is applied by useCreatorsMotion through these data attributes:
// `head` blocks get the eyebrow + masked line reveal, others simply rise in.
function Section({ children, className = '', head = false }) {
  const motionProps = head ? { 'data-head': '' } : { 'data-fade': '' }
  return (
    <div {...motionProps} className={className}>
      {children}
    </div>
  )
}

const ARROW = 'transition-transform duration-300 group-hover:translate-x-1'
const CARD_HOVER =
  'transition-[translate,border-color,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-[0_24px_60px_-32px_rgba(212,160,74,0.55)]'

// A soft diagonal light that sweeps across featured cards, like a reflection
// sliding over a print. Purely decorative.
function Sheen() {
  return (
    <span
      aria-hidden="true"
      data-sheen=""
      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-gold/15 to-transparent"
      style={{ transform: 'translateX(-120%)' }}
    />
  )
}

function CheckoutButton({ id, children, featured }) {
  const url = CHECKOUT[id]
  const className = `group relative inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 font-heading text-xs tracking-[0.2em] uppercase transition-colors ${
    featured ? 'bg-gold text-ink hover:bg-gold/90' : 'border border-cream/20 text-cream/80 hover:border-gold/50 hover:text-cream'
  }`
  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
        {children} <HiArrowRight className={ARROW} />
      </a>
    )
  }
  return (
    <a href="#request" className={className}>
      {children} <HiArrowRight className={ARROW} />
    </a>
  )
}

function FAQItem({ item, index }) {
  const [open, setOpen] = useState(false)
  const answerRef = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    animateAnswer(answerRef.current, open)
  }, [open])
  const id = `faq-answer-${index}`
  return (
    <div data-fade="" className="border-b border-cream/10 last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={id}
        className="w-full flex items-center justify-between py-5 gap-4 text-left group"
      >
        <span className="font-heading text-sm tracking-wide text-cream/80 group-hover:text-cream transition-colors">{item.q}</span>
        <span className="shrink-0 text-gold/60 group-hover:text-gold transition-colors text-lg">{open ? '−' : '+'}</span>
      </button>
      <div
        id={id}
        ref={answerRef}
        className="overflow-hidden"
        style={{ height: 0, opacity: 0, visibility: 'hidden' }}
      >
        <p className="pb-5 text-cream/50 text-sm leading-relaxed font-body">{item.a}</p>
      </div>
    </div>
  )
}

const REQUEST_TYPES = ['Starter Session: Starter', 'Starter Session: Portfolio', 'Starter Session: Brand-Ready', 'Creator Mini', 'The 777', 'Creator Membership', 'Monthly Concept Shoot', 'Collab application']
const AUDIENCE_SIZES = ['Under 1K', '1K–5K', '5K–20K', '20K–100K', '100K+']

function RequestForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    instagramHandle: '',
    audience: AUDIENCE_SIZES[1],
    type: REQUEST_TYPES[0],
    niche: '',
    message: '',
  })
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const update = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  const handle = form.instagramHandle.replace(/^@/, '').trim()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setError('')
    const message = [
      `Request: ${form.type}`,
      `Audience: ${form.audience}`,
      `Niche: ${form.niche || 'Not given'}`,
      '',
      form.message || 'No additional details',
    ].join('\n')

    try {
      await sendContactEmail({
        name: form.name,
        email: form.email,
        instagramHandle: handle,
        preferredContact: 'Instagram DM',
        message,
      })
      trackLead({ source: 'creators', request_type: form.type })
      fetch('/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: form.type === 'Collab application' ? 'COLLAB' : 'CREATOR_LEAD',
          name: form.name,
          email: form.email,
          instagram: handle ? `@${handle}` : '',
          audience: form.audience,
          niche: form.niche,
          request: form.type,
          message: form.message,
        }),
      }).catch(() => {})
      setSubmitted(true)
    } catch {
      setError('Something went wrong. DM @shotbyseven777 on Instagram or email shotbyseven777@gmail.com.')
    } finally {
      setSending(false)
    }
  }

  if (submitted) {
    return (
      <div className="border border-gold/30 bg-gold/5 p-10 text-center">
        <p className="font-heading text-xs tracking-[0.25em] uppercase text-gold mb-3">Got it</p>
        <p className="text-cream/60 font-body">
          Your request is in. Expect a reply by Instagram DM or email within 24 hours.
        </p>
      </div>
    )
  }

  const inputClass =
    'w-full bg-transparent border-b border-cream/15 focus:border-gold outline-none py-3 text-cream text-sm font-body placeholder:text-cream/20 transition-colors'
  const labelClass = 'block font-heading text-[10px] tracking-[0.2em] uppercase text-cream/40 mb-1'

  return (
    <form data-fade="" onSubmit={handleSubmit} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="cr-name" className={labelClass}>Name</label>
          <input id="cr-name" name="name" autoComplete="name" required value={form.name} onChange={update} className={inputClass} />
        </div>
        <div>
          <label htmlFor="cr-email" className={labelClass}>Email</label>
          <input id="cr-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={update} className={inputClass} />
        </div>
        <div>
          <label htmlFor="cr-ig" className={labelClass}>Instagram handle</label>
          <input id="cr-ig" name="instagramHandle" required placeholder="@yourhandle" value={form.instagramHandle} onChange={update} className={inputClass} />
        </div>
        <div>
          <label htmlFor="cr-audience" className={labelClass}>Audience size</label>
          <select id="cr-audience" name="audience" value={form.audience} onChange={update} className={`${inputClass} bg-ink`}>
            {AUDIENCE_SIZES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="cr-type" className={labelClass}>I&apos;m interested in</label>
          <select id="cr-type" name="type" value={form.type} onChange={update} className={`${inputClass} bg-ink`}>
            {REQUEST_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="cr-niche" className={labelClass}>Your niche</label>
          <input id="cr-niche" name="niche" placeholder="Fashion, fitness, beauty, music..." value={form.niche} onChange={update} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="cr-message" className={labelClass}>
          {form.type === 'Collab application' ? 'Pitch the collab: concept + what you’ll post' : 'Anything else? Dates, ideas, links'}
        </label>
        <textarea id="cr-message" name="message" rows={4} value={form.message} onChange={update} className={`${inputClass} resize-none`} />
      </div>
      {error && <p className="text-red-400/80 text-sm font-body">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        data-magnetic=""
        className="group inline-flex items-center gap-2 px-10 py-4 bg-gold text-ink font-heading text-xs tracking-[0.25em] uppercase hover:bg-gold/90 transition-colors disabled:opacity-50"
      >
        {sending ? 'Sending...' : 'Send Request'} <HiArrowRight className={ARROW} />
      </button>
      <p className="text-cream/25 text-xs font-body">
        By submitting, you agree to be contacted about your request. See our{' '}
        <Link to="/privacy" className="underline hover:text-gold/60">Privacy Policy</Link>.
      </p>
    </form>
  )
}

// Service + OfferCatalog schema built from the same offer data the page shows,
// so search engines and AI answers quote the current prices.
function toAmount(price) {
  const m = /\$([\d,]+)/.exec(price || '')
  return m ? m[1].replace(/,/g, '') : null
}

const CREATORS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Content Creator Photography & Video',
  serviceType: 'Content creator photography and short-form video',
  url: 'https://shotbyseven.com/creators',
  areaServed: { '@type': 'City', name: 'Charlotte, NC' },
  provider: { '@id': 'https://shotbyseven.com' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Creator packages',
    itemListElement: [...offers, ...starterTiers]
      .filter((o) => toAmount(o.price))
      .map((o) => ({
        '@type': 'Offer',
        name: o.name,
        description: o.pitch,
        price: toAmount(o.price),
        priceCurrency: 'USD',
        url: 'https://shotbyseven.com/creators',
      })),
  },
}

export default function Creators() {
  useSEO({
    title: 'Content Creator Photography & Video in Charlotte | Shot by Seven',
    description:
      'Photo and short-form video for content creators in Charlotte, NC. Creator Minis from $149, Creator Starter Sessions for new UGC creators and models from $295, The 777 editorial experience, and a monthly Creator Membership with captions written in your voice.',
    path: '/creators',
    breadcrumbs: BREADCRUMBS,
    jsonLd: CREATORS_JSONLD,
  })

  const pageRef = useRef(null)
  useCreatorsMotion(pageRef)

  return (
    <>
      <CustomCursor />
      <FilmGrain />
      <Navbar />

      <main ref={pageRef} className="bg-ink min-h-screen text-cream">
        {/* Hero */}
        <section data-hero="" className="relative pt-40 pb-24 px-6 lg:px-12 max-w-6xl mx-auto">
          <div data-hero-inner="">
          <Breadcrumbs items={BREADCRUMBS} />
          <p
            data-hero-eyebrow=""
            className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-5"
          >
            Charlotte, NC · For Content Creators
          </p>
          <h1
            data-hero-title=""
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-cream leading-[1.05] mb-6 max-w-4xl"
          >
            Content That Looks Like<br />
            <span className="italic text-gold">You Made It Big</span>
          </h1>
          <span aria-hidden="true" data-hero-rule="" className="block h-px w-32 bg-gold/60 mb-8" />
          <p
            data-hero-lede=""
            className="text-cream/50 text-lg leading-relaxed max-w-2xl mb-10 font-body"
          >
            Editorial photos, vertical video, and captions written in your voice, built for creators who post a lot and want every post to hit. Book one session or get fresh content every month.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="#offers"
              data-hero-cta=""
              data-magnetic=""
              className="group inline-flex items-center gap-2 px-8 py-4 bg-gold text-ink font-heading text-xs tracking-[0.25em] uppercase hover:bg-gold/90 transition-colors"
            >
              See Packages <HiArrowRight className={ARROW} />
            </a>
            <a
              href="#collabs"
              data-hero-cta=""
              className="inline-flex items-center gap-2 px-8 py-4 border border-cream/20 text-cream/70 font-heading text-xs tracking-[0.25em] uppercase hover:border-gold/50 hover:text-cream transition-colors"
            >
              Apply to Collab
            </a>
            <a
              href="#starter"
              data-hero-cta=""
              className="inline-flex items-center gap-2 px-8 py-4 border border-cream/20 text-cream/70 font-heading text-xs tracking-[0.25em] uppercase hover:border-gold/50 hover:text-cream transition-colors"
            >
              New Creator? Start Here
            </a>
          </div>
          </div>
        </section>

        {/* Offers */}
        <section id="offers" className="py-24 bg-warm-black scroll-mt-24">
          <div className="max-w-6xl mx-auto px-6 lg:px-12">
            <Section head className="mb-14">
              <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">Packages</p>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream">Pick Your Level</h2>
            </Section>
            <div data-deck="" className="grid lg:grid-cols-3 gap-6">
              {offers.map((o) => {
                const Icon = o.icon
                return (
                  <div
                    key={o.id}
                    data-card=""
                    className={`relative overflow-hidden flex flex-col p-8 border ${CARD_HOVER} ${o.featured ? 'border-gold/40 bg-gold/5' : 'border-cream/10'}`}
                  >
                    {o.featured && <Sheen />}
                    {o.featured && (
                      <span className="self-start font-heading text-[9px] tracking-[0.15em] uppercase text-ink bg-gold px-2 py-0.5 mb-4">
                        Signature · Limited
                      </span>
                    )}
                    <Icon className="text-gold text-2xl mb-5" />
                    <p className="font-display italic text-xl text-gold leading-snug mb-2">{o.outcome}</p>
                    <h3 className="font-heading text-xs tracking-[0.2em] uppercase text-cream/70 mb-1">{o.name}</h3>
                    <p data-price="" className="font-display text-4xl font-bold text-cream mt-3">{o.price}</p>
                    <p className="font-heading text-[10px] tracking-[0.15em] uppercase text-cream/30 mb-5">{o.cadence}</p>
                    {o.founding && (
                      <p className="border border-gold/40 bg-gold/10 text-gold text-xs font-body leading-relaxed px-3 py-2 mb-5">
                        {o.founding}
                      </p>
                    )}
                    <p className="text-cream/50 text-sm leading-relaxed font-body mb-6">{o.pitch}</p>
                    <ul className="space-y-2 text-sm font-body text-cream/60 mb-8 flex-1">
                      {o.includes.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="text-gold">✦</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <CheckoutButton id={o.id} featured={o.featured}>{o.cta}</CheckoutButton>
                  </div>
                )
              })}
            </div>

            {/* Guarantee */}
            <div data-fade="" className="mt-10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 border border-gold/30 px-6 py-5">
              <p className="font-heading text-[10px] tracking-[0.25em] uppercase text-gold shrink-0">The Seven Guarantee</p>
              <p className="text-cream/70 text-sm font-body leading-relaxed">{GUARANTEE}</p>
            </div>

            {/* Add-ons */}
            <div className="mt-14">
              <div data-fade="" className="flex items-center gap-3 mb-6">
                <HiFilm className="text-gold text-xl" />
                <h3 className="font-display text-2xl font-bold text-cream">Add Video to Any Session</h3>
              </div>
              <div data-deck="" className="grid sm:grid-cols-3 gap-5">
                {addOns.map((a) => (
                  <div key={a.id} data-card="" className={`border border-cream/10 p-6 flex flex-col ${CARD_HOVER}`}>
                    <div className="flex items-baseline justify-between mb-2">
                      <p className="font-display text-xl font-bold text-cream">{a.name}</p>
                      <p data-price="" className="font-display text-xl font-bold text-gold">{a.price}</p>
                    </div>
                    <p className="text-cream/45 text-sm font-body mb-5 flex-1">{a.desc}</p>
                    <CheckoutButton id={a.id}>Add {a.name}</CheckoutButton>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Creator Starter Session */}
        <section id="starter" className="py-24 px-6 lg:px-12 max-w-6xl mx-auto scroll-mt-24">
          <Section head className="mb-14 max-w-3xl">
            <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">New to UGC or Modeling?</p>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream mb-6">Creator Starter Session</h2>
            <p className="text-cream/50 font-body leading-relaxed">
              Book the studio, bring your looks and a product, and leave with a portfolio you can pitch brands with: model digitals, headshots, product shots and short videos. Studio time is included.
            </p>
          </Section>
          <div data-deck="" className="grid lg:grid-cols-3 gap-6">
            {starterTiers.map((t) => (
              <div
                key={t.id}
                data-card=""
                className={`relative overflow-hidden flex flex-col p-8 border ${CARD_HOVER} ${t.featured ? 'border-gold/40 bg-gold/5' : 'border-cream/10'}`}
              >
                {t.featured && <Sheen />}
                {t.featured && (
                  <span className="self-start font-heading text-[9px] tracking-[0.15em] uppercase text-ink bg-gold px-2 py-0.5 mb-4">
                    Recommended
                  </span>
                )}
                <p className="font-display italic text-xl text-gold leading-snug mb-2">{t.outcome}</p>
                <h3 className="font-heading text-xs tracking-[0.2em] uppercase text-cream/70 mb-1">{t.name}</h3>
                <p data-price="" className="font-display text-4xl font-bold text-cream mt-3 mb-5">{t.price}</p>
                <p className="text-cream/50 text-sm leading-relaxed font-body mb-6">{t.pitch}</p>
                <ul className="space-y-2 text-sm font-body text-cream/60 mb-8 flex-1">
                  {t.includes.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-gold">✦</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <CheckoutButton id={t.id} featured={t.featured}>{t.cta}</CheckoutButton>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-10 mt-14">
            <Section>
              <h3 className="font-display text-2xl font-bold text-cream mb-6">What to Bring</h3>
              <div className="space-y-5">
                {starterBring.map((b) => (
                  <div key={b.title}>
                    <p className="font-heading text-[10px] tracking-[0.2em] uppercase text-gold mb-1">{b.title}</p>
                    <p className="text-cream/50 text-sm font-body leading-relaxed">{b.text}</p>
                  </div>
                ))}
              </div>
            </Section>
            <Section>
              <h3 className="font-display text-2xl font-bold text-cream mb-6">Add-ons</h3>
              <div data-rows="" className="border-t border-cream/10">
                {starterAddOns.map((a) => (
                  <div key={a.name} className="relative">
                    <div data-row="" className="flex items-baseline justify-between py-3">
                      <p className="text-cream/70 text-sm font-body">{a.name}</p>
                      <p className="font-display text-lg font-bold text-gold">{a.price}</p>
                    </div>
                    <span aria-hidden="true" data-row-line="" className="absolute inset-x-0 bottom-0 h-px bg-cream/10" />
                  </div>
                ))}
              </div>
              <p className="text-cream/35 text-xs font-body mt-5 leading-relaxed">
                Every package includes a 15-minute planning call and an online gallery. A $100 deposit holds your date and comes off your total. Under 18? A parent or guardian stays for the whole session.
              </p>
            </Section>
          </div>
        </section>

        {/* Monthly concept shoot */}
        <section id="concept" className="py-24 bg-warm-black scroll-mt-24">
          <div className="max-w-6xl mx-auto px-6 lg:px-12">
            <Section head className="mb-14 max-w-4xl">
              <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">Monthly Concept Shoot</p>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream mb-6">One Theme. One Month. A Few Spots.</h2>
              <p className="text-cream/50 font-body leading-relaxed">
                Each month I build one themed concept shoot. Grab a spot and leave with an editorial set nobody else in your feed has. The 777 includes a guaranteed spot, and members get first access.
              </p>
            </Section>
            <div className="grid lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                {conceptPoints.map((c) => (
                  <div data-fade="" key={c.title}>
                    <p className="font-heading text-[10px] tracking-[0.2em] uppercase text-gold mb-1">{c.title}</p>
                    <p className="text-cream/50 text-sm font-body leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </div>
              <div data-fade="" className={`relative overflow-hidden border border-gold/40 bg-gold/5 p-8 ${CARD_HOVER}`}>
                <Sheen />
                <p className="font-heading text-[10px] tracking-[0.2em] uppercase text-gold mb-5">This Month</p>
                <div data-rows="" className="border-t border-cream/10 mb-8">
                  {[
                    ['Theme', CONCEPT.theme],
                    ['Date', CONCEPT.date],
                    ['Spots', CONCEPT.spots],
                    ['Price per spot', CONCEPT.price],
                  ].map(([label, value]) => (
                    <div key={label} className="relative">
                      <div data-row="" className="flex items-baseline justify-between gap-4 py-3">
                        <p className="text-cream/60 text-sm font-body">{label}</p>
                        <p className="text-cream text-sm font-body text-right">{value}</p>
                      </div>
                      <span aria-hidden="true" data-row-line="" className="absolute inset-x-0 bottom-0 h-px bg-cream/10" />
                    </div>
                  ))}
                </div>
                <a
                  href="#request"
                  data-magnetic=""
                  className="group inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-gold text-ink font-heading text-xs tracking-[0.2em] uppercase hover:bg-gold/90 transition-colors"
                >
                  Ask About This Month&apos;s Shoot <HiArrowRight className={ARROW} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Proof */}
        <section className="py-24 px-6 lg:px-12 max-w-6xl mx-auto">
          <Section head>
            <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">Recent Work</p>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream mb-6">See It Before You Book</h2>
            <p className="text-cream/50 font-body max-w-2xl mb-8">
              Real shoots, start to finish: the concept, the setup, and what came out of it.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/blog/court-couture-jersey-editorial"
                className="group inline-flex items-center gap-2 px-7 py-3 border border-cream/20 text-cream/70 font-heading text-xs tracking-[0.2em] uppercase hover:border-gold/50 hover:text-cream transition-colors"
              >
                Court Couture <HiArrowRight className={ARROW} />
              </Link>
              <Link
                to="/blog/petal-and-shadow-rose-studio-shoot"
                className="group inline-flex items-center gap-2 px-7 py-3 border border-cream/20 text-cream/70 font-heading text-xs tracking-[0.2em] uppercase hover:border-gold/50 hover:text-cream transition-colors"
              >
                Petal &amp; Shadow <HiArrowRight className={ARROW} />
              </Link>
              <Link
                to="/#gallery"
                className="group inline-flex items-center gap-2 px-7 py-3 border border-cream/20 text-cream/70 font-heading text-xs tracking-[0.2em] uppercase hover:border-gold/50 hover:text-cream transition-colors"
              >
                Full Portfolio <HiArrowRight className={ARROW} />
              </Link>
            </div>
          </Section>
        </section>

        {/* Collabs */}
        <section id="collabs" className="py-24 bg-warm-black scroll-mt-24">
          <div className="max-w-6xl mx-auto px-6 lg:px-12">
            <Section head className="max-w-3xl">
              <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">Collabs</p>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream mb-6">Let&apos;s Make Something Together</h2>
              <p className="text-cream/50 font-body leading-relaxed mb-8">
                I take on a small number of collab shoots each month with creators whose audience is a genuine fit. If we collab, here&apos;s the deal:
              </p>
              <ul className="space-y-3 text-cream/60 font-body text-sm">
                <li className="flex gap-3"><span className="text-gold">✦</span>We plan a concept together: something we&apos;re both proud to post</li>
                <li className="flex gap-3"><span className="text-gold">✦</span>You get a set of edited photos from the shoot</li>
                <li className="flex gap-3"><span className="text-gold">✦</span>We post it as an Instagram collab post, plus a story tag</li>
                <li className="flex gap-3"><span className="text-gold">✦</span>Engaged audiences matter more than follower count</li>
              </ul>
              <p className="text-cream/30 text-sm font-body mt-8">
                Apply with the form below and choose &ldquo;Collab application.&rdquo;
              </p>
            </Section>
          </div>
        </section>

        {/* Request form */}
        <section id="request" className="py-24 px-6 lg:px-12 max-w-3xl mx-auto scroll-mt-24">
          <Section head className="mb-10">
            <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">Get Started</p>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream mb-4">Request Your Spot</h2>
            <p className="text-cream/40 font-body">Booking a package or pitching a collab: start here. Replies within 24 hours.</p>
          </Section>
          <RequestForm />
        </section>

        {/* FAQ */}
        <section className="py-24 bg-warm-black">
          <div className="max-w-3xl mx-auto px-6 lg:px-12">
            <Section head className="mb-12">
              <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-gold mb-4">Questions</p>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-cream">FAQ</h2>
            </Section>
            <div className="border-t border-cream/10">
              {faqs.map((item, i) => (
                <FAQItem key={item.q} item={item} index={i} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
