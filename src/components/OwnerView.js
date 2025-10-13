import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';

const OwnerView = () => {
  const { getRevenueForPeriod, getPopularItems } = useOrders();
  const navigate = useNavigate();

  const weeklyRevenue = getRevenueForPeriod(7);
  const monthlyRevenue = getRevenueForPeriod(30);
  const yearlyRevenue = getRevenueForPeriod(365);
  const popularItems = getPopularItems();

  return (
    <div className="owner-view">
      <div className="owner-header">
        <button 
          className="back-button"
          onClick={() => navigate('/restaurant-view')}
        >
          ← Back to Restaurant View
        </button>
        
        <h1>Owner View</h1>
      </div>

      <div className="revenue-section">
        <h2>Revenue Statistics</h2>
        <div className="revenue-cards">
          <div className="revenue-card">
            <h3>Last 7 Days</h3>
            <div className="revenue-amount">${weeklyRevenue.toFixed(2)}</div>
          </div>
          
          <div className="revenue-card">
            <h3>Last 30 Days</h3>
            <div className="revenue-amount">${monthlyRevenue.toFixed(2)}</div>
          </div>
          
          <div className="revenue-card">
            <h3>Last 365 Days</h3>
            <div className="revenue-amount">${yearlyRevenue.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="popular-items-section">
        <h2>Most Popular Menu Items</h2>
        {popularItems.length === 0 ? (
          <div className="no-data">
            <p>No completed orders yet to show popular items</p>
          </div>
        ) : (
          <div className="popular-items-list">
            {popularItems.map((item, index) => (
              <div key={item.name} className="popular-item">
                <div className="item-rank">#{index + 1}</div>
                <div className="item-details">
                  <div className="item-name">{item.name}</div>
                  <div className="item-count">{item.count} orders</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="owner-actions">
        <button 
          className="back-to-restaurant-button"
          onClick={() => navigate('/restaurant-view')}
        >
          Back to Restaurant View
        </button>
        <button 
          className="back-to-customer-button"
          onClick={() => navigate('/')}
        >
          Back to Customer View
        </button>
      </div>
    </div>
  );
};

export default OwnerView;

