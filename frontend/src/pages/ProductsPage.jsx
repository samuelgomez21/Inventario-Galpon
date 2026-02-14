import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getProducts, getCategories, logout } from '../services/api';
import Layout from '../components/Layout';
import '../styles/pages.css';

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
  if (data && (method === 'POST' || method === 'PUT' || method === 'DELETE')) {
    options.body = JSON.stringify(data);
  }
  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
    return await response.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

function ProductsPage({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStock, setFilterStock] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    category_id: '',
    stock: '',
    stock_min: '10',
    purchase_price: '',
    sale_price: '',
    unit: 'unidad',
    location: ''
  });

  useEffect(() => {
    // Obtener categoría de URL si existe
    const params = new URLSearchParams(location.search);
    const categoryId = params.get('category');
    if (categoryId) {
      setFilterCategory(categoryId);
    }
    loadData();
  }, [location]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [prodResponse, catResponse] = await Promise.all([
        getProducts(),
        getCategories()
      ]);

      if (prodResponse.success) {
        const prods = prodResponse.data?.items || prodResponse.data || [];
        setProducts(prods);
      } else {
        setError(prodResponse.message);
      }

      if (catResponse.success) {
        setCategories(catResponse.data || []);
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.code || !formData.sale_price) {
      setError('Código, nombre y precio de venta son requeridos');
      return;
    }

    try {
      let response;
      const payload = {
        ...formData,
        category_id: parseInt(formData.category_id) || 1,
        stock: parseInt(formData.stock) || 0,
        stock_min: parseInt(formData.stock_min) || 10,
        purchase_price: parseFloat(formData.purchase_price) || 0,
        sale_price: parseFloat(formData.sale_price) || 0
      };

      if (editingProduct) {
        response = await apiCall(`products/${editingProduct.id}`, 'PUT', payload);
      } else {
        response = await apiCall('products', 'POST', payload);
      }

      if (response.success) {
        setSuccess(editingProduct ? 'Producto actualizado' : 'Producto creado');
        setShowModal(false);
        setEditingProduct(null);
        setFormData({
          code: '',
          name: '',
          description: '',
          category_id: '',
          stock: '',
          stock_min: '10',
          purchase_price: '',
          sale_price: '',
          unit: 'unidad',
          location: ''
        });
        loadData();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al guardar producto');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      code: product.code || '',
      name: product.name || '',
      description: product.description || '',
      category_id: product.category_id || '',
      stock: product.stock?.toString() || '',
      stock_min: product.stock_min?.toString() || '10',
      purchase_price: product.purchase_price?.toString() || '',
      sale_price: product.sale_price?.toString() || '',
      unit: product.unit || 'unidad',
      location: product.location || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`¿Eliminar ${product.name}?`)) return;

    try {
      const response = await apiCall(`products/${product.id}`, 'DELETE');
      if (response.success) {
        setSuccess('Producto eliminado');
        loadData();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al eliminar');
    }
  };

  // Filtrar productos
  const filteredProducts = products.filter(p => {
    const matchSearch = !searchTerm ||
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchCategory = filterCategory === 'all' ||
      p.category_id == filterCategory ||
      p.categoryId == filterCategory;

    const matchStock = filterStock === 'all' ||
      (filterStock === 'low' && p.stock <= p.stock_min) ||
      (filterStock === 'ok' && p.stock > p.stock_min) ||
      (filterStock === 'out' && p.stock === 0);

    return matchSearch && matchCategory && matchStock;
  });

  const isAdmin = user?.role === 'admin';
  const canCreate = user?.permissions?.includes('products.create') || isAdmin;
  const canEdit = user?.permissions?.includes('products.edit') || isAdmin;
  const canDelete = user?.permissions?.includes('products.delete') || isAdmin;

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="products-page">
        {/* Header mejorado */}
        <div className="page-header-enhanced">
          <div className="header-info">
            <h1>📦 Inventario de Productos</h1>
            <p>Gestiona todos los productos del almacén</p>
          </div>
          <div className="header-actions">
            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                ⊞
              </button>
              <button
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                ☰
              </button>
            </div>
            {canCreate && (
              <button className="btn btn-primary btn-lg" onClick={() => {
                setEditingProduct(null);
                setFormData({
                  code: '',
                  name: '',
                  description: '',
                  category_id: '',
                  stock: '',
                  stock_min: '10',
                  purchase_price: '',
                  sale_price: '',
                  unit: 'unidad',
                  location: ''
                });
                setShowModal(true);
              }}>
                <span className="btn-icon">➕</span>
                Nuevo Producto
              </button>
            )}
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <span className="stat-value">{products.length}</span>
              <span className="stat-label">Total Productos</span>
            </div>
          </div>
          <div className="stat-card stat-salida">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <span className="stat-value">{products.filter(p => p.stock <= (p.stock_min || p.minStock)).length}</span>
              <span className="stat-label">Bajo Stock</span>
            </div>
          </div>
          <div className="stat-card stat-entrada">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <span className="stat-value">{products.filter(p => p.stock > (p.stock_min || p.minStock)).length}</span>
              <span className="stat-label">Stock OK</span>
            </div>
          </div>
          <div className="stat-card stat-total">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <span className="stat-value">
                ${products.reduce((sum, p) => sum + ((p.sale_price || p.price || 0) * (p.stock || 0)), 0).toLocaleString()}
              </span>
              <span className="stat-label">Valor Total</span>
            </div>
          </div>
        </div>

        {/* Barra de búsqueda y filtros */}
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar por código, nombre o descripción..."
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
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todas las categorías</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            <select
              value={filterStock}
              onChange={(e) => setFilterStock(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todo el stock</option>
              <option value="ok">✅ Stock OK</option>
              <option value="low">⚠️ Stock bajo</option>
              <option value="out">❌ Sin stock</option>
            </select>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Lista de productos */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando productos...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No hay productos</h3>
            <p>{searchTerm ? 'No se encontraron productos con esa búsqueda' : 'Agrega productos al inventario'}</p>
            {canCreate && !searchTerm && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                Agregar primer producto
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div key={product.id} className={`product-card ${product.stock <= (product.stock_min || product.minStock || 5) ? 'low-stock' : ''}`}>
                <div className="product-header">
                  <span className="product-code">{product.code || product.sku}</span>
                  <span className={`stock-badge ${product.stock <= (product.stock_min || product.minStock || 5) ? 'low' : 'ok'}`}>
                    {product.stock <= (product.stock_min || product.minStock || 5) ? '⚠️' : '✅'} {product.stock} uds
                  </span>
                </div>
                <h3 className="product-name">{product.name}</h3>
                <p className="product-category">
                  {categories.find(c => c.id == product.category_id || c.id == product.categoryId)?.name || 'Sin categoría'}
                </p>
                <div className="product-prices">
                  <span className="sale-price">${(product.sale_price || product.price || 0).toLocaleString()}</span>
                  {product.purchase_price && (
                    <span className="purchase-price">Costo: ${product.purchase_price.toLocaleString()}</span>
                  )}
                </div>
                {(canEdit || canDelete) && (
                  <div className="product-actions">
                    {canEdit && (
                      <button className="btn btn-sm btn-outline" onClick={() => handleEdit(product)}>
                        ✏️ Editar
                      </button>
                    )}
                    {canDelete && (
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(product)}>
                        🗑️
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Stock</th>
                  <th>Stock Mín.</th>
                  <th>Precio Compra</th>
                  <th>Precio Venta</th>
                  <th>Ubicación</th>
                  {(canEdit || canDelete) && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className={product.stock <= (product.stock_min || product.minStock || 5) ? 'low-stock-row' : ''}>
                    <td><strong>{product.code || product.sku}</strong></td>
                    <td>{product.name}</td>
                    <td>{categories.find(c => c.id == product.category_id || c.id == product.categoryId)?.name || '-'}</td>
                    <td>
                      <span className={`stock-cell ${product.stock <= (product.stock_min || product.minStock || 5) ? 'low' : 'ok'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td>{product.stock_min || product.minStock || '-'}</td>
                    <td>${(product.purchase_price || 0).toLocaleString()}</td>
                    <td><strong>${(product.sale_price || product.price || 0).toLocaleString()}</strong></td>
                    <td>{product.location || '-'}</td>
                    {(canEdit || canDelete) && (
                      <td className="actions-cell">
                        {canEdit && (
                          <button className="btn btn-sm btn-outline" onClick={() => handleEdit(product)}>✏️</button>
                        )}
                        {canDelete && (
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(product)}>🗑️</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal para crear/editar */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content modal-lg" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingProduct ? '✏️ Editar Producto' : '➕ Nuevo Producto'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-error">{error}</div>}

                  <div className="form-row">
                    <div className="form-group">
                      <label>Código *</label>
                      <input
                        type="text"
                        name="code"
                        value={formData.code}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Ej: PROD-001"
                        required
                      />
                    </div>
                    <div className="form-group flex-2">
                      <label>Nombre *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Nombre del producto"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Descripción</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="form-control"
                      rows="2"
                      placeholder="Descripción del producto"
                    ></textarea>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Categoría</label>
                      <select
                        name="category_id"
                        value={formData.category_id}
                        onChange={handleInputChange}
                        className="form-control"
                      >
                        <option value="">Seleccionar...</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>
                            {cat.icon} {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Unidad</label>
                      <select
                        name="unit"
                        value={formData.unit}
                        onChange={handleInputChange}
                        className="form-control"
                      >
                        <option value="unidad">Unidad</option>
                        <option value="bulto">Bulto</option>
                        <option value="kg">Kilogramo</option>
                        <option value="litro">Litro</option>
                        <option value="caja">Caja</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Ubicación</label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Ej: A-1"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Stock Actual</label>
                      <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleInputChange}
                        className="form-control"
                        min="0"
                        placeholder="0"
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock Mínimo</label>
                      <input
                        type="number"
                        name="stock_min"
                        value={formData.stock_min}
                        onChange={handleInputChange}
                        className="form-control"
                        min="0"
                        placeholder="10"
                      />
                    </div>
                    <div className="form-group">
                      <label>Precio Compra</label>
                      <input
                        type="number"
                        name="purchase_price"
                        value={formData.purchase_price}
                        onChange={handleInputChange}
                        className="form-control"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="form-group">
                      <label>Precio Venta *</label>
                      <input
                        type="number"
                        name="sale_price"
                        value={formData.sale_price}
                        onChange={handleInputChange}
                        className="form-control"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingProduct ? 'Actualizar' : 'Crear Producto'}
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

export default ProductsPage;

