import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/layout.css';

function Layout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  // Función para verificar permisos
  const hasPermission = (permission) => {
    if (!user?.permissions) return false;
    return user.permissions.includes(permission);
  };

  // Verificar si el usuario es admin
  const isAdmin = user?.role === 'admin';

  // Función para verificar si una ruta está activa
  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      <nav className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>🏪 El Galpón</h2>
          <button
            className="toggle-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <ul className="nav-menu">
          {/* Dashboard - siempre visible */}
          <li>
            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
              <span className="icon">📊</span>
              <span className="label">Dashboard</span>
            </Link>
          </li>

          {/* Productos - requiere products.view */}
          {hasPermission('products.view') && (
            <li>
              <Link to="/products" className={`nav-link ${isActive('/products') ? 'active' : ''}`}>
                <span className="icon">📦</span>
                <span className="label">Productos</span>
              </Link>
            </li>
          )}

          {/* Movimientos de Inventario - nuevo módulo */}
          {hasPermission('products.view') && (
            <li>
              <Link to="/inventory-movements" className={`nav-link ${isActive('/inventory-movements') ? 'active' : ''}`}>
                <span className="icon">📊</span>
                <span className="label">Entrada/Salida</span>
              </Link>
            </li>
          )}

          {/* Categorías - requiere categories.view */}
          {hasPermission('categories.view') && (
            <li>
              <Link to="/categories" className={`nav-link ${isActive('/categories') ? 'active' : ''}`}>
                <span className="icon">🏷️</span>
                <span className="label">Categorías</span>
              </Link>
            </li>
          )}

          {/* Proveedores - requiere suppliers.view */}
          {hasPermission('suppliers.view') && (
            <li>
              <Link to="/suppliers" className={`nav-link ${isActive('/suppliers') ? 'active' : ''}`}>
                <span className="icon">🚚</span>
                <span className="label">Proveedores</span>
              </Link>
            </li>
          )}

          {/* Cotizaciones - requiere quotations.view o admin */}
          {(isAdmin || hasPermission('quotations.view')) && (
            <li>
              <Link to="/quotations" className={`nav-link ${isActive('/quotations') ? 'active' : ''}`}>
                <span className="icon">💰</span>
                <span className="label">Cotizaciones</span>
              </Link>
            </li>
          )}

          {/* Configuración - solo admin */}
          {(isAdmin || hasPermission('settings.view')) && (
            <li>
              <Link to="/settings" className={`nav-link ${isActive('/settings') ? 'active' : ''}`}>
                <span className="icon">⚙️</span>
                <span className="label">Configuración</span>
              </Link>
            </li>
          )}

          {/* Usuarios - solo admin */}
          {isAdmin && (
            <li>
              <Link to="/users" className={`nav-link ${isActive('/users') ? 'active' : ''}`}>
                <span className="icon">👥</span>
                <span className="label">Usuarios</span>
              </Link>
            </li>
          )}
        </ul>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="user-details">
              <p className="user-name">{user?.name || 'Usuario'}</p>
              <p className="user-role">{user?.role_name || user?.role || 'Sin rol'}</p>
            </div>
          </div>
          <button className="btn btn-logout" onClick={onLogout}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </nav>

      <main className="main-content">
        <div className="top-bar">
          <h1>El Galpón</h1>
          <div className="top-bar-actions">
            <span className="user-greeting">
              Hola, {user?.name}! 👋
              <span className="user-badge">{user?.role_name || user?.role}</span>
            </span>
          </div>
        </div>
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;

