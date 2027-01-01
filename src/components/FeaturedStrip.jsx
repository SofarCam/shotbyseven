import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { useRef, useState, useEffect, useCallback } from 'react'
import { getFeaturedImages } from '../imageConfig'

const SLIDE_MS = 5000

export default function FeaturedStrip() {
  const featured = getFeaturedImages()
  const [current, setCurrent] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isPaused, setIsPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const containerRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])

  // Auto-advance slideshow
  useEffect(() => {
    if (isHovered || isPaused) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % featured.length)
    }, SLIDE_MS)
    return () => clearInterval(timer)
  }, [featured.length, isHovered, isPaused, current])

  const goTo = useCallback((i) => setCurrent(i), [])

  return (
    <section
      ref={containerRef}
      className="relative h-[85vh] overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background slides with crossfade */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <motion.div style={{ y: bgY }} className="absolute inset-0 -top-[10%] -bottom-[10%]">
            <img
              src={featured[current]?.src}
              alt={featured[current]?.label}
              className="w-full h-full object-cover"
              style={{ filter: 'saturate(0.85) contrast(1.05)' }}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/60 z-10" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/50 via-transparent to-ink/50 z-10" />

      {/* Content */}
      <div className="relative z-20 h-full flex flex-col justify-end pb-16 px-6 lg:px-12 max-w-7xl mx-auto">
        {/* Label */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="font-heading text-[12px] tracking-[0.06em] uppercase text-gold/70 block mb-3">
              Featured Work
            </span>
            <h3 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-cream leading-[0.9]">
              {featured[current]?.label}
            </h3>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots + counter */}
        <div className="flex items-center gap-4 mt-4">
          <span className="font-heading text-[12px] tracking-[0.06em] text-cream/60 tabular-nums">
            {String(current + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}
          </span>
          <div className="flex gap-1.5">
            {featured.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === current}
                className="group/dot relative h-11 flex items-center"
              >
                <span
                  className="relative block h-[3px] rounded-full overflow-hidden bg-cream/40 group-hover/dot:bg-cream/70 transition-colors"
                  style={{ width: i === current ? 32 : 9 }}
                >
                  {i === current && (
                    <motion.span
                      initial={{ scaleX: isPaused ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: isPaused || isHovered ? 0 : SLIDE_MS / 1000, ease: 'linear' }}
                      key={`progress-${current}-${isPaused}`}
                      className="absolute inset-0 bg-gold rounded-full origin-left"
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="ml-auto md:ml-2 font-heading text-[13px] text-cream/80 hover:text-gold h-11 px-3 press"
          >
            {isPaused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>

      {/* Side navigation arrows */}
      <div className="absolute inset-y-0 left-0 z-20 items-center pl-4 hidden md:flex md:opacity-60 hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          onClick={() => setCurrent((prev) => (prev - 1 + featured.length) % featured.length)}
          aria-label="Previous slide"
          className="w-12 h-12 border border-cream/10 bg-ink/40 backdrop-blur flex items-center justify-center text-cream/70 hover:text-gold hover:border-gold/30 transition-colors"
        >
          ‹
        </button>
      </div>
      <div className="absolute inset-y-0 right-0 z-20 items-center pr-4 hidden md:flex md:opacity-60 hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          onClick={() => setCurrent((prev) => (prev + 1) % featured.length)}
          aria-label="Next slide"
          className="w-12 h-12 border border-cream/10 bg-ink/40 backdrop-blur flex items-center justify-center text-cream/70 hover:text-gold hover:border-gold/30 transition-colors"
        >
          ›
        </button>
      </div>

      {/* Film strip decoration */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold/20 to-transparent z-20" />
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold/20 to-transparent z-20" />
    </section>
  )
}
