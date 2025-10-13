import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BagProvider, useBag } from '../../context/BagContext';
import { menuData } from '../../data/menuData';

// Test component that uses the bag context
const TestComponent = ({ item, quantity = 1 }) => {
  const { addItem, items, getItemQuantity, getTotalItems } = useBag();
  
  return (
    <div>
      <button onClick={() => addItem(item, quantity)} data-testid="add-to-bag">
        Add to Bag
      </button>
      <div data-testid="total-items">{getTotalItems()}</div>
      <div data-testid="item-quantity">{getItemQuantity(item.id)}</div>
      <div data-testid="bag-items">{JSON.stringify(items)}</div>
    </div>
  );
};

// Helper function to render with bag context
const renderWithBagContext = (component) => {
  return render(
    <BagProvider>
      {component}
    </BagProvider>
  );
};

describe('Bag Context Tests', () => {
  const testItem = menuData.appetizers[0]; // Egg Rolls - $9.00

  beforeEach(() => {
    // Reset any state between tests
    jest.clearAllMocks();
  });

  describe('Test 1: Add item to bag and verify correct quantity', () => {
    test('should add item to bag and show correct quantity', async () => {
      renderWithBagContext(<TestComponent item={testItem} />);
      
      // Initially bag should be empty
      expect(screen.getByTestId('total-items')).toHaveTextContent('0');
      expect(screen.getByTestId('item-quantity')).toHaveTextContent('0');
      
      // Add item to bag
      fireEvent.click(screen.getByTestId('add-to-bag'));
      
      // Wait for state update
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('1');
        expect(screen.getByTestId('item-quantity')).toHaveTextContent('1');
      });
      
      // Verify item is in bag with correct data
      const bagItems = JSON.parse(screen.getByTestId('bag-items').textContent);
      expect(bagItems).toHaveLength(1);
      expect(bagItems[0]).toMatchObject({
        id: testItem.id,
        name: testItem.name,
        price: testItem.price,
        quantity: 1
      });
    });

    test('should add multiple quantities of same item', async () => {
      renderWithBagContext(<TestComponent item={testItem} quantity={3} />);
      
      // Add 3 of the same item
      fireEvent.click(screen.getByTestId('add-to-bag'));
      
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('3');
        expect(screen.getByTestId('item-quantity')).toHaveTextContent('3');
      });
    });
  });

  describe('Test 2: Add same item twice and verify quantity increments', () => {
    test('should increment quantity when adding same item twice', async () => {
      renderWithBagContext(<TestComponent item={testItem} />);
      
      // Add item first time
      fireEvent.click(screen.getByTestId('add-to-bag'));
      
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('1');
        expect(screen.getByTestId('item-quantity')).toHaveTextContent('1');
      });
      
      // Add same item second time
      fireEvent.click(screen.getByTestId('add-to-bag'));
      
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('2');
        expect(screen.getByTestId('item-quantity')).toHaveTextContent('2');
      });
      
      // Verify only one item entry exists with quantity 2
      const bagItems = JSON.parse(screen.getByTestId('bag-items').textContent);
      expect(bagItems).toHaveLength(1);
      expect(bagItems[0].quantity).toBe(2);
    });

    test('should handle multiple additions of same item with different quantities', async () => {
      const TestComponentMultiple = () => {
        const { addItem, items, getItemQuantity, getTotalItems } = useBag();
        
        return (
          <div>
            <button onClick={() => addItem(testItem, 2)} data-testid="add-two">
              Add 2
            </button>
            <button onClick={() => addItem(testItem, 3)} data-testid="add-three">
              Add 3
            </button>
            <div data-testid="total-items">{getTotalItems()}</div>
            <div data-testid="item-quantity">{getItemQuantity(testItem.id)}</div>
          </div>
        );
      };

      renderWithBagContext(<TestComponentMultiple />);
      
      // Add 2 items
      fireEvent.click(screen.getByTestId('add-two'));
      
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('2');
        expect(screen.getByTestId('item-quantity')).toHaveTextContent('2');
      });
      
      // Add 3 more of same item
      fireEvent.click(screen.getByTestId('add-three'));
      
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('5');
        expect(screen.getByTestId('item-quantity')).toHaveTextContent('5');
      });
    });
  });

  describe('Bag limit enforcement', () => {
    test('should enforce 50 item limit', async () => {
      const TestComponentLimit = () => {
        const { addItem, items, getTotalItems, error } = useBag();
        
        return (
          <div>
            <button onClick={() => addItem(testItem, 51)} data-testid="add-over-limit">
              Add 51 (over limit)
            </button>
            <div data-testid="total-items">{getTotalItems()}</div>
            <div data-testid="error">{error}</div>
          </div>
        );
      };

      renderWithBagContext(<TestComponentLimit />);
      
      // Try to add 51 items (over the 50 limit)
      fireEvent.click(screen.getByTestId('add-over-limit'));
      
      await waitFor(() => {
        expect(screen.getByTestId('total-items')).toHaveTextContent('0');
        expect(screen.getByTestId('error')).toHaveTextContent(/Cannot add 51 items/);
      });
    });
  });
});


