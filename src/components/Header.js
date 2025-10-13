import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useBag } from '../context/BagContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getTotalItems } = useBag();
  const totalItems = getTotalItems();

  // Check if we're on restaurant view page
  const isRestaurantView = location.pathname === '/restaurant-view';
  const isOwnerView = location.pathname === '/owner-view';

  return (
    <header className="app-header">
      <div className="container">
        <div className="header-content">
          <div className="logo-container">
            <img src="/YourApp-logo.svg" alt="DishDirect Logo" className="logo" />
          </div>
          <div className="header-actions">
            <button 
              className="restaurant-view-button"
              onClick={() => isRestaurantView || isOwnerView ? navigate('/') : navigate('/restaurant-view')}
            >
              {isRestaurantView || isOwnerView ? '← Back to Customer View' : 'Restaurant View'}
            </button>
            {(isRestaurantView || isOwnerView) && (
              <button 
                className="owner-view-button"
                onClick={() => navigate('/owner-view')}
              >
                Owner View
              </button>
            )}
            {!isRestaurantView && !isOwnerView && (
              <button 
                className="bag-button"
                onClick={() => navigate('/payment')}
                disabled={totalItems === 0}
              >
                🛒 Bag ({totalItems})
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
