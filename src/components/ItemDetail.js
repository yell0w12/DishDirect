import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { menuData } from '../data/menuData';
import { useBag } from '../context/BagContext';

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, getItemQuantity, error } = useBag();
  const [quantity, setQuantity] = useState(1);
  const [item, setItem] = useState(null);

  useEffect(() => {
    // Find the item by ID from all categories
    const allItems = [...menuData.appetizers, ...menuData.entrees, ...menuData.drinks];
    const foundItem = allItems.find(item => item.id === parseInt(id));
    
    if (foundItem) {
      setItem(foundItem);
      // Set initial quantity to current quantity in bag or 1
      setQuantity(getItemQuantity(foundItem.id) || 1);
    }
  }, [id, getItemQuantity]);

  const handleAddToBag = () => {
    if (item) {
      addItem(item, quantity);
      // Reset quantity to 1 after adding
      setQuantity(1);
    }
  };

  const incrementQuantity = () => {
    setQuantity(prev => Math.min(prev + 1, 50)); // Max 50 items
  };

  const decrementQuantity = () => {
    setQuantity(prev => Math.max(prev - 1, 1)); // Min 1 item
  };

  if (!item) {
    return (
      <div className="container">
        <div className="text-center">
          <h2>Item not found</h2>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="item-detail">
        <button 
          className="btn btn-secondary back-btn"
          onClick={() => navigate('/')}
        >
          ← Back to Menu
        </button>

        <div className="item-detail-content">
          <div className="item-image-container">
            <img
              src={item.image}
              alt={item.name}
              className="item-detail-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/500x400/cccccc/666666?text=Image+Not+Available';
              }}
            />
          </div>

          <div className="item-info">
            <h1 className="item-name">{item.name}</h1>
            <p className="item-category">{item.category.charAt(0).toUpperCase() + item.category.slice(1)}</p>
            <p className="item-description">{item.description}</p>
            
            <div className="item-price">
              <span className="price">${item.price.toFixed(2)}</span>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="quantity-selector">
              <label htmlFor="quantity">Quantity:</label>
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span className="quantity-display">{quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={incrementQuantity}
                  disabled={quantity >= 50}
                >
                  +
                </button>
              </div>
            </div>

            <button 
              className="btn btn-primary add-to-bag-btn"
              onClick={handleAddToBag}
            >
              Add to Bag
            </button>

            <div className="bag-info">
              <p>Currently in bag: {getItemQuantity(item.id)}</p>
              <p>Total for this item: ${(item.price * getItemQuantity(item.id)).toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;