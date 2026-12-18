import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import '../styles/Navbar.css'

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { cartCount } = useCart()

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const navClass = ({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`

  return (
    <header className="navbar">
      <div className="navbar-topbar">
        <div className="container navbar-topbar-inner">
          <p>Free delivery on orders over ₹999</p>
          <p className="navbar-topbar-note">Your Smart Shopping Store</p>
        </div>
      </div>

      <div className="container navbar-inner">
        <Link className="navbar-brand" to="/" onClick={closeMenu}>
          <span className="navbar-brand-mark">J</span>
          <span className="navbar-brand-text">
            <span className="navbar-brand-name">JOZify</span>
            <span className="navbar-brand-tagline">Your Smart Shopping Store</span>
          </span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="navbar-menu"
          onClick={toggleMenu}
        >
          <span className="navbar-toggle-bar" />
          <span className="navbar-toggle-bar" />
          <span className="navbar-toggle-bar" />
        </button>

        <nav
          id="navbar-menu"
          className={`navbar-menu ${isMenuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
        >
          <ul className="navbar-links">
            <li>
              <NavLink className={navClass} to="/" end onClick={closeMenu}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink className={navClass} to="/products" onClick={closeMenu}>
                Products
              </NavLink>
            </li>
            <li>
              <NavLink className={({ isActive }) => `navbar-link navbar-cart-link${isActive ? ' is-active' : ''}`} to="/cart" onClick={closeMenu}>
                <span>Cart</span>
                <span className="badge navbar-cart-badge" aria-label={`${cartCount} items in cart`}>
                  {cartCount}
                </span>
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
