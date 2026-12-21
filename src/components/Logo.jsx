import { Link } from 'react-router-dom'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo--light' : ''}`} aria-label="Readora, home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={light ? '#D5B98C' : '#263C32'} />
        <path
          d="M6 9h7a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H6zM26 9h-7a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H26z"
          fill="none"
          stroke={light ? '#263C32' : '#D5B98C'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <span>Readora</span>
    </Link>
  )
}
