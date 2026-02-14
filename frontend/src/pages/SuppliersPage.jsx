import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getSuppliers } from '../services/api';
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

function SuppliersPage({ user, onLogout }) {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    contact_person: '',
    notes: ''
  });

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      const response = await getSuppliers();
      if (response.success) {
        setSuppliers(response.data || []);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al cargar proveedores');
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
      if (editingSupplier) {
        response = await apiCall(`suppliers/${editingSupplier.id}`, 'PUT', formData);
      } else {
        response = await apiCall('suppliers', 'POST', formData);
      }

      if (response.success) {
        setSuccess(editingSupplier ? 'Proveedor actualizado' : 'Proveedor creado');
        setShowModal(false);
        setEditingSupplier(null);
        setFormData({
          name: '', email: '', phone: '', address: '', city: '', contact_person: '', notes: ''
        });
        loadSuppliers();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al guardar');
    }
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      city: supplier.city || '',
      contact_person: supplier.contact_person || supplier.contactPerson || '',
      notes: supplier.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (supplier) => {
    if (!window.confirm(`¿Eliminar el proveedor "${supplier.name}"?`)) return;

    try {
      const response = await apiCall(`suppliers/${supplier.id}`, 'DELETE');
      if (response.success) {
        setSuccess('Proveedor eliminado');
        loadSuppliers();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al eliminar');
    }
  };

  // Filtrar proveedores
  const filteredSuppliers = suppliers.filter(sup => {
    if (!searchTerm) return true;
    return sup.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           sup.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           sup.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           sup.contact_person?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const isAdmin = user?.role === 'admin';
  const canCreate = user?.permissions?.includes('suppliers.create') || isAdmin;
  const canEdit = user?.permissions?.includes('suppliers.edit') || isAdmin;
  const canDelete = user?.permissions?.includes('suppliers.delete') || isAdmin;

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="suppliers-page">
        <div className="page-header-enhanced">
          <div className="header-info">
            <h1>🚚 Proveedores</h1>
            <p>Gestiona los proveedores de tu inventario</p>
          </div>
          {canCreate && (
            <button className="btn btn-primary btn-lg" onClick={() => {
              setEditingSupplier(null);
              setFormData({
                name: '', email: '', phone: '', address: '', city: '', contact_person: '', notes: ''
              });
              setShowModal(true);
            }}>
              <span className="btn-icon">➕</span>
              Nuevo Proveedor
            </button>
          )}
        </div>

        {/* Estadísticas */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">🚚</div>
            <div className="stat-info">
              <span className="stat-value">{suppliers.length}</span>
              <span className="stat-label">Total Proveedores</span>
            </div>
          </div>
          <div className="stat-card stat-entrada">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <span className="stat-value">
                {suppliers.filter(s => s.is_active !== false && s.active !== false).length}
              </span>
              <span className="stat-label">Activos</span>
            </div>
          </div>
        </div>

        {/* Barra de búsqueda */}
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar por nombre, email, ciudad o contacto..."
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
            <p>Cargando proveedores...</p>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🚚</div>
            <h3>No hay proveedores</h3>
            <p>{searchTerm ? 'No se encontraron proveedores' : 'Agrega tu primer proveedor'}</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>Contacto</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Ciudad</th>
                  <th>Estado</th>
                  {(canEdit || canDelete) && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>
                      <strong>{supplier.name}</strong>
                      {supplier.address && <><br /><small>{supplier.address}</small></>}
                    </td>
                    <td>{supplier.contact_person || supplier.contactPerson || '-'}</td>
                    <td>
                      {supplier.email ? (
                        <a href={`mailto:${supplier.email}`}>{supplier.email}</a>
                      ) : '-'}
                    </td>
                    <td>{supplier.phone || '-'}</td>
                    <td>{supplier.city || '-'}</td>
                    <td>
                      <span className={`status-badge ${supplier.is_active !== false ? 'active' : 'inactive'}`}>
                        {supplier.is_active !== false ? '✅ Activo' : '⏸️ Inactivo'}
                      </span>
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="actions-cell">
                        {canEdit && (
                          <button className="btn btn-sm btn-outline" onClick={() => handleEdit(supplier)}>
                            ✏️
                          </button>
                        )}
                        {canDelete && (
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(supplier)}>
                            🗑️
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content modal-lg" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingSupplier ? '✏️ Editar Proveedor' : '➕ Nuevo Proveedor'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-error">{error}</div>}

                  <div className="form-row">
                    <div className="form-group flex-2">
                      <label>Nombre de la Empresa *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Ej: Distribuidora Nacional S.A.S"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Persona de Contacto</label>
                      <input
                        type="text"
                        name="contact_person"
                        value={formData.contact_person}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Nombre del contacto"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="ventas@empresa.com"
                      />
                    </div>
                    <div className="form-group">
                      <label>Teléfono</label>
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="(602) 555-0123"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group flex-2">
                      <label>Dirección</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Calle 123 #45-67"
                      />
                    </div>
                    <div className="form-group">
                      <label>Ciudad</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Cali"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Notas</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      className="form-control"
                      rows="2"
                      placeholder="Notas adicionales sobre el proveedor"
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingSupplier ? 'Actualizar' : 'Crear Proveedor'}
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

export default SuppliersPage;

