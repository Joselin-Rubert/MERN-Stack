import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import '../styles/Cart.css'

function CartItem({ item }) {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart()
  const itemTotal = item.price * item.quantity

  return (
    <div className="cart-item">
      <div className="cart-item-image-wrap">
        <img src={item.image} alt={item.title} className="cart-item-image" />
      </div>

      <div className="cart-item-details">
        <h3 className="cart-item-title">
          <Link to={`/product/${item.id}`} className="cart-item-title-link">
            {item.title}
          </Link>
        </h3>
        <p className="cart-item-price">{formatPrice(item.price)}</p>

        <div className="cart-item-actions">
          <div className="quantity-box">
            <button
              type="button"
              className="quantity-btn"
              onClick={() => decreaseQuantity(item.id)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              -
            </button>
            <span className="quantity-value" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              className="quantity-btn"
              onClick={() => increaseQuantity(item.id)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="btn-remove"
            onClick={() => removeFromCart(item.id)}
          >
            Remove
          </button>
        </div>
      </div>

      <div className="cart-item-total">
        <p className="cart-item-total-label">Item total</p>
        <p className="cart-item-total-value">{formatPrice(itemTotal)}</p>
      </div>
    </div>
  )
}

export default CartItem
