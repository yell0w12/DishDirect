import React, { createContext, useContext, useReducer } from 'react';

const BagContext = createContext();

const BAG_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_BAG: 'CLEAR_BAG'
};

const MAX_BAG_ITEMS = 50;

const bagReducer = (state, action) => {
  switch (action.type) {
    case BAG_ACTIONS.ADD_ITEM: {
      const { item, quantity = 1 } = action.payload;
      const existingItemIndex = state.items.findIndex(bagItem => bagItem.id === item.id);
      
      // Check if adding this quantity would exceed the 50 item limit
      const currentTotalItems = state.items.reduce((total, bagItem) => total + bagItem.quantity, 0);
      if (currentTotalItems + quantity > MAX_BAG_ITEMS) {
        return {
          ...state,
          error: `Cannot add ${quantity} items. Bag can only hold ${MAX_BAG_ITEMS} items total.`
        };
      }

      if (existingItemIndex >= 0) {
        // Item already exists, update quantity
        const newItems = [...state.items];
        const newQuantity = newItems[existingItemIndex].quantity + quantity;
        
        if (newQuantity > MAX_BAG_ITEMS) {
          return {
            ...state,
            error: `Cannot add ${quantity} more. This would exceed the ${MAX_BAG_ITEMS} item limit.`
          };
        }
        
        newItems[existingItemIndex].quantity = newQuantity;
        return {
          ...state,
          items: newItems,
          error: null
        };
      } else {
        // New item
        return {
          ...state,
          items: [...state.items, { ...item, quantity }],
          error: null
        };
      }
    }
    
    case BAG_ACTIONS.REMOVE_ITEM: {
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload.itemId),
        error: null
      };
    }
    
    case BAG_ACTIONS.UPDATE_QUANTITY: {
      const { itemId, quantity } = action.payload;
      
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(item => item.id !== itemId),
          error: null
        };
      }
      
      // Check if updating quantity would exceed the 50 item limit
      const currentTotalItems = state.items.reduce((total, bagItem) => 
        total + (bagItem.id === itemId ? 0 : bagItem.quantity), 0);
      
      if (currentTotalItems + quantity > MAX_BAG_ITEMS) {
        return {
          ...state,
          error: `Cannot set quantity to ${quantity}. Bag can only hold ${MAX_BAG_ITEMS} items total.`
        };
      }
      
      return {
        ...state,
        items: state.items.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        ),
        error: null
      };
    }
    
    case BAG_ACTIONS.CLEAR_BAG: {
      return {
        ...state,
        items: [],
        error: null
      };
    }
    
    default:
      return state;
  }
};

export const BagProvider = ({ children }) => {
  const [state, dispatch] = useReducer(bagReducer, {
    items: [],
    error: null
  });

  const addItem = (item, quantity = 1) => {
    dispatch({ type: BAG_ACTIONS.ADD_ITEM, payload: { item, quantity } });
  };

  const removeItem = (itemId) => {
    dispatch({ type: BAG_ACTIONS.REMOVE_ITEM, payload: { itemId } });
  };

  const updateQuantity = (itemId, quantity) => {
    dispatch({ type: BAG_ACTIONS.UPDATE_QUANTITY, payload: { itemId, quantity } });
  };

  const clearBag = () => {
    dispatch({ type: BAG_ACTIONS.CLEAR_BAG });
  };

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getItemQuantity = (itemId) => {
    const item = state.items.find(item => item.id === itemId);
    return item ? item.quantity : 0;
  };

  const value = {
    items: state.items,
    error: state.error,
    addItem,
    removeItem,
    updateQuantity,
    clearBag,
    getTotalItems,
    getTotalPrice,
    getItemQuantity
  };

  return (
    <BagContext.Provider value={value}>
      {children}
    </BagContext.Provider>
  );
};

export const useBag = () => {
  const context = useContext(BagContext);
  if (!context) {
    throw new Error('useBag must be used within a BagProvider');
  }
  return context;
};

