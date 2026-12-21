import { Link, useNavigate } from 'react-router-dom'
import BookCover from '../components/BookCover'
import TypeBadge from '../components/TypeBadge'
import { TrashIcon, TruckIcon } from '../components/Icons'
import { useApp } from '../context/AppContext'
import { FREE_SHIPPING_FROM, computeTotals, formatPrice } from '../utils'

export default function Cart() {
  const { cartLines, setQuantity, removeFromCart, stockLeft, user } = useApp()
  const navigate = useNavigate()
  const totals = computeTotals(cartLines)

  const goCheckout = () => {
    if (user) navigate('/checkout')
    else navigate('/login', { state: { from: '/checkout', message: 'Log in to complete your order.' } })
  }

  if (cartLines.length === 0) {
    return (
      <section className="container page-empty">
        <p className="eyebrow">Your cart</p>
        <h1>Your cart is empty</h1>
        <p>Add a printed book or an eBook and it will show up here.</p>
        <Link to="/catalogue" className="btn btn--primary">Browse the catalogue</Link>
      </section>
    )
  }

  return (
    <div className="page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Shopping cart</p>
          <h1>Your cart</h1>
        </div>
      </section>

      <div className="container cart">
        <ul className="cart__list">
          {cartLines.map(({ book, qty }) => (
            <li key={book.id} className="cart-line">
              <Link to={`/books/${book.id}`} className="cart-line__cover" aria-label={`${book.title}, details`}>
                <BookCover book={book} />
              </Link>
              <div className="cart-line__info">
                <TypeBadge type={book.type} inline />
                <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
                <p>{book.author}</p>
                <p className="cart-line__unit">{formatPrice(book.price)}{book.type === 'physical' && ' each'}</p>
              </div>

              <div className="cart-line__qty">
                {book.type === 'physical' ? (
                  <div className="stepper" role="group" aria-label={`Quantity of ${book.title}`}>
                    <button type="button" onClick={() => setQuantity(book.id, qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity">−</button>
                    <span aria-live="polite">{qty}</span>
                    <button type="button" onClick={() => setQuantity(book.id, qty + 1)} disabled={qty >= stockLeft(book)} aria-label="Increase quantity">+</button>
                  </div>
                ) : (
                  <span className="cart-line__digital">1 eBook</span>
                )}
              </div>

              <p className="cart-line__total">{formatPrice(book.price * qty)}</p>

              <button type="button" className="icon-btn" onClick={() => removeFromCart(book.id)} aria-label={`Remove ${book.title} from cart`}>
                <TrashIcon width={18} height={18} />
              </button>
            </li>
          ))}
        </ul>

        <aside className="summary" aria-label="Order summary">
          <h2>Order summary</h2>
          <dl className="summary__rows">
            <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
            <div>
              <dt>Delivery</dt>
              <dd>{!totals.hasPhysical ? 'Not needed' : totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</dd>
            </div>
            <div className="summary__total"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
          </dl>

          {totals.hasPhysical && totals.toFreeShipping > 0 && (
            <p className="summary__hint">
              <TruckIcon width={16} height={16} />
              Add {formatPrice(totals.toFreeShipping)} more of printed books for free delivery (from {formatPrice(FREE_SHIPPING_FROM)}).
            </p>
          )}

          <button type="button" className="btn btn--primary btn--block btn--lg" onClick={goCheckout}>
            Proceed to checkout
          </button>
          <Link to="/catalogue" className="summary__link">Continue shopping</Link>
        </aside>
      </div>
    </div>
  )
}
