import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './ProductForm.css';

// Product categories - same as backend
const CATEGORIES = [
  { value: 'shoes', label: '👠 Shoes' },
  { value: 'long-dresses', label: '👗 Long Dresses' },
  { value: 'bags', label: '👜 Bags' },
  { value: 'pants-skirts', label: '👖 Pants & Skirts' },
  { value: 'coats-jackets', label: '🧥 Coats & Jackets' },
  { value: 'tshirts-sweaters', label: '👕 T-Shirts & Sweaters' },
  { value: 'sets', label: '✨ Sets (Two-piece)' }
];

const ProductForm = ({ product, onClose, onSuccess }) => {
  const { currency } = useLanguage();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'shoes',
    image: null
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Use empty string for relative URLs in Docker, localhost for local dev
  const API_URL = process.env.REACT_APP_API_URL !== undefined 
    ? process.env.REACT_APP_API_URL 
    : 'http://localhost:3000';
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    if (product) {
      // Handle both old format (string) and new format (object with lang keys)
      const title = typeof product.title === 'object' ? product.title.en || '' : product.title || '';
      const description = typeof product.description === 'object' ? product.description.en || '' : product.description || '';
      
      setFormData({
        title,
        description,
        price: product.price || '',
        category: product.category || 'shoes',
        image: null
      });
      setPreview(product.imageUrl.startsWith('http') ? product.imageUrl : `${API_URL}${product.imageUrl}`);
    } else {
      // Set default currency to UZS
      setFormData(prev => ({ ...prev, currency: 'UZS' }));
    }
  }, [product, API_URL, currency]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('currency', 'UZS');
      formDataToSend.append('category', formData.category);
      
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      const url = product
        ? `${API_URL}/api/products/${product._id}`
        : `${API_URL}/api/products`;

      const method = product ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      if (response.ok) {
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save product');
      }
    } catch (err) {
      setError('Failed to save product. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="close-button">×</button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="category">Product Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <p className="help-text">Select the category that best describes this product</p>
          </div>

          <div className="form-group">
            <label htmlFor="title">Product Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter product title"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Enter product description"
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Price (UZS) *</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
            <p className="help-text">Price is stored in UZS.</p>
          </div>

          <div className="form-group">
            <label htmlFor="image">Product Image *</label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
              required={!product}
            />
            {preview && (
              <div className="image-preview">
                <img src={preview} alt="Preview" />
              </div>
            )}
            {product && !formData.image && (
              <p className="help-text">Leave empty to keep current image</p>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="cancel-button"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'Saving...' : product ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;


