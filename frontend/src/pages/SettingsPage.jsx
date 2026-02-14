import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getSettings } from '../services/api';
import Layout from '../components/Layout';
import '../styles/pages.css';

function SettingsPage({ user, onLogout }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await getSettings();
      if (response.success) {
        setSettings(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al cargar configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onLogout();
    navigate('/login');
  };

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="settings-page">
        <div className="page-header">
          <h1>⚙️ Configuración</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading">Cargando configuración...</div>
        ) : !settings ? (
          <div className="empty-state">
            <p>No se pudo cargar la configuración</p>
          </div>
        ) : (
          <div className="settings-grid">
            <div className="settings-card">
              <h3>🏪 Información de la Empresa</h3>
              <div className="settings-form">
                <div className="form-group">
                  <label>Nombre de la Empresa</label>
                  <input type="text" value={settings.company_name || ''} readOnly className="form-control" />
                </div>
                <div className="form-group">
                  <label>Dirección</label>
                  <input type="text" value={settings.address || ''} readOnly className="form-control" />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input type="text" value={settings.phone || ''} readOnly className="form-control" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={settings.email || ''} readOnly className="form-control" />
                </div>
              </div>
            </div>

            <div className="settings-card">
              <h3>💰 Configuración Financiera</h3>
              <div className="settings-form">
                <div className="form-group">
                  <label>Moneda</label>
                  <input type="text" value={settings.currency || 'COP'} readOnly className="form-control" />
                </div>
                <div className="form-group">
                  <label>Tasa de Impuesto (%)</label>
                  <input type="number" value={settings.tax_rate || 19} readOnly className="form-control" />
                </div>
              </div>
            </div>

            <div className="settings-card">
              <h3>📦 Configuración de Inventario</h3>
              <div className="settings-form">
                <div className="form-group">
                  <label>Alerta de Stock Bajo</label>
                  <input type="number" value={settings.low_stock_alert || 15} readOnly className="form-control" />
                </div>
              </div>
            </div>

            <div className="settings-card">
              <h3>👤 Mi Cuenta</h3>
              <div className="user-info-card">
                <p><strong>Nombre:</strong> {user?.name}</p>
                <p><strong>Email:</strong> {user?.email}</p>
                <p><strong>Rol:</strong> {user?.role_name || user?.role}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default SettingsPage;

