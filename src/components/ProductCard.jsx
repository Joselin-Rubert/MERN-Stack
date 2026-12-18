import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import '../styles/ProductCard.css'

function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { id, title, price, category, image, rating } = product

  const handleAddToCart = () => {
    addToCart(product, 1)
  }

  return (
    <article className="product-card">
      <Link to={`/product/${id}`} className="product-image-wrap" aria-label={`View details for ${title}`}>
        <img className="product-image" src={image} alt={title} loading="lazy" />
      </Link>

      <div className="product-content">
        <p className="product-category">{category}</p>
        <h3 className="product-title" title={title}>
          <Link to={`/product/${id}`} className="product-title-link">
            {title}
          </Link>
        </h3>

        <div className="product-meta">
          <p className="product-price">{formatPrice(price)}</p>
          <p className="product-rating">
            <span className="product-rating-star" aria-hidden="true">
              *
            </span>
            <span>{rating?.rate ?? 'N/A'}</span>
            <span className="product-rating-count">({rating?.count ?? 0})</span>
          </p>
        </div>

        <div className="product-actions">
          <Link to={`/product/${id}`} className="btn btn-outline product-btn">
            View Details
          </Link>
          <button type="button" className="btn btn-primary product-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
