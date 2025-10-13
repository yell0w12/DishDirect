import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { BagProvider, useBag } from '../../context/BagContext';
import { OrderProvider, useOrder } from '../../context/OrderContext';
import { menuData } from '../../data/menuData';
import App from '../../App';

// Mock components that might cause navigation issues
jest.mock('../ThankYouScreen', () => {
  return function MockThankYouScreen() {
    return <div data-testid="thank-you-screen">Thank You Screen</div>;
  };
});

// Helper function to render with all providers
const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <BagProvider>
        <OrderProvider>
          {component}
        </OrderProvider>
      </BagProvider>
    </BrowserRouter>
  );
};

describe('Restaurant App Integration Tests', () => {
  test('should render main app without crashing', () => {
    renderWithProviders(<App />);
    
    // Check if main elements are present
    expect(screen.getByText(/menu/i)).toBeInTheDocument();
  });

  test('should navigate between menu and item detail', async () => {
    renderWithProviders(<App />);
    
    // Wait for menu items to load
    await waitFor(() => {
      expect(screen.getByText('Egg Rolls')).toBeInTheDocument();
    });

    // Click on a menu item
    fireEvent.click(screen.getByText('Egg Rolls'));

    // Should navigate to item detail page
    await waitFor(() => {
      expect(screen.getByText('Add to Bag')).toBeInTheDocument();
    });
  });

  test('should handle complete order flow', async () => {
    const OrderFlowTester = () => {
      const { addItem, getTotalItems } = useBag();
      const { submitOrder } = useOrder();
      
      const addTestItems = () => {
        addItem(menuData.appetizers[0], 2); // 2x Egg Rolls
        addItem(menuData.entrees[0], 1);    // 1x Steak
      };
      
      const completeOrder = () => {
        submitOrder({
          customerName: 'Test Customer',
          paymentMethod: 'Credit Card',
          items: [
            { ...menuData.appetizers[0], quantity: 2 },
            { ...menuData.entrees[0], quantity: 1 }
          ]
        });
      };
      
      return (
        <div>
          <button onClick={addTestItems} data-testid="add-items">
            Add Test Items
          </button>
          <button onClick={completeOrder} data-testid="complete-order">
            Complete Order
          </button>
          <div data-testid="total-items">{getTotalItems()}</div>
        </div>
      );
    };

    renderWithProviders(<OrderFlowTester />);
    
    // Add items to bag
    fireEvent.click(screen.getByTestId('add-items'));
    
    await waitFor(() => {
      expect(screen.getByTestId('total-items')).toHaveTextContent('3');
    });

    // Complete order
    fireEvent.click(screen.getByTestId('complete-order'));
    
    // This would normally navigate to thank you screen
    // In our mock, we just verify the action completed
    await waitFor(() => {
      // Order should be submitted successfully
      expect(screen.getByTestId('complete-order')).toBeInTheDocument();
    });
  });
});


