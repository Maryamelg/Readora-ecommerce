import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo'
import { MenuIcon, XIcon, CartIcon } from './Icons'
import { useApp } from '../context/AppContext'
import { initials } from '../utils'

export default function Navbar() {
  const { user, logout, cartCount } = useApp()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const close = () => setOpen(false)

  // Close the mobile menu whenever the route changes
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    if (open) setOpen(false)
  }

  const linkClass = ({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Logo />

        <button
          type="button"
          className="nav__toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="main-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <XIcon /> : <MenuIcon />}
        </button>

        <nav id="main-menu" className={`nav__menu ${open ? 'is-open' : ''}`} aria-label="Main">
          <ul className="nav__links">
            <li>
              <NavLink to="/" end className={linkClass} onClick={close}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/catalogue" className={linkClass} onClick={close}>
                Catalogue
              </NavLink>
            </li>
            <li>
              <NavLink to="/library" className={linkClass} onClick={close}>
                My Library
              </NavLink>
            </li>
          </ul>

          <div className="nav__actions">
            <Link
              to="/cart"
              className="nav__cart"
              onClick={close}
              aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            >
              <CartIcon width={22} height={22} />
              {cartCount > 0 && <span className="nav__cart-count">{cartCount}</span>}
            </Link>
            {user ? (
              <>
                <Link to="/library" className="nav__user" onClick={close}>
                  <span className="avatar avatar--sm">{initials(user.name)}</span>
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button type="button" className="btn btn--outline btn--sm" onClick={() => { logout(); close() }}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost btn--sm" onClick={close}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn--primary btn--sm" onClick={close}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
