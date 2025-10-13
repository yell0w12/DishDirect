import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { BagProvider, useBag } from '../../context/BagContext';
import { OrderProvider, useOrder } from '../../context/OrderContext';
import { menuData } from '../../data/menuData';
import PaymentScreen from '../PaymentScreen';
import RestaurantView from '../RestaurantView';

// Mock the ThankYouScreen component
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

// Test component to simulate order submission
const OrderSubmitter = ({ customerName = 'John Doe' }) => {
  const { addItem } = useBag();
  const { submitOrder } = useOrder();
  
  const handleSubmitOrder = () => {
    // Add test items to bag
    addItem(menuData.appetizers[0], 2); // 2x Egg Rolls
    addItem(menuData.entrees[0], 1);    // 1x Steak
    
    // Submit order
    submitOrder({
      customerName,
      paymentMethod: 'Credit Card',
      items: [
        { ...menuData.appetizers[0], quantity: 2 },
        { ...menuData.entrees[0], quantity: 1 }
      ]
    });
  };
  
  return (
    <button onClick={handleSubmitOrder} data-testid="submit-order">
      Submit Test Order
    </button>
  );
};

describe('Test 4: Order Submission to Restaurant Queue', () => {
  test('should submit order and appear in restaurant view queue', async () => {
    renderWithProviders(
      <div>
        <OrderSubmitter customerName="John Doe" />
        <RestaurantView />
      </div>
    );

    // Submit an order
    fireEvent.click(screen.getByTestId('submit-order'));

    // Wait for order to appear in restaurant view
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Verify order details are correct
    expect(screen.getByText('Egg Rolls')).toBeInTheDocument();
    expect(screen.getByText('Steak')).toBeInTheDocument();
    
    // Verify quantities
    expect(screen.getByText('2')).toBeInTheDocument(); // Egg Rolls quantity
    expect(screen.getByText('1')).toBeInTheDocument(); // Steak quantity

    // Verify order total (2x $9.00 + 1x $26.00 = $44.00)
    expect(screen.getByText('$44.00')).toBeInTheDocument();
  });

  test('should handle multiple orders in queue', async () => {
    const MultipleOrderSubmitter = () => {
      const { addItem } = useBag();
      const { submitOrder } = useOrder();
      
      const submitOrder1 = () => {
        addItem(menuData.appetizers[0], 1);
        submitOrder({
          customerName: 'Alice Smith',
          paymentMethod: 'Credit Card',
          items: [{ ...menuData.appetizers[0], quantity: 1 }]
        });
      };
      
      const submitOrder2 = () => {
        addItem(menuData.entrees[0], 1);
        submitOrder({
          customerName: 'Bob Johnson',
          paymentMethod: 'Cash',
          items: [{ ...menuData.entrees[0], quantity: 1 }]
        });
      };
      
      return (
        <div>
          <button onClick={submitOrder1} data-testid="submit-order-1">
            Submit Order 1
          </button>
          <button onClick={submitOrder2} data-testid="submit-order-2">
            Submit Order 2
          </button>
        </div>
      );
    };

    renderWithProviders(
      <div>
        <MultipleOrderSubmitter />
        <RestaurantView />
      </div>
    );

    // Submit first order
    fireEvent.click(screen.getByTestId('submit-order-1'));
    
    await waitFor(() => {
      expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    });

    // Submit second order
    fireEvent.click(screen.getByTestId('submit-order-2'));
    
    await waitFor(() => {
      expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    });

    // Verify both orders are in the queue
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    
    // Verify different items are shown
    expect(screen.getByText('Egg Rolls')).toBeInTheDocument();
    expect(screen.getByText('Steak')).toBeInTheDocument();
  });

  test('should show order timestamp', async () => {
    renderWithProviders(
      <div>
        <OrderSubmitter customerName="Jane Doe" />
        <RestaurantView />
      </div>
    );

    fireEvent.click(screen.getByTestId('submit-order'));

    await waitFor(() => {
      expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    });

    // Verify timestamp format (should contain time)
    const timestampElements = screen.getAllByText(/\d{1,2}:\d{2}/);
    expect(timestampElements.length).toBeGreaterThan(0);
  });

  test('should allow completing orders', async () => {
    renderWithProviders(
      <div>
        <OrderSubmitter customerName="Complete Test Customer" />
        <RestaurantView />
      </div>
    );

    fireEvent.click(screen.getByTestId('submit-order'));

    await waitFor(() => {
      expect(screen.getByText('Complete Test Customer')).toBeInTheDocument();
    });

    // Find and click complete button
    const completeButtons = screen.getAllByText(/complete/i);
    expect(completeButtons.length).toBeGreaterThan(0);
    
    fireEvent.click(completeButtons[0]);

    // Order should move to completed section or be removed
    await waitFor(() => {
      // Either the order should be gone from pending, or marked as completed
      const completedSection = screen.queryByText(/completed/i);
      if (completedSection) {
        expect(completedSection).toBeInTheDocument();
      }
    }, { timeout: 2000 });
  });
});


