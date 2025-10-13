import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { BagProvider } from './context/BagContext';
import { OrderProvider } from './context/OrderContext';
import Header from './components/Header';
import MenuBrowse from './components/MenuBrowse';
import ItemDetail from './components/ItemDetail';
import PaymentScreen from './components/PaymentScreen';
import RestaurantView from './components/RestaurantView';
import OwnerView from './components/OwnerView';
import ThankYouScreen from './components/ThankYouScreen';
import './App.css';

function App() {
  return (
    <BagProvider>
      <OrderProvider>
        <Router>
          <div className="App">
            <Header />
            
            <main className="app-main">
              <div className="container">
                <Routes>
                  <Route path="/" element={<MenuBrowse />} />
                  <Route path="/item/:id" element={<ItemDetail />} />
                  <Route path="/payment" element={<PaymentScreen />} />
                  <Route path="/restaurant-view" element={<RestaurantView />} />
                  <Route path="/owner-view" element={<OwnerView />} />
                  <Route path="/thank-you" element={<ThankYouScreen />} />
                </Routes>
              </div>
            </main>
          </div>
        </Router>
      </OrderProvider>
    </BagProvider>
  );
}

export default App;
