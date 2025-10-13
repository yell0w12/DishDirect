import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { menuData } from '../data/menuData';

const MenuBrowse = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const navigate = useNavigate();

  const categories = [
    { key: 'all', label: 'All Items' },
    { key: 'appetizers', label: 'Appetizers' },
    { key: 'entrees', label: 'Entrees' },
    { key: 'drinks', label: 'Drinks' }
  ];

  const getAllMenuItems = () => {
    return [...menuData.appetizers, ...menuData.entrees, ...menuData.drinks];
  };

  const getFilteredItems = () => {
    if (selectedCategory === 'all') {
      return getAllMenuItems();
    }
    return menuData[selectedCategory] || [];
  };

  const handleItemClick = (itemId) => {
    navigate(`/item/${itemId}`);
  };

  const filteredItems = getFilteredItems();

  return (
    <div className="menu-browse">
      <div className="category-buttons">
        {categories.map(category => (
          <button
            key={category.key}
            className={`category-btn ${selectedCategory === category.key ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category.key)}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="grid grid-3">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className="card menu-item"
            onClick={() => handleItemClick(item.id)}
          >
            <img
              src={item.image}
              alt={item.name}
              className="menu-item-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x300/cccccc/666666?text=Image+Not+Available';
              }}
            />
            <div className="menu-item-content">
              <h3 className="menu-item-name">
                {item.name} | <span className="menu-item-price">{Math.ceil(item.price)}</span>
              </h3>
              <p className="menu-item-description">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center">
          <p>No items found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default MenuBrowse;
