import { Link, useLocation, useNavigate } from 'react-router-dom'
import BookCover from './BookCover'
import TypeBadge from './TypeBadge'
import PriceTag from './PriceTag'
import { HeartIcon, CartIcon } from './Icons'
import { useApp } from '../context/AppContext'
import { LOW_STOCK } from '../utils'

// Short availability message shown under the book (stock for paper books, instant access for eBooks)
export function availabilityText(book, stock) {
  if (book.type === 'digital') return { text: 'Instant access after purchase', tone: 'ok' }
  if (stock <= 0) return { text: 'Out of stock', tone: 'off' }
  if (stock <= LOW_STOCK) return { text: `Only ${stock} left in stock`, tone: 'warn' }
  return { text: 'In stock', tone: 'ok' }
}

export default function BookCard({ book }) {
  const { isFavorite, toggleFavorite, stockLeft, addToCart, inCart, ownsBook } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const fav = isFavorite(book.id)
  const status = availabilityText(book, stockLeft(book))
  const soldOut = book.type === 'physical' && stockLeft(book) <= 0
  const owned = book.type === 'digital' && ownsBook(book.id)
  const incartAlready = book.type === 'digital' && inCart(book.id)

  const onFavorite = () => {
    const result = toggleFavorite(book.id)
    if (result.needsLogin) {
      navigate('/login', { state: { from: location.pathname + location.search, message: 'Log in to save favorites.' } })
    }
  }

  return (
    <article className="book-card">
      <div className="book-card__media">
        <Link to={`/books/${book.id}`} aria-label={`${book.title}, details`} tabIndex={-1}>
          <BookCover book={book} />
        </Link>
        <TypeBadge type={book.type} />
        <button
          type="button"
          className={`fav-btn ${fav ? 'is-active' : ''}`}
          onClick={onFavorite}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${book.title} from favorites` : `Add ${book.title} to favorites`}
        >
          <HeartIcon filled={fav} width={18} height={18} />
        </button>
      </div>
      <div className="book-card__body">
        <p className="book-card__category">{book.category}</p>
        <h3 className="book-card__title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-card__author">{book.author}</p>
        <p className={`status status--${status.tone}`}>
          <span className="status__dot" aria-hidden="true" />
          {status.text}
        </p>
        <div className="book-card__buy">
          <PriceTag book={book} />
          {owned ? (
            <Link to={`/read/${book.id}`} className="btn btn--outline btn--sm">
              Read
            </Link>
          ) : incartAlready ? (
            <Link to="/cart" className="btn btn--outline btn--sm">
              In cart
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => addToCart(book.id)}
              disabled={soldOut}
              aria-label={`Add ${book.title} to cart`}
            >
              <CartIcon width={15} height={15} />
              {soldOut ? 'Sold out' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
