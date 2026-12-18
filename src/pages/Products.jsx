import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts.js'
import { getCategories } from '../services/api.js'
import Loading from '../components/Loading.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import ProductList from '../components/ProductList.jsx'
import SearchBar from '../components/SearchBar.jsx'
import CategoryFilter from '../components/CategoryFilter.jsx'
import SortDropdown from '../components/SortDropdown.jsx'
import '../styles/Home.css'

function Products() {
  const { products, loading, error } = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryFromUrl = searchParams.get('category') || 'all'
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl)
  const [sortBy, setSortBy] = useState('default')
  const [categories, setCategories] = useState([])

  useEffect(() => {
    setSelectedCategory(categoryFromUrl)
  }, [categoryFromUrl])

  useEffect(() => {
    let isMounted = true

    async function loadCategories() {
      try {
        const data = await getCategories()
        if (isMounted) {
          setCategories(data)
        }
      } catch {
        if (isMounted) {
          setCategories([])
        }
      }
    }

    loadCategories()

    return () => {
      isMounted = false
    }
  }, [])

  const handleCategoryChange = (value) => {
    setSelectedCategory(value)
    if (value === 'all') {
      setSearchParams({})
    } else {
      setSearchParams({ category: value })
    }
  }

  const normalizedSearch = searchTerm.trim().toLowerCase()
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(normalizedSearch)
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price
    if (sortBy === 'price-desc') return b.price - a.price
    return 0
  })

  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
    setSortBy('default')
    setSearchParams({})
  }

  return (
    <main className="page">
      <div className="container">
        <section className="page-hero">
          <p className="home-eyebrow">JOZify Collection</p>
          <h1 className="section-title">Explore All Products</h1>
          <p className="section-subtitle home-subtitle">
            Browse our full collection. Search by name, filter by category, and sort by price.
          </p>
        </section>

        <section className="home-products" aria-label="Products">
          <div className="home-products-header">
            <div>
              <h2 className="home-products-title">Products</h2>
              <p className="home-products-count">
                {loading ? 'Fetching collection...' : `${sortedProducts.length} items`}
              </p>
            </div>
          </div>

          <div className="home-toolbar">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onChange={handleCategoryChange}
            />
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          {loading && <Loading />}

          {!loading && error && (
            <ErrorMessage
              title="Unable to load products"
              message={error}
              onRetry={() => window.location.reload()}
            />
          )}

          {!loading && !error && sortedProducts.length === 0 && (
            <div className="empty-state">
              <h2>No products found</h2>
              <p>Try adjusting your search, category, or sort options.</p>
              <button type="button" className="btn btn-outline" onClick={handleClearFilters}>
                Clear filters
              </button>
            </div>
          )}

          {!loading && !error && sortedProducts.length > 0 && <ProductList products={sortedProducts} />}
        </section>
      </div>
    </main>
  )
}

export default Products
