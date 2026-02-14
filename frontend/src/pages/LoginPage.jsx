import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';
import '../styles/pages.css';

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await login(email, password);

      if (response.success) {
        setSuccess('Código enviado a tu email. Revisa tu bandeja de entrada.');
        localStorage.setItem('login_email', email);
        setTimeout(() => {
          navigate('/verify');
        }, 2000);
      } else {
        setError(response.message || 'Error al solicitar el código');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const testUsers = [
    { name: 'Samuel Gómez', email: 'samugj22@gmail.com', role: 'Administrador', password: 'admin123' },
    { name: 'Manuela Gómez', email: 'manuela.gomez@elgalpon-alcala.com', role: 'Administrador', password: 'admin123' },
    { name: 'Carlos Gómez', email: 'carlos.gomez@elgalpon-alcala.com', role: 'Administrador', password: 'admin123' },
    { name: 'Sebastián', email: 'sebastian.rodriguez@elgalpon-alcala.com', role: 'Empleado', password: 'emp123' }
  ];

  const autofillUser = (testEmail, testPassword) => {
    setEmail(testEmail);
    setPassword(testPassword);
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* Lado Izquierdo */}
        <div className="login-left">
          <div className="login-brand">
            <div className="brand-icon">🏪</div>
            <h1>El Galpón</h1>
            <p>Sistema de Gestión de Inventario</p>
          </div>

          <div className="login-features">
            <div className="feature">
              <span className="feature-icon">✓</span>
              <p>Control total de inventario</p>
            </div>
            <div className="feature">
              <span className="feature-icon">✓</span>
              <p>Reportes en tiempo real</p>
            </div>
            <div className="feature">
              <span className="feature-icon">✓</span>
              <p>Gestión de usuarios y permisos</p>
            </div>
            <div className="feature">
              <span className="feature-icon">✓</span>
              <p>Alertas de stock automáticas</p>
            </div>
          </div>

          <div className="login-categories">
            <span className="category">🐕 Mascotas</span>
            <span className="category">🚜 Ganadería</span>
            <span className="category">🌾 Agricultura</span>
            <span className="category">⚕️ Veterinaria</span>
          </div>

          <div className="login-info">
            <p>📍 Calle 5 #4-33 - Alcalá, Valle del Cauca, Colombia</p>
          </div>
        </div>

        {/* Lado Derecho */}
        <div className="login-right">
          <div className="login-card">
            <h2>Iniciar Sesión</h2>
            <p className="login-subtitle">Ingresa tus credenciales para acceder al sistema</p>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">📧 Usuario</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Ingresa tu usuario"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">🔐 Contraseña</label>
                <div className="password-input-wrapper">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="form-control"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {error && <div className="alert alert-error">❌ {error}</div>}
              {success && <div className="alert alert-success">✓ {success}</div>}

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="btn btn-primary btn-block"
              >
                {loading ? '⏳ Enviando...' : '→ Ingresar al Sistema'}
              </button>
            </form>

            <div className="test-users-section">
              <p className="test-title">👥 Usuarios de prueba:</p>
              {testUsers.map((user, idx) => (
                <div key={idx} className="test-user" onClick={() => autofillUser(user.email, user.password)}>
                  <div className="user-badge">{user.role === 'Administrador' ? '👑' : '👤'}</div>
                  <div className="user-info">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                  <span className="user-role">{user.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
