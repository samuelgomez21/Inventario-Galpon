import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { verify } from '../services/api';
import '../styles/pages.css';

function VerifyPage({ onLogin }) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [email, setEmail] = useState('');
  const [countdown, setCountdown] = useState(0);
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  useEffect(() => {
    // Obtener el email guardado del proceso de login
    const savedEmail = localStorage.getItem('login_email');
    if (!savedEmail) {
      navigate('/login');
      return;
    }
    setEmail(savedEmail);

    // Enfocar el primer input
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }

    // Iniciar countdown de 15 minutos
    setCountdown(15 * 60);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handleInputChange = (index, value) => {
    // Solo permitir números
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.slice(-1); // Solo tomar el último dígito
    setCode(newCode);
    setError('');

    // Mover al siguiente input automáticamente
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Si todos los campos están llenos, enviar automáticamente
    if (newCode.every(digit => digit !== '') && newCode.join('').length === 6) {
      setTimeout(() => handleSubmit(null, newCode.join('')), 100);
    }
  };

  const handleKeyDown = (index, e) => {
    // Retroceder con Backspace
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newCode = pastedData.split('');
      setCode(newCode);
      inputRefs.current[5]?.focus();
      setTimeout(() => handleSubmit(null, pastedData), 100);
    }
  };

  const handleSubmit = async (e, fullCode = null) => {
    if (e) e.preventDefault();

    const codeToVerify = fullCode || code.join('');

    if (codeToVerify.length !== 6) {
      setError('Por favor ingresa el código de 6 dígitos');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await verify(email, codeToVerify);

      if (response.success) {
        setSuccess('¡Verificación exitosa! Redirigiendo...');

        // Guardar datos de sesión
        const { token, user } = response.data;
        localStorage.removeItem('login_email');

        // Llamar a onLogin para actualizar el estado de la app
        if (onLogin) {
          onLogin(user, token);
        }

        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        setError(response.message || 'Código inválido o expirado');
        setCode(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err) {
      setError('Error al verificar: ' + err.message);
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    // Volver al login para reenviar el código
    localStorage.removeItem('login_email');
    navigate('/login');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="login-container">
      <div className="verify-wrapper">
        <div className="verify-card">
          <div className="verify-header">
            <div className="verify-icon">📧</div>
            <h2>Verificación de Código</h2>
            <p className="verify-subtitle">
              Hemos enviado un código de 6 dígitos a
            </p>
            <p className="verify-email">{email}</p>
          </div>

          <form onSubmit={handleSubmit} className="verify-form">
            <div className="code-inputs" onPaste={handlePaste}>
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={el => inputRefs.current[index] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={loading}
                  className={`code-input ${digit ? 'filled' : ''}`}
                  autoComplete="off"
                />
              ))}
            </div>

            {countdown > 0 && (
              <p className="countdown">
                ⏱️ El código expira en: <strong>{formatTime(countdown)}</strong>
              </p>
            )}

            {countdown === 0 && (
              <p className="countdown expired">
                ⚠️ El código ha expirado
              </p>
            )}

            {error && <div className="alert alert-error">❌ {error}</div>}
            {success && <div className="alert alert-success">✓ {success}</div>}

            <button
              type="submit"
              disabled={loading || code.join('').length !== 6 || countdown === 0}
              className="btn btn-primary btn-block"
            >
              {loading ? '⏳ Verificando...' : '✓ Verificar Código'}
            </button>
          </form>

          <div className="verify-actions">
            <p>¿No recibiste el código?</p>
            <button
              onClick={handleResend}
              className="btn btn-link"
              disabled={loading}
            >
              🔄 Solicitar nuevo código
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('login_email');
                navigate('/login');
              }}
              className="btn btn-link secondary"
            >
              ← Volver al login
            </button>
          </div>

          <div className="verify-tips">
            <h4>💡 Consejos:</h4>
            <ul>
              <li>Revisa tu bandeja de entrada y spam</li>
              <li>El código tiene una validez de 15 minutos</li>
              <li>Puedes pegar el código directamente</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyPage;

