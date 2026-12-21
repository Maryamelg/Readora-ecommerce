import { Route, Routes, useLocation, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Toast from './components/Toast'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Catalogue from './pages/Catalogue'
import BookDetails from './pages/BookDetails'
import Reader from './pages/Reader'
import MyLibrary from './pages/MyLibrary'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Auth from './pages/Auth'

function NotFound() {
  return (
    <section className="container page-empty">
      <p className="eyebrow">Error 404</p>
      <h1>This page could not be found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn--primary">Back to home</Link>
    </section>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const isReader = pathname.startsWith('/read/')

  return (
    <div className="app">
      <ScrollToTop />
      {!isReader && <Navbar />}
      <main className="app__main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/read/:id" element={<Reader />} />
          <Route
            path="/library"
            element={
              <ProtectedRoute>
                <MyLibrary />
              </ProtectedRoute>
            }
          />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute message="Please log in to complete your order.">
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isReader && <Footer />}
      <Toast />
    </div>
  )
}
