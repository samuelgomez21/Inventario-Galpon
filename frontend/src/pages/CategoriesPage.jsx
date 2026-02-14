import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getCategories } from '../services/api';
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
  if (data) options.body = JSON.stringify(data);
  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
    return await response.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

function CategoriesPage({ user, onLogout }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '📦',
    color: '#3b82f6'
  });

  const iconOptions = ['📦', '🐕', '🐱', '🐔', '🐄', '💉', '💊', '🏥', '🦠', '🌱', '🌾', '🔧', '🎾', '🧴', '💪', '🥫', '🧪', '🎀', '🏠'];
  const colorOptions = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#6b7280'];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await getCategories();
      if (response.success) {
        setCategories(response.data || []);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al cargar categorías');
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

    if (!formData.name) {
      setError('El nombre es requerido');
      return;
    }

    try {
      let response;
      if (editingCategory) {
        response = await apiCall(`categories/${editingCategory.id}`, 'PUT', formData);
      } else {
        response = await apiCall('categories', 'POST', formData);
      }

      if (response.success) {
        setSuccess(editingCategory ? 'Categoría actualizada' : 'Categoría creada');
        setShowModal(false);
        setEditingCategory(null);
        setFormData({ name: '', description: '', icon: '📦', color: '#3b82f6' });
        loadCategories();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al guardar');
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      icon: category.icon || '📦',
      color: category.color || '#3b82f6'
    });
    setShowModal(true);
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) return;

    try {
      const response = await apiCall(`categories/${category.id}`, 'DELETE');
      if (response.success) {
        setSuccess('Categoría eliminada');
        loadCategories();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al eliminar');
    }
  };

  // Navegar a productos de esta categoría
  const handleViewProducts = (categoryId) => {
    navigate(`/products?category=${categoryId}`);
  };

  // Filtrar categorías
  const filteredCategories = categories.filter(cat => {
    if (!searchTerm) return true;
    return cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           cat.description?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const isAdmin = user?.role === 'admin';
  const canCreate = user?.permissions?.includes('categories.create') || isAdmin;
  const canEdit = user?.permissions?.includes('categories.edit') || isAdmin;
  const canDelete = user?.permissions?.includes('categories.delete') || isAdmin;

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="categories-page">
        <div className="page-header-enhanced">
          <div className="header-info">
            <h1>🏷️ Categorías de Productos</h1>
            <p>Organiza tus productos en categorías para una mejor gestión</p>
          </div>
          {canCreate && (
            <button className="btn btn-primary btn-lg" onClick={() => {
              setEditingCategory(null);
              setFormData({ name: '', description: '', icon: '📦', color: '#3b82f6' });
              setShowModal(true);
            }}>
              <span className="btn-icon">➕</span>
              Nueva Categoría
            </button>
          )}
        </div>

        {/* Estadísticas */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">🏷️</div>
            <div className="stat-info">
              <span className="stat-value">{categories.length}</span>
              <span className="stat-label">Total Categorías</span>
            </div>
          </div>
          <div className="stat-card stat-entrada">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <span className="stat-value">
                {categories.reduce((sum, c) => sum + (c.product_count || c.productCount || 0), 0)}
              </span>
              <span className="stat-label">Total Productos</span>
            </div>
          </div>
        </div>

        {/* Barra de búsqueda */}
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar categorías..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>✕</button>
            )}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando categorías...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏷️</div>
            <h3>No hay categorías</h3>
            <p>{searchTerm ? 'No se encontraron categorías' : 'Crea la primera categoría'}</p>
          </div>
        ) : (
          <div className="categories-grid-enhanced">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="category-card-enhanced"
                style={{ borderTopColor: category.color || '#3b82f6' }}
              >
                <div className="category-header" onClick={() => handleViewProducts(category.id)}>
                  <span className="category-icon-large" style={{ backgroundColor: `${category.color}20` }}>
                    {category.icon || '📦'}
                  </span>
                  <div className="category-title">
                    <h3>{category.name}</h3>
                    <p>{category.description || 'Sin descripción'}</p>
                  </div>
                </div>
                <div className="category-body">
                  <div className="category-stat">
                    <span className="stat-number">{category.product_count || category.productCount || 0}</span>
                    <span className="stat-text">Productos</span>
                  </div>
                </div>
                <div className="category-footer">
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => handleViewProducts(category.id)}
                  >
                    👁️ Ver productos
                  </button>
                  {(canEdit || canDelete) && (
                    <div className="category-actions">
                      {canEdit && (
                        <button className="btn btn-sm btn-outline" onClick={() => handleEdit(category)}>
                          ✏️
                        </button>
                      )}
                      {canDelete && (
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(category)}>
                          🗑️
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingCategory ? '✏️ Editar Categoría' : '➕ Nueva Categoría'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-error">{error}</div>}

                  <div className="form-group">
                    <label>Nombre *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Ej: Alimentos para Perros"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Descripción</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="form-control"
                      rows="2"
                      placeholder="Descripción de la categoría"
                    ></textarea>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Ícono</label>
                      <div className="icon-selector">
                        {iconOptions.map(icon => (
                          <button
                            key={icon}
                            type="button"
                            className={`icon-option ${formData.icon === icon ? 'selected' : ''}`}
                            onClick={() => setFormData(prev => ({ ...prev, icon }))}
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Color</label>
                      <div className="color-selector">
                        {colorOptions.map(color => (
                          <button
                            key={color}
                            type="button"
                            className={`color-option ${formData.color === color ? 'selected' : ''}`}
                            style={{ backgroundColor: color }}
                            onClick={() => setFormData(prev => ({ ...prev, color }))}
                          ></button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Preview */}
                  <div className="category-preview">
                    <label>Vista previa:</label>
                    <div className="preview-card" style={{ borderTopColor: formData.color }}>
                      <span className="preview-icon" style={{ backgroundColor: `${formData.color}20` }}>
                        {formData.icon}
                      </span>
                      <span className="preview-name">{formData.name || 'Nombre de categoría'}</span>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingCategory ? 'Actualizar' : 'Crear Categoría'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .categories-grid-enhanced {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }

        .category-card-enhanced {
          background: white;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          border-top: 4px solid #3b82f6;
          transition: all 0.3s ease;
        }

        .category-card-enhanced:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }

        .category-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px;
          cursor: pointer;
        }

        .category-icon-large {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          flex-shrink: 0;
        }

        .category-title h3 {
          margin: 0 0 4px 0;
          font-size: 16px;
          color: #1f2937;
        }

        .category-title p {
          margin: 0;
          font-size: 13px;
          color: #6b7280;
        }

        .category-body {
          padding: 0 20px 20px;
        }

        .category-stat {
          background: #f9fafb;
          padding: 16px;
          border-radius: 10px;
          text-align: center;
        }

        .stat-number {
          display: block;
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
        }

        .stat-text {
          font-size: 12px;
          color: #6b7280;
        }

        .category-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background: #f9fafb;
          border-top: 1px solid #e5e7eb;
        }

        .category-actions {
          display: flex;
          gap: 8px;
        }

        .icon-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .icon-option {
          width: 40px;
          height: 40px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          font-size: 20px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .icon-option:hover {
          border-color: #3b82f6;
        }

        .icon-option.selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .color-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .color-option {
          width: 32px;
          height: 32px;
          border: 2px solid transparent;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s;
        }

        .color-option:hover {
          transform: scale(1.1);
        }

        .color-option.selected {
          border-color: #1f2937;
          box-shadow: 0 0 0 2px white, 0 0 0 4px currentColor;
        }

        .category-preview {
          background: #f9fafb;
          padding: 16px;
          border-radius: 10px;
          margin-top: 16px;
        }

        .category-preview label {
          display: block;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 10px;
        }

        .preview-card {
          display: flex;
          align-items: center;
          gap: 12px;
          background: white;
          padding: 12px;
          border-radius: 8px;
          border-top: 3px solid;
        }

        .preview-icon {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .preview-name {
          font-weight: 600;
          color: #1f2937;
        }
      `}</style>
    </Layout>
  );
}

export default CategoriesPage;

