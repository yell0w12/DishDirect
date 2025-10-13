import React from 'react';
import { useNavigate } from 'react-router-dom';

const ThankYouScreen = () => {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/');
  };

  return (
    <div className="thank-you-screen">
      <div className="thank-you-content">
        <div className="thank-you-icon">✅</div>
        <h1>Thank You!</h1>
        <p>Your order has been placed successfully.</p>
        <p>We'll prepare your meal and have it ready for pickup soon!</p>
        
        <button 
          className="close-button"
          onClick={handleClose}
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ThankYouScreen;

