import React, { createContext, useContext, useState } from 'react';

const OrderContext = createContext();

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [orderCounter, setOrderCounter] = useState(1);

  const addOrder = (customerName, items, totalPrice) => {
    const newOrder = {
      id: orderCounter,
      orderNumber: `#${orderCounter.toString().padStart(4, '0')}`,
      customerName,
      items,
      totalPrice,
      timestamp: new Date(),
      status: 'pending'
    };
    
    setOrders(prev => [newOrder, ...prev]);
    setOrderCounter(prev => prev + 1);
    
    return newOrder;
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders(prev => 
      prev.map(order => 
        order.id === orderId ? { ...order, status } : order
      )
    );
  };

  const removeOrder = (orderId) => {
    setOrders(prev => prev.filter(order => order.id !== orderId));
  };

  const getRevenueForPeriod = (days) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return orders
      .filter(order => order.timestamp >= cutoffDate && order.status !== 'pending')
      .reduce((total, order) => total + order.totalPrice, 0);
  };

  const getPopularItems = () => {
    const itemCounts = {};
    
    orders.forEach(order => {
      if (order.status !== 'pending') {
        order.items.forEach(item => {
          const key = item.name;
          itemCounts[key] = (itemCounts[key] || 0) + item.quantity;
        });
      }
    });
    
    return Object.entries(itemCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  };

  const value = {
    orders,
    addOrder,
    updateOrderStatus,
    removeOrder,
    getRevenueForPeriod,
    getPopularItems
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};

