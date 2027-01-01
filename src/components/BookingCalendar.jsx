import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiChevronLeft, HiChevronRight, HiCalendar } from 'react-icons/hi'

function formatDisplayTime(time24) {
  const [h, m] = time24.split(':').map(Number)
  const ampm = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 || 12
  return `${h12}:${m.toString().padStart(2, '0')}${ampm}`
}

function formatEndTime(time24, durationHours = 2) {
  const [h, m] = time24.split(':').map(Number)
  const total = h * 60 + m + Math.round(durationHours * 60)
  const endH = Math.floor(total / 60)
  const endM = total % 60
  const ampm = endH >= 12 ? 'pm' : 'am'
  const h12 = endH % 12 || 12
  return `${h12}:${endM.toString().padStart(2, '0')}${ampm}`
}

// How many days to show per page and how far out to allow booking
const PAGE_DAYS = 28       // show 4 weeks at a time
const MAX_DAYS_OUT = 365   // allow booking up to 1 year in advance

// NoDa Art House — open 7 days, 9am–9pm standard hours
// Standard session start slots (leaving room for session + wrap)
const NODA_SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']

export default function BookingCalendar({ onSelect, selectedDate, selectedTime, isStudio = false, duration = 2 }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const maxDate = new Date(today)
  maxDate.setDate(maxDate.getDate() + MAX_DAYS_OUT)

  const [viewStart, setViewStart] = useState(() => new Date(tomorrow))
  const [availability, setAvailability] = useState({}) // { 'YYYY-MM-DD': ['09:00', '11:00', ...] }
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [source, setSource] = useState('') // 'live' or 'mock'
  const [pendingDate, setPendingDate] = useState('') // date picked, time not yet chosen

  // PAGE_DAYS window
  const viewDays = Array.from({ length: PAGE_DAYS }, (_, i) => {
    const d = new Date(viewStart)
    d.setDate(d.getDate() + i)
    return d
  })

  const viewEnd = viewDays[viewDays.length - 1]

  useEffect(() => {
    fetchAvailability()
  }, [viewStart, duration])

  const generateAvailability = (days) => {
    const map = {}
    for (const day of days) {
      const dow = day.getDay()
      const dateStr = day.toISOString().split('T')[0]
      if (isStudio) {
        // NoDa Art House: open every day 9am–9pm, all standard slots available
        map[dateStr] = NODA_SLOTS.filter((t) => parseInt(t, 10) + duration <= 21)
      } else {
        // Generic outdoor/location sessions: Mon–Sat only, estimated slots
        if (dow === 0) continue
        const seed = parseInt(dateStr.replace(/-/g, ''), 10)
        const allSlots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00']
        const count = dow === 6 ? (seed % 2 === 0 ? 2 : 3) : (seed % 3 === 0 ? 0 : seed % 3 === 1 ? 2 : 3)
        if (count === 0) { map[dateStr] = []; continue }
        const picked = allSlots.filter((_, i) => (seed + i) % Math.ceil(allSlots.length / count) === 0).slice(0, count)
        map[dateStr] = (picked.length ? picked : allSlots.slice(0, count))
          .filter((t) => parseInt(t, 10) + duration <= 20)
      }
    }
    return map
  }

  const fetchAvailability = async () => {
    setLoading(true)
    setError('')
    try {
      const startStr = viewStart.toISOString().split('T')[0]
      const endStr = viewEnd.toISOString().split('T')[0]
      const res = await fetch(`/api/availability?start=${startStr}&end=${endStr}&duration=${duration}`)
      if (!res.ok) throw new Error('Failed to fetch availability')
      const data = await res.json()
      const map = {}
      for (const day of data.days || []) {
        map[day.date] = day.slots
      }
      setAvailability(map)
      setSource(data.source || 'live')
      // A new session length can make the chosen time impossible; clear it
      if (selectedDate && selectedTime && map[selectedDate] && !map[selectedDate].includes(selectedTime)) {
        onSelect({ date: '', time: '' })
      }
    } catch {
      // No live API — show NoDa hours or estimated outdoor slots
      setAvailability(generateAvailability(viewDays))
      setSource(isStudio ? 'noda' : 'mock')
      setError('')
    } finally {
      setLoading(false)
    }
  }

  const goBack = () => {
    const d = new Date(viewStart)
    d.setDate(d.getDate() - PAGE_DAYS)
    if (d < tomorrow) return
    setViewStart(d)
  }

  const goForward = () => {
    const d = new Date(viewStart)
    d.setDate(d.getDate() + PAGE_DAYS)
    if (d > maxDate) return
    setViewStart(d)
  }

  const canGoBack = viewStart > tomorrow
  const canGoForward = viewEnd < maxDate

  const handleSelectDate = (dateStr) => {
    setPendingDate(dateStr)
    onSelect({ date: '', time: '' })
  }

  const openDates = viewDays
    .filter((day) => day.getDay() !== 0)
    .map((day) => day.toISOString().split('T')[0])
    .filter((dateStr) => availability[dateStr]?.length > 0)

  const chosenDate = pendingDate || selectedDate || ''
  const activeDate = openDates.includes(chosenDate) ? chosenDate : ''

  const labelClass = 'block font-heading text-[12px] tracking-[0.06em] uppercase text-cream/60 mb-2'
  const selectClass = 'w-full bg-ink border border-cream/20 text-cream text-sm px-3 py-3 focus:border-gold focus:outline-none disabled:opacity-40'

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <HiCalendar className="text-gold w-4 h-4" />
          <span className="font-heading text-[12px] tracking-[0.06em] uppercase text-gold">
            {isStudio ? 'Studio Availability' : 'Live Availability'}
          </span>
          {source === 'live' && (
            <span className="font-heading text-[12px] tracking-[0.06em] uppercase text-green-400/60 border border-green-400/20 px-2 py-0.5">
              Live
            </span>
          )}
          {source === 'noda' && (
            <span className="font-heading text-[12px] tracking-[0.06em] uppercase text-gold/50 border border-gold/20 px-2 py-0.5">
              NoDa Hours
            </span>
          )}
          {source === 'mock' && (
            <span className="font-heading text-[12px] tracking-[0.06em] uppercase text-cream/50 border border-cream/10 px-2 py-0.5">
              Estimated
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={goBack}
            disabled={!canGoBack || loading}
            className="p-1.5 border border-cream/20 text-cream/70 hover:border-gold/50 hover:text-gold transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <HiChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={loading || !canGoForward}
            className="p-1.5 border border-cream/20 text-cream/70 hover:border-gold/50 hover:text-gold transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <HiChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Date range label */}
      <p className="font-heading text-[12px] tracking-[0.06em] uppercase text-cream/50 mb-4">
        {viewStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} —{' '}
        {viewEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </p>

      {loading && (
        <div className="text-center py-8">
          <p className="font-heading text-[12px] tracking-[0.06em] uppercase text-gold/40 animate-pulse">
            Checking Cam's calendar...
          </p>
        </div>
      )}

      {error && (
        <p className="text-cream/60 text-xs font-body mb-4 border border-cream/10 p-3">{error}</p>
      )}

      {!loading && openDates.length === 0 && (
        <p className="text-cream/60 text-sm font-body border border-cream/10 p-3">
          No open times in these dates. Use the arrows to see more.
        </p>
      )}

      {!loading && openDates.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Date</span>
            <select value={activeDate} onChange={(e) => handleSelectDate(e.target.value)} className={selectClass}>
              <option value="">Select a date</option>
              {openDates.map((dateStr) => (
                <option key={dateStr} value={dateStr}>
                  {new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric'
                  })}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Time</span>
            <select
              value={activeDate === selectedDate ? selectedTime || '' : ''}
              onChange={(e) => onSelect(e.target.value ? { date: activeDate, time: e.target.value } : { date: '', time: '' })}
              disabled={!activeDate}
              className={selectClass}
            >
              <option value="">{activeDate ? 'Select a time' : 'Pick a date first'}</option>
              {(availability[activeDate] || []).map((time) => (
                <option key={time} value={time}>
                  {formatDisplayTime(time)} – {formatEndTime(time, duration)}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {!loading && (
        <p className="mt-3 text-cream/60 text-xs font-body">
          Need a Sunday? <a href="#contact" className="text-gold hover:text-gold-light underline underline-offset-4">Send me a message</a> and I&apos;ll see what I can do.
        </p>
      )}

      {/* Selected slot summary */}
      {selectedDate && selectedTime && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 border border-gold/40 bg-gold/5 flex items-center justify-between"
        >
          <div>
            <p className="font-heading text-[12px] tracking-[0.06em] uppercase text-gold/50 mb-0.5">Selected</p>
            <p className="text-cream text-sm">
              {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
                weekday: 'long', month: 'long', day: 'numeric'
              })}
              {' · '}
              {formatDisplayTime(selectedTime)} – {formatEndTime(selectedTime, duration)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSelectDate('')}
            className="text-cream/60 hover:text-gold text-xs transition-colors"
          >
            Clear
          </button>
        </motion.div>
      )}
    </div>
  )
}
