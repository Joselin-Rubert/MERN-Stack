import '../styles/Home.css'

function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar">
      <label className="search-label" htmlFor="product-search">
        Search products
      </label>
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </span>
        <input
          id="product-search"
          type="search"
          className="search-input"
          placeholder="Search by product name..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  )
}

export default SearchBar
