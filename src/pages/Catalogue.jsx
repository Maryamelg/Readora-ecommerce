import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import BookCard from '../components/BookCard'
import SearchBar from '../components/SearchBar'
import { FilterIcon, XIcon } from '../components/Icons'
import { books, categories } from '../data/books'
import { useApp } from '../context/AppContext'
import { normalize } from '../utils'

const SORTS = {
  rating: 'Top rated',
  priceAsc: 'Price: low to high',
  priceDesc: 'Price: high to low',
  title: 'Title A–Z',
  author: 'Author A–Z',
  newest: 'Newest first',
  oldest: 'Oldest first',
}

const TYPES = [
  { value: 'all', label: 'All' },
  { value: 'physical', label: 'Physical' },
  { value: 'digital', label: 'eBooks' },
]

export default function Catalogue() {
  const [params, setParams] = useSearchParams()
  const { stockLeft } = useApp()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') ?? ''
  const category = params.get('category') ?? 'all'
  const type = params.get('type') ?? 'all'
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'rating'
  const onlyAvailable = params.get('available') === '1'

  const update = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => {
      const isDefault = !value || value === 'all' || (key === 'sort' && value === 'rating')
      if (isDefault) next.delete(key)
      else next.set(key, value)
    })
    setParams(next, { replace: true })
  }

  const matchesBase = (book) => {
    if (type !== 'all' && book.type !== type) return false
    if (onlyAvailable && book.type === 'physical' && stockLeft(book) <= 0) return false
    if (q.trim()) {
      const hay = normalize(`${book.title} ${book.author} ${book.category}`)
      return normalize(q.trim()).split(/\s+/).every((word) => hay.includes(word))
    }
    return true
  }

  const results = useMemo(() => {
    const list = books.filter((b) => matchesBase(b) && (category === 'all' || b.category === category))
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      priceAsc: (a, b) => a.price - b.price,
      priceDesc: (a, b) => b.price - a.price,
      title: (a, b) => a.title.localeCompare(b.title),
      author: (a, b) => a.author.localeCompare(b.author),
      newest: (a, b) => b.year - a.year,
      oldest: (a, b) => a.year - b.year,
    }
    return list.sort(sorters[sort])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, type, sort, onlyAvailable, stockLeft])

  const categoryCount = (name) => books.filter((b) => matchesBase(b) && b.category === name).length
  const totalForCategories = books.filter(matchesBase).length

  const hasFilters = q || category !== 'all' || type !== 'all' || onlyAvailable
  const clearAll = () => setParams({}, { replace: true })

  const chips = [
    q && { key: 'q', label: `“${q}”` },
    type !== 'all' && { key: 'type', label: type === 'digital' ? 'eBooks' : 'Physical books' },
    category !== 'all' && { key: 'category', label: category },
    onlyAvailable && { key: 'available', label: 'In stock' },
  ].filter(Boolean)

  return (
    <div className="page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Catalogue</p>
          <h1>Shop every book</h1>
          <p className="page-head__lead">Search by title, author or category, then narrow things down with the filters. Prices are in dirhams (DH).</p>
        </div>
      </section>

      <div className="container catalogue">
        <aside className={`filters ${filtersOpen ? 'is-open' : ''}`} aria-label="Filters">
          <div className="filters__head">
            <h2>Filters</h2>
            {hasFilters && (
              <button type="button" className="text-btn" onClick={clearAll}>
                Clear all
              </button>
            )}
          </div>

          <fieldset className="filter-group">
            <legend>Book type</legend>
            <div className="segmented" role="group" aria-label="Book type">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={type === t.value ? 'is-active' : ''}
                  aria-pressed={type === t.value}
                  onClick={() => update({ type: t.value })}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="filter-group">
            <legend>Category</legend>
            <ul className="filter-list">
              <li>
                <button
                  type="button"
                  className={category === 'all' ? 'is-active' : ''}
                  aria-pressed={category === 'all'}
                  onClick={() => update({ category: 'all' })}
                >
                  <span>All categories</span>
                  <span className="count">{totalForCategories}</span>
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.name}>
                  <button
                    type="button"
                    className={category === c.name ? 'is-active' : ''}
                    aria-pressed={category === c.name}
                    onClick={() => update({ category: c.name })}
                  >
                    <span>{c.name}</span>
                    <span className="count">{categoryCount(c.name)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>

          <label className="check">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => update({ available: e.target.checked ? '1' : '' })}
            />
            <span>Hide out-of-stock books</span>
          </label>
        </aside>

        <section className="catalogue__main" aria-label="Results">
          <div className="toolbar">
            <SearchBar
              value={q}
              onChange={(v) => update({ q: v })}
              placeholder="Search by title, author or category"
            />
            <div className="toolbar__row">
              <button
                type="button"
                className="btn btn--outline btn--sm filters-toggle"
                onClick={() => setFiltersOpen((v) => !v)}
                aria-expanded={filtersOpen}
              >
                <FilterIcon width={16} height={16} /> Filters
              </button>
              <p className="toolbar__count" aria-live="polite">
                <strong>{results.length}</strong> {results.length === 1 ? 'book' : 'books'}
              </p>
              <label className="select">
                <span>Sort by</span>
                <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  {Object.entries(SORTS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {chips.length > 0 && (
              <ul className="chips" aria-label="Active filters">
                {chips.map((chip) => (
                  <li key={chip.key}>
                    <button type="button" className="chip" onClick={() => update({ [chip.key]: '' })}>
                      {chip.label}
                      <XIcon width={14} height={14} />
                      <span className="sr-only">Remove filter</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {results.length > 0 ? (
            <div className="grid grid--3">
              {results.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <h2>No book matches your search</h2>
              <p>Try another keyword, or remove some filters.</p>
              <button type="button" className="btn btn--primary" onClick={clearAll}>
                Clear all filters
              </button>
              <p className="empty__hint">
                Or <Link to="/">go back home</Link>.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
