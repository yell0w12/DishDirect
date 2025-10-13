import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBag } from '../context/BagContext';
import { useOrders } from '../context/OrderContext';

const PaymentScreen = () => {
  const { items: orderItems, removeItem, updateQuantity, getTotalPrice, clearBag } = useBag();
  const { addOrder } = useOrders();
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    name: '',
    email: ''
  });
  const navigate = useNavigate();


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!paymentInfo.cardNumber || !paymentInfo.expiryDate || !paymentInfo.cvv || !paymentInfo.name || !paymentInfo.email) {
      alert('Please fill in all payment fields');
      return;
    }

    // Add order to the system
    const totalPrice = getTotalPrice();
    addOrder(paymentInfo.name, orderItems, totalPrice);
    
    // Clear the bag and redirect to thank you screen
    clearBag();
    navigate('/thank-you');
  };

  const handleRemoveItem = (itemId) => {
    removeItem(itemId);
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    updateQuantity(itemId, newQuantity);
  };

  if (orderItems.length === 0) {
    return (
      <div className="text-center">
        <h2>Your bag is empty</h2>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Back to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="payment-screen">
      <button 
        className="back-button"
        onClick={() => navigate('/')}
      >
        ← Back to Menu
      </button>

      <div className="grid grid-2" style={{ gap: '40px', alignItems: 'start' }}>
        {/* Order Summary */}
        <div className="card p-4">
          <h2 className="mb-4">Order Summary</h2>
          {orderItems.map(item => (
            <div key={item.id} style={{ 
              padding: '15px 0',
              borderBottom: '1px solid #eee'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                marginBottom: '10px'
              }}>
                <div style={{ flex: 1 }}>
                  <h4>{item.name}</h4>
                  <p style={{ color: '#666', fontSize: '0.9rem' }}>{item.description}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 'bold', color: '#3d6b1f' }}>
                    {Math.ceil(item.price * item.quantity)}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: '#666' }}>
                    {Math.ceil(item.price)} each
                  </p>
                </div>
              </div>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center' 
              }}>
                <div className="quantity-selector" style={{ margin: 0 }}>
                  <button 
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span style={{ 
                    padding: '8px 12px', 
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    minWidth: '40px',
                    textAlign: 'center',
                    display: 'inline-block'
                  }}>
                    {item.quantity}
                  </span>
                  <button 
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                    disabled={item.quantity >= 50}
                  >
                    +
                  </button>
                </div>
                
                <button 
                  onClick={() => handleRemoveItem(item.id)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#dc3545', 
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <div style={{ 
            marginTop: '20px', 
            paddingTop: '20px', 
            borderTop: '2px solid #3d6b1f',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h3>Total:</h3>
            <h3 style={{ color: '#3d6b1f' }}>{Math.ceil(getTotalPrice())}</h3>
          </div>
        </div>

        {/* Payment Form */}
        <div className="payment-form">
          <h2 className="mb-4">Payment Information</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-input"
                value={paymentInfo.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-input"
                value={paymentInfo.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cardNumber">Card Number</label>
              <input
                type="text"
                id="cardNumber"
                name="cardNumber"
                className="form-input"
                placeholder="1234 5678 9012 3456"
                value={paymentInfo.cardNumber}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="expiryDate">Expiry Date</label>
                <input
                  type="text"
                  id="expiryDate"
                  name="expiryDate"
                  className="form-input"
                  placeholder="MM/YY"
                  value={paymentInfo.expiryDate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cvv">CVV</label>
                <input
                  type="text"
                  id="cvv"
                  name="cvv"
                  className="form-input"
                  placeholder="123"
                  value={paymentInfo.cvv}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success" style={{ width: '100%', fontSize: '1.1rem', padding: '15px' }}>
              Complete Order - {Math.ceil(getTotalPrice())}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentScreen;
