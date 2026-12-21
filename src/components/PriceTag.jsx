import { formatPrice } from '../utils'

export default function PriceTag({ book, large = false }) {
  const onSale = book.oldPrice && book.oldPrice > book.price
  return (
    <p className={`price ${large ? 'price--lg' : ''}`}>
      <span className="price__now">{formatPrice(book.price)}</span>
      {onSale && (
        <>
          <span className="price__old">
            <span className="sr-only">Old price </span>
            {formatPrice(book.oldPrice)}
          </span>
          <span className="price__sale">-{Math.round((1 - book.price / book.oldPrice) * 100)}%</span>
        </>
      )}
    </p>
  )
}
