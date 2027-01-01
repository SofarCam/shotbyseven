export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

export const PICK_SESSION_EVENT = 'sbs:pick-session'

// Jump to the booking form with a service already chosen, so a visitor who
// tapped "Mini Sessions" doesn't have to pick it again from the full list.
export function pickSession(serviceId) {
  window.dispatchEvent(new CustomEvent(PICK_SESSION_EVENT, { detail: serviceId }))
  setTimeout(() => scrollToSection('smart-booking'), 50)
}
