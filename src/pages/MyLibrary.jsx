import { Link } from 'react-router-dom'
import BookCard from '../components/BookCard'
import BookCover from '../components/BookCover'
import { useApp } from '../context/AppContext'
import { books, getBook } from '../data/books'
import { formatDate, formatPrice, initials } from '../utils'

const digitalBooks = books.filter((b) => b.type === 'digital')

export default function MyLibrary() {
  const { user, logout, getProgress } = useApp()

  const favorites = user.favorites.map(getBook).filter(Boolean)
  const orders = [...user.orders].sort((a, b) => new Date(b.date) - new Date(a.date))
  const ownedIds = new Set(orders.flatMap((o) => o.items.map((i) => i.bookId)))
  const myEbooks = digitalBooks.filter((b) => ownedIds.has(b.id))
  const spent = orders.reduce((sum, o) => sum + o.total, 0)

  const stats = [
    { label: 'Orders', value: orders.length },
    { label: 'eBooks owned', value: myEbooks.length },
    { label: 'Favorites', value: favorites.length },
    { label: 'Total spent', value: formatPrice(spent) },
  ]

  return (
    <div className="page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Dashboard</p>
          <h1>My Library</h1>
        </div>
      </section>

      <div className="container library">
        <aside className="profile">
          <div className="profile__card">
            <span className="avatar avatar--lg">{initials(user.name)}</span>
            <h2>{user.name}</h2>
            <p className="profile__email">{user.email}</p>
            <p className="profile__since">Member since {formatDate(user.memberSince)}</p>
            <dl className="profile__stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd>{s.value}</dd>
                  <dt>{s.label}</dt>
                </div>
              ))}
            </dl>
            <button type="button" className="btn btn--outline btn--block" onClick={logout}>
              Log out
            </button>
          </div>
          <nav className="profile__nav" aria-label="Library sections">
            <a href="#ebooks">My eBooks</a>
            <a href="#orders">My orders</a>
            <a href="#favorites">Favorites</a>
          </nav>
        </aside>

        <div className="library__main">
          {/* My eBooks */}
          <section id="ebooks" className="panel">
            <header className="panel__head">
              <h2>My eBooks</h2>
              <span className="count-pill">{myEbooks.length}</span>
            </header>
            {myEbooks.length === 0 ? (
              <p className="panel__empty">
                You have not bought any eBook yet. <Link to="/catalogue?type=digital">Shop eBooks</Link>.
              </p>
            ) : (
              <ul className="ebook-list">
                {myEbooks.map((book) => {
                  const page = getProgress(book.id)
                  const touched = user.progress?.[book.id] !== undefined
                  const percent = touched ? Math.round(((page + 1) / book.reading.length) * 100) : 0
                  return (
                    <li key={book.id} className="ebook">
                      <div className="ebook__cover"><BookCover book={book} /></div>
                      <div className="ebook__info">
                        <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
                        <p>{book.author}</p>
                        <div className="bar" aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
                        <p className="ebook__pct">{touched ? `${percent}% read` : 'Not started'}</p>
                      </div>
                      <Link to={`/read/${book.id}`} className="btn btn--primary btn--sm">
                        {touched ? 'Continue' : 'Start reading'}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Orders */}
          <section id="orders" className="panel">
            <header className="panel__head">
              <h2>My orders</h2>
              <span className="count-pill">{orders.length}</span>
            </header>
            {orders.length === 0 ? (
              <p className="panel__empty">
                No orders yet. Your purchases will appear here. <Link to="/catalogue">Start shopping</Link>.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Order</th>
                      <th scope="col">Date</th>
                      <th scope="col">Books</th>
                      <th scope="col">Total</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>{order.id}</strong></td>
                        <td>{formatDate(order.date)}</td>
                        <td>
                          {order.items.map((item) => {
                            const book = getBook(item.bookId)
                            return (
                              <span key={item.bookId} className="table__line">
                                <Link to={`/books/${book.id}`}>{book.title}</Link>
                                {item.qty > 1 && <span className="table__sub"> × {item.qty}</span>}
                              </span>
                            )
                          })}
                        </td>
                        <td>{formatPrice(order.total)}</td>
                        <td>
                          <span className={`order-status order-status--${order.status.toLowerCase()}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Favorites */}
          <section id="favorites" className="panel">
            <header className="panel__head">
              <h2>Favorites</h2>
              <span className="count-pill">{favorites.length}</span>
            </header>
            {favorites.length === 0 ? (
              <p className="panel__empty">
                No favorites yet. Tap the heart on any book to save it here. <Link to="/catalogue">Explore the catalogue</Link>.
              </p>
            ) : (
              <div className="grid grid--3 grid--compact">
                {favorites.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
