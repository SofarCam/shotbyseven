import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

// GSAP motion for the /creators page. Everything is opt-in through data
// attributes so the markup stays readable:
//   data-hero-eyebrow / data-hero-title / data-hero-rule / data-hero-lede / data-hero-cta
//   data-head        section heading block (eyebrow + h2 + optional p)
//   data-deck        a group of package cards ([data-card] inside)
//   data-sheen       light sweep inside a featured card
//   data-rows        a list of add-on rows ([data-row] inside)
//   data-fade        anything that should simply rise in
//   data-magnetic    buttons that lean toward the pointer (desktop only)
//
// All of it runs only when the visitor hasn't asked for reduced motion; in that
// case nothing is hidden or moved and the page reads exactly as before.
export default function useCreatorsMotion(scope) {
  useGSAP(
    (ctx, contextSafe) => {
      const mm = gsap.matchMedia()
      const cleanups = []

      mm.add(
        {
          motionOk: '(prefers-reduced-motion: no-preference)',
          desktop: '(min-width: 1024px) and (pointer: fine)',
        },
        (mmCtx) => {
          const { motionOk, desktop } = mmCtx.conditions
          if (!motionOk) return
          const root = scope.current
          const q = gsap.utils.selector(root)
          const dist = desktop ? 60 : 30

          // ---------- Hero: shutter-style line reveal ----------
          const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } })
          heroTl.from(q('[data-hero-eyebrow]'), { autoAlpha: 0, x: -24, duration: 0.7 })

          const title = q('[data-hero-title]')[0]
          if (title) {
            SplitText.create(title, {
              type: 'lines',
              mask: 'lines',
              linesClass: 'split-line',
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1.1,
                  stagger: 0.14,
                  delay: 0.15,
                  ease: 'power4.out',
                })
              },
            })
          }
          heroTl
            .from(q('[data-hero-rule]'), { scaleX: 0, transformOrigin: 'left center', duration: 1, ease: 'expo.out' }, 0.75)
            .from(q('[data-hero-lede]'), { autoAlpha: 0, y: 24, duration: 0.9 }, 0.7)
            .from(q('[data-hero-cta]'), { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.08 }, 0.85)

          // Hero drifts up and dims as you scroll past it (desktop only).
          if (desktop) {
            gsap.to(q('[data-hero-inner]'), {
              yPercent: -12,
              autoAlpha: 0.35,
              ease: 'none',
              scrollTrigger: { trigger: q('[data-hero]')[0], start: 'top top', end: 'bottom top', scrub: 0.6 },
            })
          }

          // ---------- Section headings ----------
          q('[data-head]').forEach((head) => {
            const tl = gsap.timeline({
              defaults: { ease: 'power3.out' },
              scrollTrigger: { trigger: head, start: 'top 82%', once: true },
            })
            const eyebrow = head.querySelector('p')
            const h2 = head.querySelector('h2')
            const rest = head.querySelectorAll('h2 ~ *')
            if (eyebrow) tl.from(eyebrow, { autoAlpha: 0, x: -20, duration: 0.6 })
            if (h2) {
              SplitText.create(h2, {
                type: 'lines',
                mask: 'lines',
                linesClass: 'split-line',
                autoSplit: true,
                onSplit(self) {
                  return gsap.from(self.lines, {
                    yPercent: 105,
                    duration: 0.9,
                    stagger: 0.1,
                    delay: 0.1,
                    ease: 'power4.out',
                    scrollTrigger: { trigger: head, start: 'top 82%', once: true },
                  })
                },
              })
            }
            if (rest.length) tl.from(rest, { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.08 }, 0.35)
          })

          // ---------- Package cards: deal out like prints, then settle ----------
          q('[data-deck]').forEach((deck) => {
            const cards = deck.querySelectorAll('[data-card]')
            const mid = (cards.length - 1) / 2
            const tl = gsap.timeline({ scrollTrigger: { trigger: deck, start: 'top 78%', once: true } })
            tl.from(cards, {
              autoAlpha: 0,
              y: dist * 1.4,
              rotation: (i) => (desktop ? (i - mid) * 4 : 0),
              transformOrigin: '50% 100%',
              duration: 1,
              ease: 'power3.out',
              stagger: 0.12,
            })
            cards.forEach((card, i) => {
              const price = card.querySelectorAll('[data-price]')
              const items = card.querySelectorAll('li')
              const at = 0.35 + i * 0.12
              if (price.length) tl.from(price, { yPercent: 60, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.6)' }, at)
              if (items.length) {
                tl.from(items, { autoAlpha: 0, x: -10, duration: 0.45, stagger: 0.05, ease: 'power2.out' }, at + 0.15)
                tl.from(card.querySelectorAll('li > span'), { rotation: -120, scale: 0.4, duration: 0.5, stagger: 0.05, ease: 'back.out(2)' }, at + 0.15)
              }
            })
          })

          // ---------- Featured card light sweep (only while on screen) ----------
          q('[data-sheen]').forEach((sheen) => {
            const sweep = gsap.fromTo(
              sheen,
              { xPercent: -120 },
              { xPercent: 220, duration: 1.6, ease: 'power2.inOut', repeat: -1, repeatDelay: 3.5, paused: true },
            )
            ScrollTrigger.create({
              trigger: sheen.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              onToggle: (self) => (self.isActive ? sweep.play() : sweep.pause()),
            })
          })

          // ---------- Add-on rows: rules draw, then text lands ----------
          q('[data-rows]').forEach((list) => {
            const rows = list.querySelectorAll('[data-row]')
            const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 85%', once: true } })
            tl.from(list.querySelectorAll('[data-row-line]'), {
              scaleX: 0,
              transformOrigin: 'left center',
              duration: 0.8,
              stagger: 0.08,
              ease: 'expo.out',
            }).from(rows, { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, 0.15)
          })

          // ---------- Simple rise-ins ----------
          gsap.set(q('[data-fade]'), { autoAlpha: 0, y: dist / 2 })
          ScrollTrigger.batch(q('[data-fade]'), {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', overwrite: true }),
          })

          // ---------- Magnetic buttons (desktop, fine pointer) ----------
          if (desktop) {
            q('[data-magnetic]').forEach((btn) => {
              const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' })
              const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' })
              const onMove = contextSafe((e) => {
                const r = btn.getBoundingClientRect()
                xTo((e.clientX - (r.left + r.width / 2)) * 0.25)
                yTo((e.clientY - (r.top + r.height / 2)) * 0.35)
              })
              const onLeave = contextSafe(() => {
                xTo(0)
                yTo(0)
              })
              btn.addEventListener('pointermove', onMove)
              btn.addEventListener('pointerleave', onLeave)
              cleanups.push(() => {
                btn.removeEventListener('pointermove', onMove)
                btn.removeEventListener('pointerleave', onLeave)
              })
            })
          }

          return () => {
            while (cleanups.length) cleanups.pop()()
          }
        },
      )

      return () => mm.revert()
    },
    { scope },
  )
}

// Smooth open/close for FAQ answers. Returns nothing; animates the element
// passed in when `open` changes. Reduced-motion visitors get an instant toggle.
export function animateAnswer(el, open) {
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    gsap.set(el, { height: open ? 'auto' : 0, autoAlpha: open ? 1 : 0 })
    return
  }
  gsap.to(el, {
    height: open ? 'auto' : 0,
    autoAlpha: open ? 1 : 0,
    duration: open ? 0.45 : 0.3,
    ease: open ? 'power3.out' : 'power2.in',
    overwrite: true,
  })
}
