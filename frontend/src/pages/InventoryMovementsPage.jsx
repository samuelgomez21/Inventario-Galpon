import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../services/api';
import Layout from '../components/Layout';
import '../styles/pages.css';

// API calls específicos para movimientos
const API_BASE_URL = 'http://localhost:3000/api';

const apiCall = async (endpoint, method = 'GET', data = null) => {
  const token = localStorage.getItem('session_token');
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };
  if (token) options.headers['Authorization'] = `Bearer ${token}`;
  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }
  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
    return await response.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

function InventoryMovementsPage({ user, onLogout }) {
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [stats, setStats] = useState({ entradas: 0, salidas: 0, ajustes: 0 });
  const navigate = useNavigate();

  // Formulario para nuevo movimiento
  const [formData, setFormData] = useState({
    product_id: '',
    type: 'entrada',
    quantity: '',
    unit_price: '',
    reference: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [movResponse, prodResponse] = await Promise.all([
        apiCall('inventory/movements'),
        apiCall('products')
      ]);

      if (movResponse.success) {
        setMovements(movResponse.data || []);
        // Calcular estadísticas
        const data = movResponse.data || [];
        setStats({
          entradas: data.filter(m => m.type === 'entrada').reduce((sum, m) => sum + m.quantity, 0),
          salidas: data.filter(m => m.type === 'salida').reduce((sum, m) => sum + m.quantity, 0),
          ajustes: data.filter(m => m.type === 'ajuste').length
        });
      }

      if (prodResponse.success) {
        const prods = prodResponse.data?.items || prodResponse.data || [];
        setProducts(prods);
      }
    } catch (err) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onLogout();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Auto-llenar precio si se selecciona producto
    if (name === 'product_id') {
      const product = products.find(p => p.id == value);
      if (product) {
        setFormData(prev => ({
          ...prev,
          [name]: value,
          unit_price: product.purchase_price || product.price || ''
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.product_id || !formData.quantity || formData.quantity <= 0) {
      setError('Selecciona un producto y cantidad válida');
      return;
    }

    try {
      const response = await apiCall('inventory/movements', 'POST', {
        product_id: parseInt(formData.product_id),
        type: formData.type,
        quantity: parseInt(formData.quantity),
        unit_price: parseFloat(formData.unit_price) || 0,
        reference: formData.reference,
        notes: formData.notes
      });

      if (response.success) {
        setShowModal(false);
        setFormData({
          product_id: '',
          type: 'entrada',
          quantity: '',
          unit_price: '',
          reference: '',
          notes: ''
        });
        loadData();
      } else {
        setError(response.message || 'Error al registrar movimiento');
      }
    } catch (err) {
      setError('Error al registrar movimiento');
    }
  };

  // Filtrar movimientos
  const filteredMovements = movements.filter(mov => {
    const matchSearch = !searchTerm ||
      mov.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.notes?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchType = filterType === 'all' || mov.type === filterType;

    const matchDate = !filterDate ||
      new Date(mov.created_at).toISOString().split('T')[0] === filterDate;

    return matchSearch && matchType && matchDate;
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case 'entrada': return '📥';
      case 'salida': return '📤';
      case 'ajuste': return '🔄';
      default: return '📦';
    }
  };

  const getTypeClass = (type) => {
    switch (type) {
      case 'entrada': return 'type-entrada';
      case 'salida': return 'type-salida';
      case 'ajuste': return 'type-ajuste';
      default: return '';
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isAdmin = user?.role === 'admin';

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="movements-page">
        {/* Header con estadísticas */}
        <div className="page-header-enhanced">
          <div className="header-info">
            <h1>📊 Control de Inventario</h1>
            <p>Registro de entradas, salidas y ajustes de productos</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)}>
              <span className="btn-icon">➕</span>
              Registrar Movimiento
            </button>
          )}
        </div>

        {/* Estadísticas */}
        <div className="stats-row">
          <div className="stat-card stat-entrada">
            <div className="stat-icon">📥</div>
            <div className="stat-info">
              <span className="stat-value">{stats.entradas.toLocaleString()}</span>
              <span className="stat-label">Unidades Ingresadas</span>
            </div>
          </div>
          <div className="stat-card stat-salida">
            <div className="stat-icon">📤</div>
            <div className="stat-info">
              <span className="stat-value">{stats.salidas.toLocaleString()}</span>
              <span className="stat-label">Unidades Egresadas</span>
            </div>
          </div>
          <div className="stat-card stat-ajuste">
            <div className="stat-icon">🔄</div>
            <div className="stat-info">
              <span className="stat-value">{stats.ajustes}</span>
              <span className="stat-label">Ajustes Realizados</span>
            </div>
          </div>
          <div className="stat-card stat-total">
            <div className="stat-icon">📈</div>
            <div className="stat-info">
              <span className="stat-value">{movements.length}</span>
              <span className="stat-label">Total Movimientos</span>
            </div>
          </div>
        </div>

        {/* Barra de búsqueda y filtros */}
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar por producto, referencia o notas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>✕</button>
            )}
          </div>
          <div className="filter-group">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todos los tipos</option>
              <option value="entrada">📥 Entradas</option>
              <option value="salida">📤 Salidas</option>
              <option value="ajuste">🔄 Ajustes</option>
            </select>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="filter-date"
            />
            {filterDate && (
              <button className="btn btn-sm btn-outline" onClick={() => setFilterDate('')}>
                Limpiar fecha
              </button>
            )}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Tabla de movimientos */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando movimientos...</p>
          </div>
        ) : filteredMovements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No hay movimientos registrados</h3>
            <p>Registra entradas y salidas para llevar el control de tu inventario</p>
            {isAdmin && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                Registrar primer movimiento
              </button>
            )}
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table movements-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Stock Anterior</th>
                  <th>Stock Nuevo</th>
                  <th>Precio Unit.</th>
                  <th>Total</th>
                  <th>Referencia</th>
                  <th>Usuario</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovements.map((mov) => (
                  <tr key={mov.id} className={getTypeClass(mov.type)}>
                    <td className="date-cell">{formatDate(mov.created_at)}</td>
                    <td>
                      <span className={`type-badge ${mov.type}`}>
                        {getTypeIcon(mov.type)} {mov.type.charAt(0).toUpperCase() + mov.type.slice(1)}
                      </span>
                    </td>
                    <td className="product-cell">
                      <strong>{mov.product_name || `Producto #${mov.product_id}`}</strong>
                      <small>{mov.product_code}</small>
                    </td>
                    <td className="quantity-cell">
                      <span className={`quantity ${mov.type === 'salida' ? 'negative' : 'positive'}`}>
                        {mov.type === 'salida' ? '-' : '+'}{mov.quantity}
                      </span>
                    </td>
                    <td>{mov.previous_stock}</td>
                    <td>
                      <strong>{mov.new_stock}</strong>
                    </td>
                    <td>${(mov.unit_price || 0).toLocaleString()}</td>
                    <td className="total-cell">
                      <strong>${(mov.total_price || 0).toLocaleString()}</strong>
                    </td>
                    <td>{mov.reference || '-'}</td>
                    <td>{mov.user_name || 'Sistema'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal para nuevo movimiento */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content modal-lg" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>📦 Registrar Movimiento de Inventario</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-error">{error}</div>}

                  <div className="form-row">
                    <div className="form-group">
                      <label>Tipo de Movimiento *</label>
                      <div className="type-selector">
                        <label className={`type-option ${formData.type === 'entrada' ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name="type"
                            value="entrada"
                            checked={formData.type === 'entrada'}
                            onChange={handleInputChange}
                          />
                          <span className="type-icon">📥</span>
                          <span className="type-label">Entrada</span>
                          <span className="type-desc">Ingreso de productos</span>
                        </label>
                        <label className={`type-option ${formData.type === 'salida' ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name="type"
                            value="salida"
                            checked={formData.type === 'salida'}
                            onChange={handleInputChange}
                          />
                          <span className="type-icon">📤</span>
                          <span className="type-label">Salida</span>
                          <span className="type-desc">Egreso de productos</span>
                        </label>
                        <label className={`type-option ${formData.type === 'ajuste' ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name="type"
                            value="ajuste"
                            checked={formData.type === 'ajuste'}
                            onChange={handleInputChange}
                          />
                          <span className="type-icon">🔄</span>
                          <span className="type-label">Ajuste</span>
                          <span className="type-desc">Corrección de stock</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group flex-2">
                      <label>Producto *</label>
                      <select
                        name="product_id"
                        value={formData.product_id}
                        onChange={handleInputChange}
                        required
                        className="form-control"
                      >
                        <option value="">Seleccionar producto...</option>
                        {products.map(prod => (
                          <option key={prod.id} value={prod.id}>
                            {prod.code} - {prod.name} (Stock: {prod.stock})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Cantidad *</label>
                      <input
                        type="number"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleInputChange}
                        min="1"
                        required
                        className="form-control"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Precio Unitario</label>
                      <input
                        type="number"
                        name="unit_price"
                        value={formData.unit_price}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        className="form-control"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="form-group">
                      <label>Referencia / Factura</label>
                      <input
                        type="text"
                        name="reference"
                        value={formData.reference}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Ej: FAC-001, OC-123"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Notas / Observaciones</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      className="form-control"
                      rows="3"
                      placeholder="Describe el motivo del movimiento..."
                    ></textarea>
                  </div>

                  {/* Preview */}
                  {formData.product_id && formData.quantity && (
                    <div className="movement-preview">
                      <h4>📋 Resumen del movimiento</h4>
                      <div className="preview-content">
                        <div className="preview-item">
                          <span>Tipo:</span>
                          <strong>{formData.type.charAt(0).toUpperCase() + formData.type.slice(1)}</strong>
                        </div>
                        <div className="preview-item">
                          <span>Producto:</span>
                          <strong>{products.find(p => p.id == formData.product_id)?.name}</strong>
                        </div>
                        <div className="preview-item">
                          <span>Cantidad:</span>
                          <strong>{formData.type === 'salida' ? '-' : '+'}{formData.quantity}</strong>
                        </div>
                        {formData.unit_price && (
                          <div className="preview-item">
                            <span>Total estimado:</span>
                            <strong>${(formData.quantity * formData.unit_price).toLocaleString()}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <span className="btn-icon">💾</span>
                    Registrar Movimiento
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default InventoryMovementsPage;

