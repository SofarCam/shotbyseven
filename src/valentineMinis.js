// Valentine's Mini Sessions — edit this block to change the event.
export const VALENTINE_MINIS = {
  dates: ['2027-02-06', '2027-02-13'],
  timeWindow: '10am – 2pm',
  location: 'Studio A, NoDa Art House — 3109 Cullman Ave, Charlotte',
  price: 149,
  minutes: 20,
  photos: 14,
  maxPeople: 5,
  deliveryDays: 7,
  checkoutUrl: import.meta.env.VITE_STRIPE_VALENTINE_MINI_URL,
}

// Only dates that haven't passed yet
export function upcomingValentineDates(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return VALENTINE_MINIS.dates.filter((d) => {
    const [y, m, day] = d.split('-').map(Number)
    return new Date(y, m - 1, day) >= today
  })
}
