export default function FilterBar({ filters, onChange }) {
  const handle = (e) => onChange({ ...filters, [e.target.name]: e.target.value });

  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}
    >
      <div>
        <label htmlFor="search">Search</label><br />
        <input id="search" name="search" value={filters.search} onChange={handle} />
      </div>

      <div>
        <label htmlFor="type">Type</label><br />
        <select id="type" name="type" value={filters.type} onChange={handle}>
          <option value="all">All</option>
          <option value="movie">Movies</option>
          <option value="event">Events</option>
        </select>
      </div>

      <div>
        <label htmlFor="date">Date</label><br />
        <input id="date" name="date" type="date" value={filters.date} onChange={handle} />
      </div>

      <div>
        <label htmlFor="maxPrice">Max price (₹)</label><br />
        <input
          id="maxPrice"
          name="maxPrice"
          type="number"
          min="0"
          value={filters.maxPrice}
          onChange={handle}
        />
      </div>
    </form>
  );
}