import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import CartItem from '../components/CartItem.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import '../styles/Cart.css'

function Cart() {
  const { cartItems, cartCount, cartTotal, clearCart } = useCart()

  if (cartItems.length === 0) {
    return (
      <main className="page">
        <div className="container">
          <section className="cart-empty">
            <p className="home-eyebrow">Your Cart</p>
            <h1 className="section-title">Your cart is empty</h1>
            <p className="section-subtitle">Looks like you have not added any products yet.</p>
            <Link to="/" className="btn btn-primary">
              Continue Shopping
            </Link>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="container">
        <section className="cart-page">
          <div className="cart-header">
            <div>
              <p className="home-eyebrow">Shopping Cart</p>
              <h1 className="section-title">Your Cart</h1>
              <p className="section-subtitle cart-subtitle">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
            <button type="button" className="btn btn-outline" onClick={clearCart}>
              Clear Cart
            </button>
          </div>

          <div className="cart-layout">
            <div className="cart-items" aria-label="Cart items">
              {cartItems.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            <aside className="cart-summary">
              <h2 className="cart-summary-title">Order Summary</h2>
              <div className="cart-summary-row">
                <span>Items</span>
                <span>{cartCount}</span>
              </div>
              <div className="cart-summary-row">
                <span>Shipping</span>
                <span className="cart-summary-free">Free</span>
              </div>
              <div className="cart-summary-divider" />
              <div className="cart-summary-row cart-summary-total">
                <span>Grand Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
              <button type="button" className="btn btn-primary cart-checkout-btn" onClick={() => window.alert('Checkout is not included in this milestone project.')}>
                Proceed to Checkout
              </button>
              <Link to="/" className="btn btn-outline cart-continue-btn">
                Continue Shopping
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Cart
