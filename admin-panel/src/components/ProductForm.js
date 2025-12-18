import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './ProductForm.css';

const ProductForm = ({ product, onClose, onSuccess }) => {
  const { currency } = useLanguage();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    titleUz: '',
    descriptionUz: '',
    titleRu: '',
    descriptionRu: '',
    price: '',
    currency: 'USD',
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
      const titleUz = typeof product.title === 'object' ? product.title.uz || '' : '';
      const descriptionUz = typeof product.description === 'object' ? product.description.uz || '' : '';
      const titleRu = typeof product.title === 'object' ? product.title.ru || '' : '';
      const descriptionRu = typeof product.description === 'object' ? product.description.ru || '' : '';
      
      setFormData({
        title,
        description,
        titleUz,
        descriptionUz,
        titleRu,
        descriptionRu,
        price: product.price || '',
        currency: product.currency || 'USD',
        image: null
      });
      setPreview(product.imageUrl.startsWith('http') ? product.imageUrl : `${API_URL}${product.imageUrl}`);
    } else {
      // Set default currency from context
      setFormData(prev => ({ ...prev, currency }));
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
      formDataToSend.append('titleUz', formData.titleUz);
      formDataToSend.append('descriptionUz', formData.descriptionUz);
      formDataToSend.append('titleRu', formData.titleRu);
      formDataToSend.append('descriptionRu', formData.descriptionRu);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('currency', formData.currency);
      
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
            <label htmlFor="title">Product Title (English) *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter product title in English"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (English) *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Enter product description in English"
            />
          </div>

          <div className="form-group">
            <label htmlFor="titleUz">Product Title (Uzbek / O'zbek)</label>
            <input
              type="text"
              id="titleUz"
              name="titleUz"
              value={formData.titleUz}
              onChange={handleChange}
              placeholder="Enter product title in Uzbek (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="descriptionUz">Description (Uzbek / O'zbek)</label>
            <textarea
              id="descriptionUz"
              name="descriptionUz"
              value={formData.descriptionUz}
              onChange={handleChange}
              rows="3"
              placeholder="Enter product description in Uzbek (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="titleRu">Product Title (Russian / Русский)</label>
            <input
              type="text"
              id="titleRu"
              name="titleRu"
              value={formData.titleRu}
              onChange={handleChange}
              placeholder="Enter product title in Russian (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="descriptionRu">Description (Russian / Русский)</label>
            <textarea
              id="descriptionRu"
              name="descriptionRu"
              value={formData.descriptionRu}
              onChange={handleChange}
              rows="3"
              placeholder="Enter product description in Russian (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Price (USD) *</label>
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
            <p className="help-text">Price is stored in USD. Currency conversion happens automatically in bot.</p>
          </div>

          <div className="form-group">
            <label htmlFor="currency">Display Currency</label>
            <select
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
            >
              <option value="USD">USD ($)</option>
              <option value="UZS">UZS (so'm)</option>
              <option value="RUB">RUB (руб)</option>
            </select>
            <p className="help-text">Preferred currency for display (bot will still convert based on user language)</p>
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


