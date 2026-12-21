// Procedurally generated book cover (no external images needed).
// Each book defines its own colours and decorative pattern in data/books.js.

function Pattern({ kind, accent }) {
  const common = { stroke: accent, fill: 'none', strokeWidth: 0.6 }
  switch (kind) {
    case 'rings':
      return (
        <g {...common}>
          {[14, 26, 38, 50, 62].map((r) => (
            <circle key={r} cx="78" cy="128" r={r} />
          ))}
        </g>
      )
    case 'stripes':
      return (
        <g {...common}>
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M${-20 + i * 14} 150 L${40 + i * 14} 0`} />
          ))}
        </g>
      )
    case 'grid':
      return (
        <g {...common}>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={`v${i}`} d={`M${i * 12.5} 0V150`} />
          ))}
          {Array.from({ length: 13 }, (_, i) => (
            <path key={`h${i}`} d={`M0 ${i * 12.5}H100`} />
          ))}
        </g>
      )
    case 'waves':
      return (
        <g {...common}>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M0 ${96 + i * 7} q12.5 -8 25 0 t25 0 t25 0 t25 0`} />
          ))}
        </g>
      )
    case 'dots':
      return (
        <g fill={accent} stroke="none">
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 6 }, (_, c) => (
              <circle key={`${r}-${c}`} cx={20 + c * 12} cy={86 + r * 11} r={1.2} />
            ))
          )}
        </g>
      )
    default:
      return null
  }
}

export default function BookCover({ book, className = '' }) {
  const { c1, c2, fg, accent, pattern } = book.cover
  return (
    <div
      className={`cover ${className}`}
      style={{ '--c1': c1, '--c2': c2, '--cf': fg, '--ca': accent }}
      role="img"
      aria-label={`Cover of ${book.title} by ${book.author}`}
    >
      <svg className="cover__pattern" viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Pattern kind={pattern} accent={accent} />
      </svg>
      <div className="cover__body" aria-hidden="true">
        <div>
          {book.coverKicker && <p className="cover__kicker">{book.coverKicker}</p>}
          <p className="cover__title">{book.coverTitle ?? book.title}</p>
          <span className="cover__rule" />
        </div>
        <p className="cover__author">{book.author}</p>
      </div>
    </div>
  )
}
