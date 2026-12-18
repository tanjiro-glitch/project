import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import DemoBanner from './components/DemoBanner';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/MarketplacePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import PriceComparisonPage from './pages/PriceComparisonPage';
import EarningsCalculatorPage from './pages/EarningsCalculatorPage';
import GroupBuyPage from './pages/GroupBuyPage';
import AboutHowItWorksPage from './pages/AboutHowItWorksPage';
import ContactSupportPage from './pages/ContactSupportPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import FarmerDashboardPage from './pages/farmer/FarmerDashboardPage';
import ConsumerDashboardPage from './pages/consumer/ConsumerDashboardPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

// Scroll to top upon page navigation
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <Router>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-cream-50 text-slate-800">
              <DemoBanner />
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public Core Pages */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/marketplace" element={<MarketplacePage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/orders/track/:identifier" element={<OrderTrackingPage />} />
                  <Route path="/transparency" element={<PriceComparisonPage />} />
                  <Route path="/calculator" element={<EarningsCalculatorPage />} />
                  <Route path="/group-buy" element={<GroupBuyPage />} />
                  <Route path="/about" element={<AboutHowItWorksPage />} />
                  <Route path="/contact" element={<ContactSupportPage />} />

                  {/* Auth */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Dashboards */}
                  <Route path="/farmer/dashboard" element={<FarmerDashboardPage />} />
                  <Route path="/consumer/dashboard" element={<ConsumerDashboardPage />} />
                  <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
