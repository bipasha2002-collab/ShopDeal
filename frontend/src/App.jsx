import { Navigate, Route, Routes } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { useAuthContext } from './context/AuthContext.jsx';
import SplashLoader from './components/SplashLoader.jsx';
import AppLayout from './layouts/AppLayout.jsx';

const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage.jsx'));
const ProductsPage = lazy(() => import('./pages/products/ProductsPage.jsx'));
const AddProductPage = lazy(() => import('./pages/products/AddProductPage.jsx'));
const ProductDetailsPage = lazy(() => import('./pages/products/ProductDetailsPage.jsx'));
const AlertsPage = lazy(() => import('./pages/alerts/AlertsPage.jsx'));
const ComparisonPage = lazy(() => import('./pages/comparison/ComparisonPage.jsx'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage.jsx'));

const ProtectedRoute = ({ children }) => {
  const { isAuthed, loading } = useAuthContext();
  if (loading) return <SplashLoader />;
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { isAuthed, loading } = useAuthContext();
  if (loading) return <SplashLoader />;
  if (isAuthed) return <Navigate to="/dashboard" replace />;
  return children;
};

const App = () => (
  <Suspense fallback={<SplashLoader />}> 
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/add" element={<AddProductPage />} />
        <Route path="products/:id" element={<ProductDetailsPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="compare" element={<ComparisonPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </Suspense>
);

export default App;
