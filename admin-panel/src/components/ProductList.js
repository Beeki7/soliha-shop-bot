import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './ProductList.css';

// Product categories - same as backend
const CATEGORIES = [
  { value: 'all', label: '📋 All Products' },
  { value: 'shoes', label: '👠 Shoes' },
  { value: 'long-dresses', label: '👗 Long Dresses' },
  { value: 'bags', label: '👜 Bags' },
  { value: 'pants-skirts', label: '👖 Pants & Skirts' },
  { value: 'coats-jackets', label: '🧥 Coats & Jackets' },
  { value: 'tshirts-sweaters', label: '👕 T-Shirts & Sweaters' },
  { value: 'sets', label: '✨ Sets (Two-piece)' }
];

// Helper function to format price based on currency
const formatPrice = (price, currency) => {
  if (currency === 'UZS' || !currency) {
    // Format as UZS with space separators
    const uzsPrice = Math.round(price);
    return `${uzsPrice.toLocaleString('en-US').replace(/,/g, ' ')} so'm`;
  } else if (currency === 'RUB') {
    const rubPrice = Math.round(price * 90);
    return `${rubPrice.toLocaleString('en-US').replace(/,/g, ' ')} руб`;
  } else {
    return `$${price.toFixed(2)}`;
  }
};

const ProductList = ({ products, onEdit, onDelete, onFilterChange }) => {
  const { language, currency } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Use empty string for relative URLs in Docker, localhost for local dev
  const API_URL = process.env.REACT_APP_API_URL !== undefined 
    ? process.env.REACT_APP_API_URL 
    : 'http://localhost:3000';

  // Filter products by selected category
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (onFilterChange) {
      onFilterChange(category);
    }
  };

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>No products yet. Click "Add New Product" to get started!</p>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      {/* Category filter buttons */}
      <div className="category-filters">
        <h3>Filter by Category:</h3>
        <div className="filter-buttons">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              className={`filter-btn ${selectedCategory === cat.value ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat.value)}
              title={cat.label}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products display */}
      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          <p>No products in this category yet.</p>
        </div>
      ) : (
        <div className="product-list">
          {filteredProducts.map((product) => (
            <div key={product._id} className="product-card">
              <div className="product-image">
                <img
                  src={product.imageUrl.startsWith('http') ? product.imageUrl : `${API_URL}${product.imageUrl}`}
                  alt={product.title}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                  }}
                />
              </div>
              <div className="product-info">
                <h3>{product.title || 'No title'}</h3>
                <p className="product-description">{product.description || 'No description'}</p>
                <p className="product-price">{formatPrice(product.price, currency)}</p>
                <p className="product-category">Category: {product.category || 'uncategorized'}</p>
                <div className="product-actions">
                  <button
                    onClick={() => onEdit(product)}
                    className="edit-button"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => onDelete(product._id)}
                    className="delete-button"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;


