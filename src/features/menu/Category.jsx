const Category = ({ categories, onSelect }) => {
  return (
    <div className="btn-container">
      {categories.map((category) => (
        <button key={category} className="filter-btn" onClick={() => onSelect(category)}>
          {category}
        </button>
      ))}
    </div>
  );
};

export default Category;
