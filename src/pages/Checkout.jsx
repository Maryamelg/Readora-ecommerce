import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { CheckIcon, LockIcon } from '../components/Icons'
import { useApp } from '../context/AppContext'
import { computeTotals, formatDate, formatPrice } from '../utils'
import { getBook } from '../data/books'

const PHONE_RE = /^[0-9+\s]{9,15}$/

export default function Checkout() {
  const { user, cartLines, placeOrder } = useApp()
  const totals = computeTotals(cartLines)

  const [form, setForm] = useState({
    fullName: user.name,
    phone: '',
    city: '',
    line: '',
    card: '',
    expiry: '',
    cvv: '',
  })
  const [payment, setPayment] = useState(totals.hasPhysical ? 'cod' : 'card')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [placed, setPlaced] = useState(null)

  // After the order is placed the cart is emptied, so the confirmation is shown instead of redirecting.
  if (!placed && cartLines.length === 0) return <Navigate to="/cart" replace />

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const next = {}
    if (totals.hasPhysical) {
      if (form.fullName.trim().length < 2) next.fullName = 'Enter the name for the delivery.'
      if (!PHONE_RE.test(form.phone.trim())) next.phone = 'Enter a valid phone number.'
      if (form.city.trim().length < 2) next.city = 'Enter your city.'
      if (form.line.trim().length < 5) next.line = 'Enter your street address.'
    }
    if (payment === 'card') {
      if (form.card.replace(/\s/g, '').length !== 16 || /\D/.test(form.card.replace(/\s/g, ''))) next.card = 'Enter a 16-digit card number.'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) next.expiry = 'Use the MM/YY format.'
      if (!/^\d{3}$/.test(form.cvv.trim())) next.cvv = 'Enter the 3-digit code.'
    }
    return next
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length) return

    const result = placeOrder({
      payment,
      address: totals.hasPhysical
        ? { fullName: form.fullName.trim(), phone: form.phone.trim(), city: form.city.trim(), line: form.line.trim() }
        : null,
    })
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setPlaced(result.order)
    window.scrollTo({ top: 0 })
  }

  /* ------------------------- order confirmation ------------------------- */
  if (placed) {
    const hasEbook = placed.items.some((i) => getBook(i.bookId)?.type === 'digital')
    return (
      <section className="container confirm">
        <span className="confirm__icon" aria-hidden="true"><CheckIcon width={28} height={28} /></span>
        <p className="eyebrow">Order confirmed</p>
        <h1>Thank you, {user.name.split(' ')[0]}!</h1>
        <p className="confirm__lead">
          Your order <strong>{placed.id}</strong> was placed on {formatDate(placed.date)}.
          {placed.address ? ` We will deliver your printed books to ${placed.address.city} in 2–4 days.` : ''}
        </p>

        <ul className="confirm__items">
          {placed.items.map((item) => {
            const book = getBook(item.bookId)
            return (
              <li key={item.bookId}>
                <span>{book.title}{item.qty > 1 && ` × ${item.qty}`}</span>
                <span>{formatPrice(item.unitPrice * item.qty)}</span>
              </li>
            )
          })}
          <li><span>Delivery</span><span>{placed.shipping === 0 ? 'Free' : formatPrice(placed.shipping)}</span></li>
          <li className="confirm__total"><span>Total</span><span>{formatPrice(placed.total)}</span></li>
        </ul>

        <div className="confirm__actions">
          {hasEbook && <Link to="/library#ebooks" className="btn btn--primary">Read my eBooks</Link>}
          <Link to="/library#orders" className={`btn ${hasEbook ? 'btn--outline' : 'btn--primary'}`}>View my orders</Link>
          <Link to="/catalogue" className="btn btn--ghost">Continue shopping</Link>
        </div>
      </section>
    )
  }

  /* ---------------------------- checkout form ---------------------------- */
  const field = (id, label, extra = {}) => (
    <div className={`field ${errors[id] ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        value={form[id]}
        onChange={set(id)}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        {...extra}
      />
      {errors[id] && <p className="field__error" id={`${id}-error`}>{errors[id]}</p>}
    </div>
  )

  return (
    <div className="page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Checkout</p>
          <h1>Complete your order</h1>
        </div>
      </section>

      <form className="container cart" onSubmit={onSubmit} noValidate>
        <div className="checkout__main">
          {totals.hasPhysical && (
            <fieldset className="panel checkout__panel">
              <legend>Delivery details</legend>
              {field('fullName', 'Full name', { autoComplete: 'name' })}
              <div className="field-row">
                {field('phone', 'Phone number', { type: 'tel', autoComplete: 'tel', placeholder: '06 12 34 56 78' })}
                {field('city', 'City', { autoComplete: 'address-level2' })}
              </div>
              {field('line', 'Street address', { autoComplete: 'street-address' })}
            </fieldset>
          )}

          <fieldset className="panel checkout__panel">
            <legend>Payment</legend>
            <div className="pay-options" role="radiogroup" aria-label="Payment method">
              <label className={`pay-option ${payment === 'card' ? 'is-active' : ''}`}>
                <input type="radio" name="payment" checked={payment === 'card'} onChange={() => setPayment('card')} />
                <span><strong>Bank card</strong><small>Pay now, securely</small></span>
              </label>
              <label className={`pay-option ${payment === 'cod' ? 'is-active' : ''} ${!totals.hasPhysical ? 'is-disabled' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={payment === 'cod'}
                  onChange={() => setPayment('cod')}
                  disabled={!totals.hasPhysical}
                />
                <span>
                  <strong>Cash on delivery</strong>
                  <small>{totals.hasPhysical ? 'Pay when you receive your books' : 'Only for printed books'}</small>
                </span>
              </label>
            </div>

            {payment === 'card' && (
              <div className="card-fields">
                {field('card', 'Card number', { inputMode: 'numeric', autoComplete: 'off', placeholder: '1234 5678 9012 3456', maxLength: 19 })}
                <div className="field-row">
                  {field('expiry', 'Expiry date', { autoComplete: 'off', placeholder: 'MM/YY', maxLength: 5 })}
                  {field('cvv', 'Security code', { inputMode: 'numeric', autoComplete: 'off', placeholder: '123', maxLength: 3 })}
                </div>
                <p className="checkout__demo"><LockIcon width={14} height={14} /> Demo project: no real payment is made and card details are not saved.</p>
              </div>
            )}
          </fieldset>
        </div>

        <aside className="summary" aria-label="Order summary">
          <h2>Your order</h2>
          <ul className="summary__items">
            {cartLines.map(({ book, qty }) => (
              <li key={book.id}>
                <span>{book.title}{qty > 1 && ` × ${qty}`}</span>
                <span>{formatPrice(book.price * qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="summary__rows">
            <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
            <div>
              <dt>Delivery</dt>
              <dd>{!totals.hasPhysical ? 'Not needed' : totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</dd>
            </div>
            <div className="summary__total"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
          </dl>

          {formError && <p className="form-error" role="alert">{formError}</p>}

          <button type="submit" className="btn btn--primary btn--block btn--lg">
            Place order · {formatPrice(totals.total)}
          </button>
          <Link to="/cart" className="summary__link">Back to cart</Link>
        </aside>
      </form>
    </div>
  )
}
