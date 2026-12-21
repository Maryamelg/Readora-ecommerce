import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BookCard from '../components/BookCard'
import BookCover from '../components/BookCover'
import SearchBar from '../components/SearchBar'
import PriceTag from '../components/PriceTag'
import { ArrowRight, BookIcon, TabletIcon, StarIcon, TruckIcon, LockIcon } from '../components/Icons'
import { FREE_SHIPPING_FROM, formatPrice } from '../utils'
import { books, categories } from '../data/books'

const featured = books.filter((b) => b.featured).slice(0, 4)
const trending = books
  .filter((b) => b.trending)
  .sort((a, b) => b.rating - a.rating)
  .slice(0, 5)
const heroBooks = [
  books.find((b) => b.id === 'pride-and-prejudice'),
  books.find((b) => b.id === 'the-little-prince'),
  books.find((b) => b.id === 'clean-code'),
]
const onSale = books.filter((b) => b.oldPrice)
const physical = books.filter((b) => b.type === 'physical')
const digital = books.filter((b) => b.type === 'digital')

export default function Home() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const search = (value) => {
    const q = value.trim()
    navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : '/catalogue')
  }

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">Printed books &amp; eBooks, one bookstore</p>
            <h1>Discover Your Next Favorite Book.</h1>
            <p className="hero__lead">
              Order printed copies delivered to your door, or buy an eBook and start reading online in seconds.
              Readora is a calm place for students, readers and book lovers.
            </p>
            <SearchBar
              large
              value={query}
              onChange={setQuery}
              onSubmit={search}
              placeholder="Search by title, author or category"
            />
            <p className="hero__tags">
              <span>Popular:</span>
              <Link to="/catalogue?category=Classics">Classics</Link>
              <Link to="/catalogue?category=Technology">Technology</Link>
              <Link to="/catalogue?type=digital">eBooks</Link>
              <Link to="/catalogue?category=Mystery">Mystery</Link>
            </p>
          </div>

          <div className="hero__stack" aria-hidden="true">
            {heroBooks.map((book, i) => (
              <div key={book.id} className={`hero__stack-item hero__stack-item--${i + 1}`}>
                <BookCover book={book} />
              </div>
            ))}
          </div>
        </div>

        <div className="container">
          <dl className="hero__stats">
            <div>
              <dt>Books</dt>
              <dd>{books.length}</dd>
            </div>
            <div>
              <dt>Physical books</dt>
              <dd>{physical.length}</dd>
            </div>
            <div>
              <dt>eBooks</dt>
              <dd>{digital.length}</dd>
            </div>
            <div>
              <dt>Categories</dt>
              <dd>{categories.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ------------------------------ Shop perks ------------------------------ */}
      <section className="perks" aria-label="Why shop on Readora">
        <ul className="container perks__list">
          <li>
            <TruckIcon width={24} height={24} />
            <div>
              <strong>Free delivery from {formatPrice(FREE_SHIPPING_FROM)}</strong>
              <span>Printed books arrive in 2–4 days</span>
            </div>
          </li>
          <li>
            <TabletIcon width={24} height={24} />
            <div>
              <strong>eBooks, instantly</strong>
              <span>Read online right after your order</span>
            </div>
          </li>
          <li>
            <LockIcon width={24} height={24} />
            <div>
              <strong>Simple, secure checkout</strong>
              <span>Pay by card or on delivery</span>
            </div>
          </li>
        </ul>
      </section>

      {/* --------------------------- Featured books --------------------------- */}
      <section className="section">
        <div className="container">
          <header className="section__head">
            <div>
              <p className="eyebrow">Our selection</p>
              <h2>Featured books</h2>
            </div>
            <Link to="/catalogue" className="link-arrow">
              View all books <ArrowRight width={16} height={16} />
            </Link>
          </header>
          <div className="grid grid--4">
            {featured.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------- Special offers ----------------------------- */}
      {onSale.length > 0 && (
        <section className="section section--flush-top">
          <div className="container">
            <header className="section__head">
              <div>
                <p className="eyebrow">Limited time</p>
                <h2>Special offers</h2>
              </div>
            </header>
            <div className="grid grid--3">
              {onSale.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* -------------------------- Popular categories -------------------------- */}
      <section className="section section--tint">
        <div className="container">
          <header className="section__head">
            <div>
              <p className="eyebrow">Browse by interest</p>
              <h2>Popular categories</h2>
            </div>
          </header>
          <ul className="category-grid">
            {categories.map((cat) => {
              const count = books.filter((b) => b.category === cat.name).length
              return (
                <li key={cat.name}>
                  <Link to={`/catalogue?category=${encodeURIComponent(cat.name)}`} className="category-tile">
                    <span className="category-tile__count">{count}</span>
                    <span className="category-tile__name">{cat.name}</span>
                    <span className="category-tile__blurb">{cat.blurb}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ----------------------------- Trending ----------------------------- */}
      <section className="section">
        <div className="container">
          <header className="section__head">
            <div>
              <p className="eyebrow">What readers love</p>
              <h2>Trending books</h2>
            </div>
          </header>
          <ol className="trending">
            {trending.map((book, i) => (
              <li key={book.id} className="trending__item">
                <span className="trending__rank" aria-hidden="true">{i + 1}</span>
                <Link to={`/books/${book.id}`} className="trending__cover" aria-label={`${book.title}, details`}>
                  <BookCover book={book} />
                </Link>
                <div className="trending__info">
                  <h3>
                    <Link to={`/books/${book.id}`}>{book.title}</Link>
                  </h3>
                  <p>{book.author}</p>
                  <p className="rating">
                    <StarIcon width={14} height={14} /> {book.rating.toFixed(1)}
                  </p>
                  <PriceTag book={book} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ----------------------- Physical & digital books ----------------------- */}
      <section className="section section--green">
        <div className="container">
          <header className="section__head section__head--center">
            <p className="eyebrow eyebrow--gold">Two ways to read</p>
            <h2>Paper or screen, you choose</h2>
          </header>
          <div className="split">
            <article className="split__card">
              <BookIcon width={28} height={28} className="split__icon" />
              <h3>Physical books</h3>
              <p>
                Order printed copies and get them delivered to your door. Delivery is free from {formatPrice(FREE_SHIPPING_FROM)}.
              </p>
              <ul className="split__covers">
                {physical.slice(0, 4).map((b) => (
                  <li key={b.id}><BookCover book={b} /></li>
                ))}
              </ul>
              <Link to="/catalogue?type=physical" className="btn btn--gold">
                Shop physical books
              </Link>
            </article>
            <article className="split__card">
              <TabletIcon width={28} height={28} className="split__icon" />
              <h3>eBooks</h3>
              <p>
                Buy once and read instantly in the Readora reader, with adjustable text size, light and dark modes and
                automatic progress.
              </p>
              <ul className="split__covers">
                {digital.slice(0, 4).map((b) => (
                  <li key={b.id}><BookCover book={b} /></li>
                ))}
              </ul>
              <Link to="/catalogue?type=digital" className="btn btn--gold">
                Shop eBooks
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* -------------------------------- CTA -------------------------------- */}
      <section className="section">
        <div className="container cta">
          <div>
            <h2>Start your own library</h2>
            <p>Create a free account to save favorites, order books, track your orders and pick up reading where you left off.</p>
          </div>
          <div className="cta__actions">
            <Link to="/register" className="btn btn--primary">Create an account</Link>
            <Link to="/login" className="btn btn--outline">Log in</Link>
          </div>
        </div>
      </section>
    </>
  )
}
