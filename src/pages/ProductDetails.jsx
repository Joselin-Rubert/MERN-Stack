import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../services/api.js'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import Loading from '../components/Loading.jsx'
import '../styles/ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [addedMessage, setAddedMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadProduct() {
      try {
        setLoading(true)
        setError('')
        const data = await getProductById(id)
        if (isMounted) {
          setProduct(data)
          setQuantity(1)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Something went wrong while loading product details.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      isMounted = false
    }
  }, [id])

  const handleDecrease = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
  }

  const handleIncrease = () => {
    setQuantity((prev) => prev + 1)
  }

  const handleAddToCart = () => {
    addToCart(product, quantity)
    setAddedMessage('Added to cart!')
    window.setTimeout(() => setAddedMessage(''), 1500)
  }

  if (loading) {
    return (
      <main className="page">
        <div className="container">
          <Loading message="Loading product details..." />
        </div>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="page">
        <div className="container">
          <div className="error-state" role="alert">
            <h3>Unable to load product</h3>
            <p>{error || 'Product not found.'}</p>
            <Link className="btn btn-primary" to="/">
              Back to Products
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="container">
        <Link className="back-link" to="/">
          <span aria-hidden="true">&larr;</span> Back to Products
        </Link>

        <div className="product-details">
          <div className="product-details-image-wrap">
            <img className="product-details-image" src={product.image} alt={product.title} />
          </div>

          <div className="product-details-content">
            <p className="product-category">{product.category}</p>
            <h1 className="product-details-title">{product.title}</h1>

            <div className="product-details-rating">
              <span className="product-rating-star" aria-hidden="true">
                *
              </span>
              <span className="product-details-rating-value">{product.rating?.rate ?? 'N/A'}</span>
              <span className="product-rating-count">({product.rating?.count ?? 0} reviews)</span>
            </div>

            <p className="product-details-price">{formatPrice(product.price)}</p>

            <p className="product-details-description">{product.description}</p>

            <div className="product-details-actions">
              <div className="quantity-control">
                <span className="quantity-label">Quantity</span>
                <div className="quantity-box">
                  <button type="button" className="quantity-btn" onClick={handleDecrease} aria-label="Decrease quantity">
                    -
                  </button>
                  <span className="quantity-value" aria-live="polite">
                    {quantity}
                  </span>
                  <button type="button" className="quantity-btn" onClick={handleIncrease} aria-label="Increase quantity">
                    +
                  </button>
                </div>
              </div>

              <button type="button" className="btn btn-primary product-details-cart-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>

            {addedMessage ? <p className="added-message" role="status">{addedMessage}</p> : null}

            <div className="product-details-note">
              <p>
                <span className="product-details-note-label">Category:</span> {product.category}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ProductDetails
