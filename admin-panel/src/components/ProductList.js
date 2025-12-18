import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import './ProductList.css';

// Helper function to format price based on currency
const formatPrice = (price, currency) => {
  if (currency === 'UZS') {
    const uzsPrice = Math.round(price * 12000);
    return `${uzsPrice.toLocaleString('en-US').replace(/,/g, ' ')} so'm`;
  } else if (currency === 'RUB') {
    const rubPrice = Math.round(price * 90);
    return `${rubPrice.toLocaleString('en-US').replace(/,/g, ' ')} руб`;
  } else {
    return `$${price.toFixed(2)}`;
  }
};

const ProductList = ({ products, onEdit, onDelete }) => {
  const { language, currency } = useLanguage();
  
  // Use empty string for relative URLs in Docker, localhost for local dev
  const API_URL = process.env.REACT_APP_API_URL !== undefined 
    ? process.env.REACT_APP_API_URL 
    : 'http://localhost:3000';

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>No products yet. Click "Add New Product" to get started!</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      {products.map((product) => (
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
  );
};

export default ProductList;


