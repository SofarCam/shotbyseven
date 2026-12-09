import { Link } from 'react-router-dom'
import { GemMarker } from './HiddenGems'

const columns = [
  {
    title: 'Book',
    links: [
      { label: 'Book Studio', to: '/studio' },
      { label: 'Gift Cards', to: '/gift' },
      { label: 'Branding', to: '/branding' },
      { label: 'Creators', to: '/creators' },
    ],
  },
  {
    title: 'Clients',
    links: [
      { label: 'Client Gallery', href: 'https://shotbyseven777.pic-time.com/client' },
      { label: 'Client Portal', to: '/portal' },
    ],
  },
  {
    title: 'Follow',
    links: [
      { label: 'Instagram', href: 'https://instagram.com/shotbyseven777' },
      { label: 'Journal', to: '/blog' },
      { label: 'Email', href: 'mailto:shotbyseven777@gmail.com' },
    ],
  },
]

const linkClass = 'font-body text-sm text-cream/70 hover:text-gold transition-colors duration-300'
const legalClass = 'text-cream/50 hover:text-gold text-[11px] font-heading tracking-widest uppercase transition-colors'

function FooterLink({ label, to, href }) {
  if (to) return <Link to={to} className={linkClass}>{label}</Link>
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      className={linkClass}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {label}
    </a>
  )
}

export default function Footer() {
  return (
    <footer className="border-t border-cream/10 pt-16 pb-24 md:pb-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Closing call to action */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-14 border-b border-cream/10">
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight text-cream">
            Let&rsquo;s make your <span className="italic text-gold">next frame.</span>
          </h2>
          <a
            href="/#smart-booking"
            className="self-start md:self-auto shrink-0 font-heading text-xs tracking-[0.2em] uppercase px-8 py-4 bg-gold text-ink hover:bg-gold-light transition-colors duration-300"
          >
            Book a Session
          </a>
        </div>

        {/* Brand and link columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 py-12">
          <div className="col-span-2 md:col-span-1">
            <a href="/" className="font-display text-xl font-bold tracking-tight text-cream">
              SEVEN<span className="text-gold">.</span>
            </a>
            <p className="mt-3 font-body text-sm text-cream/50">Photography studio in Charlotte, NC</p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="font-heading text-[11px] tracking-[0.3em] uppercase text-gold mb-4">{column.title}</p>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}><FooterLink {...link} /></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Legal row */}
        <div className="border-t border-cream/10 pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <p className="text-cream/50 text-xs font-body">
              &copy; {new Date().getFullYear()} Shot by Seven · Charlotte, NC
            </p>
            <GemMarker gemIndex={4} />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/privacy" className={legalClass}>Privacy Policy</Link>
            <Link to="/terms" className={legalClass}>Terms of Service</Link>
            <Link to="/accessibility" className={legalClass}>Accessibility</Link>
            <button onClick={() => window.__openCookiePreferences?.()} className={legalClass}>
              Cookie Preferences
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
