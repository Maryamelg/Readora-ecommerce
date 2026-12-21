export const normalize = (s) =>
  String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

/* ------------------------------ shop rules ------------------------------ */
export const CURRENCY = 'DH'
export const SHIPPING_FEE = 30 // flat delivery fee for physical books
export const FREE_SHIPPING_FROM = 300 // free delivery when physical books total this or more
export const LOW_STOCK = 3 // show "Only N left" at or below this stock

export const formatPrice = (n) => `${n.toLocaleString('en-US')} ${CURRENCY}`

// lines = [{ book, qty }]. Delivery only applies to physical books.
export function computeTotals(lines) {
  const subtotal = lines.reduce((sum, l) => sum + l.book.price * l.qty, 0)
  const physical = lines
    .filter((l) => l.book.type === 'physical')
    .reduce((sum, l) => sum + l.book.price * l.qty, 0)
  const hasPhysical = lines.some((l) => l.book.type === 'physical')
  const shipping = hasPhysical && physical < FREE_SHIPPING_FROM ? SHIPPING_FEE : 0
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    hasPhysical,
    hasDigital: lines.some((l) => l.book.type === 'digital'),
    toFreeShipping: hasPhysical ? Math.max(0, FREE_SHIPPING_FROM - physical) : 0,
  }
}
