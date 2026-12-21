import { SearchIcon } from './Icons'

export default function SearchBar({ value, onChange, onSubmit, placeholder, large = false, label = 'Search books' }) {
  return (
    <form
      className={`searchbar ${large ? 'searchbar--large' : ''}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.(value)
      }}
    >
      <SearchIcon className="searchbar__icon" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
      {large && (
        <button type="submit" className="btn btn--primary">
          Search
        </button>
      )}
    </form>
  )
}
