import '../styles/Footer.css'
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">JOZify</p>
          <p className="footer-text">JOZify – Your Smart Shopping Store. Shop quality products at great prices.</p>
          <div className="footer-links">
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/products" className="footer-link">Products</Link>
            <Link to="/cart" className="footer-link">Cart</Link>
          </div>
        </div>
        <p className="footer-copy">&copy; {new Date().getFullYear()} JOZify. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
