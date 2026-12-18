import { Link } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts.js'
import Loading from '../components/Loading.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import ProductList from '../components/ProductList.jsx'
import '../styles/Home.css'

function Home() {
  const { products, loading, error } = useProducts()
  const featuredProducts = products.slice(0, 12)
  const categories = [...new Set(products.map((product) => product.category))].slice(0, 10)

  return (
    <main className="page">
      <div className="container">
        <section className="home-hero">
          <div className="home-hero-content">
            <p className="home-eyebrow">Welcome to JOZify</p>
            <h1 className="section-title home-title">JOZify – Your Smart Shopping Store.</h1>
            <p className="section-subtitle home-subtitle">
              Discover trending products at great prices in INR. Shop smarter with easy browsing, quick filters, and a smooth cart experience.
            </p>
            <div className="home-hero-actions">
              <Link to="/products" className="btn btn-primary">Shop Now</Link>
              <Link to="/cart" className="btn btn-outline">View Cart</Link>
            </div>
            <div className="home-hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-value">{products.length || '100+'}</span>
                <span className="hero-stat-label">Products</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">INR</span>
                <span className="hero-stat-label">Best Prices</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">Smart</span>
                <span className="hero-stat-label">Easy Shopping</span>
              </div>
            </div>
          </div>
          <div className="home-hero-panel" aria-hidden="true">
            <div className="hero-panel-card">
              <p className="hero-panel-label">Smart Deals</p>
              <p className="hero-panel-title">Everything you need, all in one store</p>
              <p className="hero-panel-text">From fashion to electronics, JOZify brings quality products to your fingertips.</p>
            </div>
          </div>
        </section>

        <section className="home-categories" aria-label="Popular categories">
          <div className="home-products-header">
            <div>
              <h2 className="home-products-title">Shop by Category</h2>
              <p className="home-products-count">Explore popular categories</p>
            </div>
            <Link to="/products" className="section-link">All Products</Link>
          </div>
          <div className="category-chips">
            {loading && <span className="category-chip">Loading categories...</span>}
            {!loading && categories.map((category) => (
              <Link key={category} to={`/products?category=${encodeURIComponent(category)}`} className="category-chip">
                {category.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())}
              </Link>
            ))}
          </div>
        </section>

        <section className="home-products" aria-label="Featured products">
          <div className="home-products-header">
            <div>
              <h2 className="home-products-title">Featured Products</h2>
              <p className="home-products-count">Handpicked picks for you</p>
            </div>
            <Link to="/products" className="section-link">View All</Link>
          </div>

          {loading && <Loading />}

          {!loading && error && (
            <ErrorMessage
              title="Unable to load products"
              message={error}
              onRetry={() => window.location.reload()}
            />
          )}

          {!loading && !error && featuredProducts.length > 0 && <ProductList products={featuredProducts} />}

          {!loading && !error && featuredProducts.length > 0 && (
            <div className="home-cta-row">
              <Link to="/products" className="btn btn-primary">View All Products</Link>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default Home
