import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../services/api';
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
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }
  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
    return await response.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

function UsersPage({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'empleado',
    password: '',
    is_active: true
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await apiCall('users');
      if (response.success) {
        setUsers(response.data || []);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al cargar usuarios');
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
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.email || !formData.role) {
      setError('Nombre, email y rol son requeridos');
      return;
    }

    try {
      let response;
      if (editingUser) {
        response = await apiCall(`users/${editingUser.id}`, 'PUT', formData);
      } else {
        response = await apiCall('users', 'POST', formData);
      }

      if (response.success) {
        setSuccess(editingUser ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
        setShowModal(false);
        setEditingUser(null);
        setFormData({
          name: '',
          email: '',
          phone: '',
          role: 'empleado',
          password: '',
          is_active: true
        });
        loadUsers();
      } else {
        setError(response.message || 'Error al guardar usuario');
      }
    } catch (err) {
      setError('Error al guardar usuario');
    }
  };

  const handleEdit = (userItem) => {
    setEditingUser(userItem);
    setFormData({
      name: userItem.name,
      email: userItem.email,
      phone: userItem.phone || '',
      role: userItem.role,
      password: '',
      is_active: userItem.is_active !== false
    });
    setShowModal(true);
  };

  const handleToggleStatus = async (userItem) => {
    try {
      const newStatus = !userItem.is_active;
      const response = await apiCall(`users/${userItem.id}/status`, 'PATCH', { is_active: newStatus });
      if (response.success) {
        setSuccess(`Usuario ${newStatus ? 'activado' : 'desactivado'} correctamente`);
        loadUsers();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al cambiar estado');
    }
  };

  const handleDelete = async (userItem) => {
    if (!window.confirm(`¿Estás seguro de eliminar a ${userItem.name}?`)) return;

    try {
      const response = await apiCall(`users/${userItem.id}`, 'DELETE');
      if (response.success) {
        setSuccess('Usuario eliminado correctamente');
        loadUsers();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al eliminar usuario');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchSearch = !searchTerm ||
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const isAdmin = user?.role === 'admin';

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="users-page">
        <div className="page-header-enhanced">
          <div className="header-info">
            <h1>👥 Gestión de Usuarios</h1>
            <p>Administra los usuarios del sistema y sus permisos</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary btn-lg" onClick={() => {
              setEditingUser(null);
              setFormData({ name: '', email: '', phone: '', role: 'empleado', password: '', is_active: true });
              setShowModal(true);
            }}>
              <span className="btn-icon">➕</span>
              Nuevo Usuario
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <span className="stat-value">{users.length}</span>
              <span className="stat-label">Total Usuarios</span>
            </div>
          </div>
          <div className="stat-card stat-entrada">
            <div className="stat-icon">👑</div>
            <div className="stat-info">
              <span className="stat-value">{users.filter(u => u.role === 'admin').length}</span>
              <span className="stat-label">Administradores</span>
            </div>
          </div>
          <div className="stat-card stat-ajuste">
            <div className="stat-icon">👤</div>
            <div className="stat-info">
              <span className="stat-value">{users.filter(u => u.role === 'empleado').length}</span>
              <span className="stat-label">Empleados</span>
            </div>
          </div>
          <div className="stat-card stat-total">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <span className="stat-value">{users.filter(u => u.is_active !== false).length}</span>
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
              placeholder="Buscar por nombre o email..."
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
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todos los roles</option>
              <option value="admin">👑 Administradores</option>
              <option value="empleado">👤 Empleados</option>
            </select>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Tabla de usuarios */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando usuarios...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No hay usuarios</h3>
            <p>Crea el primer usuario del sistema</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="user-cell">
                      <div className="user-avatar-table">{u.name?.charAt(0)}</div>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone || '-'}</td>
                    <td>
                      <span className={`role-badge ${u.role}`}>
                        {u.role === 'admin' ? '👑 Administrador' : '👤 Empleado'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.is_active !== false ? 'active' : 'inactive'}`}>
                        {u.is_active !== false ? '✅ Activo' : '⛔ Inactivo'}
                      </span>
                    </td>
                    <td className="actions-cell">
                      {isAdmin && (
                        <>
                          <button className="btn btn-sm btn-outline" onClick={() => handleEdit(u)} title="Editar">
                            ✏️
                          </button>
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => handleToggleStatus(u)}
                            title={u.is_active !== false ? 'Desactivar' : 'Activar'}
                          >
                            {u.is_active !== false ? '🔒' : '🔓'}
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u)} title="Eliminar">
                            🗑️
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingUser ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Nombre Completo *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="form-control"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="form-control"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Teléfono</label>
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label>Rol *</label>
                      <select
                        name="role"
                        value={formData.role}
                        onChange={handleInputChange}
                        className="form-control"
                        required
                      >
                        <option value="empleado">👤 Empleado</option>
                        <option value="admin">👑 Administrador</option>
                      </select>
                    </div>
                  </div>
                  {!editingUser && (
                    <div className="form-group">
                      <label>Contraseña</label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Dejar vacío para usar código por correo"
                      />
                    </div>
                  )}
                  <div className="form-group checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        name="is_active"
                        checked={formData.is_active}
                        onChange={handleInputChange}
                      />
                      <span>Usuario activo</span>
                    </label>
                  </div>

                  {/* Permisos según rol */}
                  <div className="permissions-preview">
                    <h4>📋 Permisos del rol {formData.role === 'admin' ? 'Administrador' : 'Empleado'}:</h4>
                    <ul>
                      {formData.role === 'admin' ? (
                        <>
                          <li>✅ Ver, crear, editar y eliminar productos</li>
                          <li>✅ Gestionar categorías y proveedores</li>
                          <li>✅ Crear y aprobar cotizaciones</li>
                          <li>✅ Configurar el sistema</li>
                          <li>✅ Administrar usuarios</li>
                        </>
                      ) : (
                        <>
                          <li>✅ Ver productos e inventario</li>
                          <li>✅ Ver categorías y proveedores</li>
                          <li>✅ Ver cotizaciones</li>
                          <li>⛔ No puede crear ni editar</li>
                          <li>⛔ No puede acceder a configuración</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingUser ? 'Actualizar' : 'Crear Usuario'}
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

export default UsersPage;

