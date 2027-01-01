export default function Marquee() {
  const items = [
    'Portrait', 'Fashion', 'Editorial', 'Commercial', 'Aerial',
    'Lifestyle', 'Branding', 'Events', 'Studio', 'Outdoor',
    'Portrait', 'Fashion', 'Editorial', 'Commercial', 'Aerial',
    'Lifestyle', 'Branding', 'Events', 'Studio', 'Outdoor',
  ]

  return (
    <div className="py-6 border-y border-gold/20 overflow-hidden" aria-hidden="true">
      <div className="marquee-track">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-8 px-4">
            <span className="font-display text-3xl md:text-4xl font-bold text-cream/35 whitespace-nowrap">
              {item}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />
          </span>
        ))}
      </div>
    </div>
  )
}
