import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, MoonIcon, SunIcon } from '../components/Icons'
import { getBook } from '../data/books'
import { useApp } from '../context/AppContext'
import { formatPrice } from '../utils'

const FONT_SIZES = [16, 18, 20, 23, 27]
const PREFS_KEY = 'readora.reader.v1'

function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY))
    if (saved) return saved
  } catch {
    /* ignore */
  }
  return { size: 1, theme: 'light' }
}

export default function Reader() {
  const { id } = useParams()
  const book = getBook(id)
  const navigate = useNavigate()
  const { getProgress, setProgress, ownsBook, addToCart, inCart } = useApp()

  const [prefs, setPrefs] = useState(loadPrefs)
  // Not bought yet: only the first page is readable (free preview)
  const owned = book ? ownsBook(book.id) : false
  const total = owned ? book?.reading?.length ?? 0 : Math.min(1, book?.reading?.length ?? 0)
  const [page, setPage] = useState(() => Math.min(getProgress(id), Math.max(total - 1, 0)))

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
    } catch {
      /* ignore */
    }
  }, [prefs])

  useEffect(() => {
    if (book && owned) setProgress(book.id, page)
  }, [book, owned, page, setProgress])

  const isLast = page === total - 1
  const goPrev = () => setPage((p) => Math.max(0, p - 1))
  const buyNow = () => {
    if (!inCart(id)) addToCart(id)
    navigate('/cart')
  }
  const goNext = () => {
    if (isLast) navigate(`/books/${id}`)
    else setPage((p) => p + 1)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('select, input')) return
      if (e.key === 'ArrowLeft') setPage((p) => Math.max(0, p - 1))
      if (e.key === 'ArrowRight') setPage((p) => Math.min(total - 1, p + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  if (!book || book.type !== 'digital') {
    return (
      <section className="container page-empty">
        <p className="eyebrow">Reader</p>
        <h1>This book cannot be read online</h1>
        <p>Only eBooks open in the reader. Printed books can be ordered from their detail page.</p>
        <Link to="/catalogue?type=digital" className="btn btn--primary">Browse eBooks</Link>
      </section>
    )
  }

  const percent = Math.round(((page + 1) / total) * 100)
  const size = FONT_SIZES[prefs.size]

  return (
    <div className={`reader reader--${prefs.theme}`}>
      <header className="reader__bar">
        <div className="reader__bar-inner">
          <Link to={`/books/${book.id}`} className="reader__back">
            <ChevronLeft width={18} height={18} />
            <span>Back to book</span>
          </Link>

          <div className="reader__title">
            <h1>{book.title}</h1>
            <p>{book.author}</p>
          </div>

          <div className="reader__tools">
            <div className="reader__group" role="group" aria-label="Text size">
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, size: Math.max(0, p.size - 1) }))}
                disabled={prefs.size === 0}
                aria-label="Decrease text size"
              >
                <span style={{ fontSize: 13 }}>A</span>
              </button>
              <span className="reader__size" aria-live="polite">{size}px</span>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, size: Math.min(FONT_SIZES.length - 1, p.size + 1) }))}
                disabled={prefs.size === FONT_SIZES.length - 1}
                aria-label="Increase text size"
              >
                <span style={{ fontSize: 19 }}>A</span>
              </button>
            </div>

            <div className="reader__group" role="group" aria-label="Reading mode">
              <button
                type="button"
                className={prefs.theme === 'light' ? 'is-active' : ''}
                aria-pressed={prefs.theme === 'light'}
                onClick={() => setPrefs((p) => ({ ...p, theme: 'light' }))}
              >
                <SunIcon width={16} height={16} /> <span className="reader__label">Light</span>
              </button>
              <button
                type="button"
                className={prefs.theme === 'dark' ? 'is-active' : ''}
                aria-pressed={prefs.theme === 'dark'}
                onClick={() => setPrefs((p) => ({ ...p, theme: 'dark' }))}
              >
                <MoonIcon width={16} height={16} /> <span className="reader__label">Dark</span>
              </button>
            </div>
          </div>
        </div>
        <div
          className="reader__progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Reading progress"
        >
          <span style={{ width: `${percent}%` }} />
        </div>
      </header>

      <main className="reader__page">
        <article className="reader__text" style={{ fontSize: size }}>
          <p className="reader__chapter">
            {!owned ? 'Free preview' : page === 0 ? 'Reading sample' : `Page ${page + 1}`}
          </p>
          {page === 0 && <h2>{book.title}</h2>}
          {book.reading[page].map((paragraph, i) => (
            <p key={i} className={page === 0 && i === 0 ? 'has-dropcap' : ''}>
              {paragraph}
            </p>
          ))}
          {isLast && owned && (
            <p className="reader__end">
              End of the reading sample. Add the book to your favorites to find it again in My Library.
            </p>
          )}
          {isLast && !owned && (
            <div className="reader__buy">
              <p>
                <strong>Enjoying the preview?</strong> Buy the eBook for {formatPrice(book.price)} to keep reading and
                save your progress.
              </p>
              <button type="button" className="btn btn--gold" onClick={buyNow}>
                Buy eBook
              </button>
            </div>
          )}
        </article>
      </main>

      <footer className="reader__footer">
        <div className="reader__footer-inner">
          <button type="button" className="reader__nav" onClick={goPrev} disabled={page === 0}>
            <ChevronLeft width={18} height={18} /> Previous
          </button>
          <p className="reader__status">
            {owned ? `Page ${page + 1} of ${total} · ${percent}%` : 'Free preview'}
          </p>
          <button type="button" className="reader__nav reader__nav--primary" onClick={goNext}>
            {isLast ? 'Finish' : 'Next'} <ChevronRight width={18} height={18} />
          </button>
        </div>
      </footer>
    </div>
  )
}
