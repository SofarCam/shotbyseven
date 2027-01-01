import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { hasResponded, CONSENT_CHANGED_EVENT } from '../utils/consent'

export default function MobileBookingBar() {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const [cookieBannerClear, setCookieBannerClear] = useState(hasResponded())

  useEffect(() => {
    const onChange = () => setCookieBannerClear(true)
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange)
  }, [])

  // On the home page, step aside while the hero buttons or the booking form are on screen
  const [away, setAway] = useState(onHome)
  useEffect(() => {
    if (!onHome) return
    let frame = 0
    const check = () => {
      frame = 0
      const form = document.getElementById('smart-booking')?.getBoundingClientRect()
      const h = window.innerHeight
      setAway(window.scrollY < h * 0.6 || Boolean(form && form.top < h * 0.8 && form.bottom > h * 0.2))
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check) }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [onHome])
  const hide = onHome && away

  // Never show on the pages this bar would point back to, or on utility/admin routes
  const hiddenOn = ['/manage', '/content', '/contract', '/portal', '/thank-you']
  if (!cookieBannerClear || hiddenOn.some((p) => pathname.startsWith(p))) return null

  const onCreators = pathname === '/creators'
  const label = onCreators ? 'Request Your Spot' : 'Book a Session'
  const className = 'flex-1 text-center font-heading text-xs tracking-[0.2em] uppercase px-4 py-4 bg-gold text-ink'

  return (
    <div
      className={'flex md:hidden fixed bottom-0 inset-x-0 z-40 bg-warm-black/95 backdrop-blur border-t border-gold/20 transition-[transform,visibility] duration-250 ease-out ' + (hide ? 'translate-y-full invisible' : '')}
    >
      {onCreators ? (
        <a href="#request" className={className}>{label}</a>
      ) : onHome ? (
        <a href="#smart-booking" className={className}>{label}</a>
      ) : (
        <Link to="/#smart-booking" className={className}>{label}</Link>
      )}
    </div>
  )
}
