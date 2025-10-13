import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';

const RestaurantView = () => {
  const { orders, updateOrderStatus, removeOrder } = useOrders();
  const navigate = useNavigate();

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (timestamp) => {
    return timestamp.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleStatusChange = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus);
  };

  const handleRemoveOrder = (orderId) => {
    if (window.confirm('Are you sure you want to remove this order?')) {
      removeOrder(orderId);
    }
  };

  const pendingOrders = orders.filter(order => order.status === 'pending');
  const completedOrders = orders.filter(order => order.status === 'completed');

  return (
    <div className="restaurant-view">
      <div className="restaurant-header">
        <div className="restaurant-title">
          <h1>Restaurant View</h1>
        </div>
      </div>

      <div className="order-queues">
        {/* Pending Orders */}
        <div className="order-section">
          <h2>Pending Orders ({pendingOrders.length})</h2>
          {pendingOrders.length === 0 ? (
            <div className="no-orders">
              <p>No pending orders</p>
            </div>
          ) : (
            <div className="order-list">
              {pendingOrders.map(order => (
                <div key={order.id} className="order-card pending">
                  <div className="order-header">
                    <div className="order-info">
                      <h3>{order.orderNumber}</h3>
                      <p className="customer-name">{order.customerName}</p>
                      <p className="order-time">
                        {formatDate(order.timestamp)} at {formatTime(order.timestamp)}
                      </p>
                    </div>
                    <div className="order-total">
                      ${order.totalPrice.toFixed(2)}
                    </div>
                  </div>
                  
                  <div className="order-items">
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <span className="item-quantity">{item.quantity}x</span>
                        <span className="item-name">{item.name}</span>
                        <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="order-actions">
                    <button 
                      className="complete-button"
                      onClick={() => handleStatusChange(order.id, 'completed')}
                    >
                      Mark Complete
                    </button>
                    <button 
                      className="remove-button"
                      onClick={() => handleRemoveOrder(order.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Orders */}
        <div className="order-section">
          <h2>Completed Orders ({completedOrders.length})</h2>
          {completedOrders.length === 0 ? (
            <div className="no-orders">
              <p>No completed orders</p>
            </div>
          ) : (
            <div className="order-list">
              {completedOrders.slice(0, 10).map(order => (
                <div key={order.id} className="order-card completed">
                  <div className="order-header">
                    <div className="order-info">
                      <h3>{order.orderNumber}</h3>
                      <p className="customer-name">{order.customerName}</p>
                      <p className="order-time">
                        {formatDate(order.timestamp)} at {formatTime(order.timestamp)}
                      </p>
                    </div>
                    <div className="order-total">
                      ${order.totalPrice.toFixed(2)}
                    </div>
                  </div>
                  
                  <div className="order-items">
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <span className="item-quantity">{item.quantity}x</span>
                        <span className="item-name">{item.name}</span>
                        <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantView;

