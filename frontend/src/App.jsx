import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import VerifyPage from './pages/VerifyPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import SuppliersPage from './pages/SuppliersPage';
import QuotationsPage from './pages/QuotationsPage';
import SettingsPage from './pages/SettingsPage';
import InventoryMovementsPage from './pages/InventoryMovementsPage';
import UsersPage from './pages/UsersPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay token en localStorage
    const token = localStorage.getItem('session_token');
    if (token) {
      setIsAuthenticated(true);
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('session_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('session_token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {!isAuthenticated ? (
          <>
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="/verify" element={<VerifyPage onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </>
        ) : (
          <>
            <Route path="/dashboard" element={<DashboardPage user={user} onLogout={handleLogout} />} />
            <Route path="/products" element={<ProductsPage user={user} onLogout={handleLogout} />} />
            <Route path="/categories" element={<CategoriesPage user={user} onLogout={handleLogout} />} />
            <Route path="/suppliers" element={<SuppliersPage user={user} onLogout={handleLogout} />} />
            <Route path="/quotations" element={<QuotationsPage user={user} onLogout={handleLogout} />} />
            <Route path="/settings" element={<SettingsPage user={user} onLogout={handleLogout} />} />
            <Route path="/inventory-movements" element={<InventoryMovementsPage user={user} onLogout={handleLogout} />} />
            <Route path="/users" element={<UsersPage user={user} onLogout={handleLogout} />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </>
        )}
      </Routes>
    </Router>
  );
}

export default App;

