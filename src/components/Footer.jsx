import { Link } from 'react-router-dom'
import Logo from './Logo'
import { categories } from '../data/books'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo light />
          <p>
            An online bookstore for people who love books, on paper or on screen. Order printed copies or buy eBooks
            and read them online, all in one place.
          </p>
        </div>

        <nav aria-label="Explore">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/catalogue">Catalogue</Link></li>
            <li><Link to="/catalogue?type=digital">eBooks</Link></li>
            <li><Link to="/catalogue?type=physical">Physical books</Link></li>
          </ul>
        </nav>

        <nav aria-label="Categories">
          <h4>Categories</h4>
          <ul>
            {categories.slice(0, 5).map((c) => (
              <li key={c.name}>
                <Link to={`/catalogue?category=${encodeURIComponent(c.name)}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account">
          <h4>Account</h4>
          <ul>
            <li><Link to="/login">Log in</Link></li>
            <li><Link to="/register">Create an account</Link></li>
            <li><Link to="/library">My Library &amp; orders</Link></li>
            <li><Link to="/cart">Cart</Link></li>
          </ul>
        </nav>
      </div>
      <div className="container footer__bottom">
        <p>© {new Date().getFullYear()} Readora. Academic UI/UX and React project.</p>
        <p>Free delivery from 300 DH · eBooks are readable instantly</p>
      </div>
    </footer>
  )
}
