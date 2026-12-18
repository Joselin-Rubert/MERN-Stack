import "../styles/Home.css";

function SortDropdown({ value, onChange }) {
  return (
    <div className="filter-group">
      <label className="search-label" htmlFor="sort-filter">
        Sort by
      </label>
      <select
        id="sort-filter"
        className="filter-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="default">Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
    </div>
  );
}

export default SortDropdown;
