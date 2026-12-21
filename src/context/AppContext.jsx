import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { initialUsers } from '../data/users'
import { getBook } from '../data/books'
import { computeTotals } from '../utils'

const STORAGE_KEY = 'readora.session.v2'
const AppContext = createContext(null)

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* storage unavailable: fall back to mock data */
  }
  return null
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(() => loadSaved()?.users ?? initialUsers)
  const [currentId, setCurrentId] = useState(() => loadSaved()?.currentId ?? null)
  // cart = [{ bookId, qty }] — it belongs to the browser, so guests can shop before logging in
  const [cart, setCart] = useState(() => loadSaved()?.cart ?? [])
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ users, currentId, cart }))
    } catch {
      /* ignore */
    }
  }, [users, currentId, cart])

  const user = users.find((u) => u.id === currentId) ?? null

  const notify = useCallback((message) => setToast({ id: Date.now(), message }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  const updateUser = useCallback(
    (id, fn) => setUsers((list) => list.map((u) => (u.id === id ? fn(u) : u))),
    []
  )

  /* ------------------------------ auth ------------------------------ */
  const login = (email, password) => {
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!found || found.password !== password) {
      return { ok: false, error: 'Incorrect email or password.' }
    }
    setCurrentId(found.id)
    return { ok: true }
  }

  const register = ({ name, email, password }) => {
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const created = {
      id: `u${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      password,
      memberSince: new Date().toISOString(),
      favorites: [],
      orders: [],
      progress: {},
    }
    setUsers((list) => [...list, created])
    setCurrentId(created.id)
    return { ok: true }
  }

  const logout = () => {
    setCurrentId(null)
    notify('You have been logged out.')
  }

  /* ---------------------------- favorites ---------------------------- */
  const isFavorite = (bookId) => !!user?.favorites.includes(bookId)

  const toggleFavorite = (bookId) => {
    if (!user) return { needsLogin: true }
    const removing = user.favorites.includes(bookId)
    updateUser(user.id, (u) => ({
      ...u,
      favorites: removing ? u.favorites.filter((id) => id !== bookId) : [...u.favorites, bookId],
    }))
    notify(removing ? 'Removed from your favorites.' : 'Added to your favorites.')
    return { needsLogin: false }
  }

  /* ------------------------------ stock ------------------------------ */
  // Copies left of a physical book = stock minus what every account in this browser already ordered.
  const stockLeft = (book) => {
    if (book.type !== 'physical') return null
    const sold = users
      .flatMap((u) => u.orders)
      .flatMap((o) => o.items)
      .filter((i) => i.bookId === book.id)
      .reduce((sum, i) => sum + i.qty, 0)
    return Math.max(0, book.stock - sold)
  }

  // An eBook is owned once it appears in one of the user's orders.
  const ownsBook = (bookId) => !!user?.orders.some((o) => o.items.some((i) => i.bookId === bookId))

  /* ------------------------------- cart ------------------------------- */
  const cartLines = cart
    .map((item) => ({ book: getBook(item.bookId), qty: item.qty }))
    .filter((line) => line.book)
  const cartCount = cartLines.reduce((sum, l) => sum + l.qty, 0)
  const inCart = (bookId) => cart.some((i) => i.bookId === bookId)

  const addToCart = (bookId) => {
    const book = getBook(bookId)
    if (!book) return { ok: false }
    const line = cart.find((i) => i.bookId === bookId)

    if (book.type === 'digital') {
      if (ownsBook(bookId)) {
        notify('You already own this eBook.')
        return { ok: false }
      }
      if (line) {
        notify('This eBook is already in your cart.')
        return { ok: false }
      }
      setCart((c) => [...c, { bookId, qty: 1 }])
    } else {
      const left = stockLeft(book)
      if (left <= 0) {
        notify('This book is out of stock.')
        return { ok: false }
      }
      if (line && line.qty >= left) {
        notify(`Only ${left} in stock.`)
        return { ok: false }
      }
      setCart((c) =>
        line ? c.map((i) => (i.bookId === bookId ? { ...i, qty: i.qty + 1 } : i)) : [...c, { bookId, qty: 1 }]
      )
    }
    notify(`“${book.title}” was added to your cart.`)
    return { ok: true }
  }

  const setQuantity = (bookId, qty) => {
    const book = getBook(bookId)
    if (!book || book.type !== 'physical') return
    const left = stockLeft(book)
    const next = Math.min(qty, left)
    if (qty > left) notify(`Only ${left} in stock.`)
    if (next < 1) return
    setCart((c) => c.map((i) => (i.bookId === bookId ? { ...i, qty: next } : i)))
  }

  const removeFromCart = (bookId) => {
    setCart((c) => c.filter((i) => i.bookId !== bookId))
    notify('Removed from your cart.')
  }

  /* ------------------------------ orders ------------------------------ */
  // Simulated checkout: no real payment, the order is only stored in this browser.
  const placeOrder = ({ payment, address }) => {
    if (!user) return { ok: false, error: 'Please log in to place your order.' }
    if (cartLines.length === 0) return { ok: false, error: 'Your cart is empty.' }

    for (const line of cartLines) {
      if (line.book.type === 'physical' && stockLeft(line.book) < line.qty) {
        return { ok: false, error: `“${line.book.title}” is no longer available in this quantity.` }
      }
      if (line.book.type === 'digital' && ownsBook(line.book.id)) {
        return { ok: false, error: `You already own “${line.book.title}”. Remove it from your cart.` }
      }
    }

    const totals = computeTotals(cartLines)
    const order = {
      id: `RD-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      items: cartLines.map((l) => ({ bookId: l.book.id, qty: l.qty, unitPrice: l.book.price })),
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total,
      payment,
      address: totals.hasPhysical ? address : null,
      status: totals.hasPhysical ? 'Processing' : 'Completed',
    }
    updateUser(user.id, (u) => ({ ...u, orders: [order, ...u.orders] }))
    setCart([])
    return { ok: true, order }
  }

  /* ----------------------------- reading ----------------------------- */
  const getProgress = (bookId) => user?.progress?.[bookId] ?? 0

  const setProgress = useCallback(
    (bookId, pageIndex) => {
      if (!currentId) return
      setUsers((list) =>
        list.map((u) =>
          u.id === currentId && (u.progress?.[bookId] ?? 0) !== pageIndex
            ? { ...u, progress: { ...u.progress, [bookId]: pageIndex } }
            : u
        )
      )
    },
    [currentId]
  )

  const value = useMemo(
    () => ({
      user,
      toast,
      notify,
      dismissToast,
      login,
      register,
      logout,
      isFavorite,
      toggleFavorite,
      stockLeft,
      ownsBook,
      cartLines,
      cartCount,
      inCart,
      addToCart,
      setQuantity,
      removeFromCart,
      placeOrder,
      getProgress,
      setProgress,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [users, currentId, cart, toast, setProgress]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
