import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { CartProvider } from './context/CartContext';
import { DataProvider } from './context/DataContext';
import { MainLayout } from './layouts/MainLayout';
import { AdminPage } from './pages/AdminPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuthPage } from './pages/AuthPage';
import { BudgetOptimizerPage } from './pages/BudgetOptimizerPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { ComboBuilderPage } from './pages/ComboBuilderPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { GroupOrderPage } from './pages/GroupOrderPage';
import { HomePage } from './pages/HomePage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { RewardsPage } from './pages/RewardsPage';
import { SmartFinderPage } from './pages/SmartFinderPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <DataProvider>
        <CartProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/smart-finder" element={<SmartFinderPage />} />
                <Route path="/optimizer" element={<BudgetOptimizerPage />} />
                <Route path="/combo-builder" element={<ComboBuilderPage />} />
                <Route path="/group-order" element={<GroupOrderPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/cart" element={<CartCheckoutPage />} />
                <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/rewards" element={<RewardsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </DataProvider>
    </AppProvider>
  );
}
