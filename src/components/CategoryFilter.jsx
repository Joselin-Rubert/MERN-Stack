import '../styles/Home.css'

function CategoryFilter({ categories, selectedCategory, onChange }) {
  const formatCategory = (category) =>
    category
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase())

  return (
    <div className="filter-group">
      <label className="search-label" htmlFor="category-filter">
        Category
      </label>
      <select
        id="category-filter"
        className="filter-select"
        value={selectedCategory}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="all">All Categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {formatCategory(category)}
          </option>
        ))}
      </select>
    </div>
  )
}

export default CategoryFilter
