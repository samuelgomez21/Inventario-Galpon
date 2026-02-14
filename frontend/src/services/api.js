// API URL - Conecta al servidor Node.js en puerto 3000
const API_BASE_URL = 'http://localhost:3000/api';

export const apiCall = async (endpoint, method = 'GET', data = null) => {
  const token = localStorage.getItem('session_token');
  const url = `${API_BASE_URL}/${endpoint}`;

  console.log('========== API CALL DEBUG ==========');
  console.log('URL Completa:', url);
  console.log('Método:', method);
  console.log('Datos:', data);
  console.log('===================================');

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }

  try {
    console.log('🚀 Enviando petición...');
    const response = await fetch(url, options);

    console.log('✓ Respuesta recibida. Status:', response.status);

    let result;
    try {
      result = await response.json();
      console.log('✓ JSON parseado:', result);
    } catch (e) {
      console.error('❌ Error parseando JSON:', e);
      return {
        success: false,
        message: `Error del servidor. Status: ${response.status}`
      };
    }

    if (!response.ok && response.status === 401) {
      localStorage.removeItem('session_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return result;
  } catch (error) {
    console.error('❌❌❌ ERROR EN FETCH:');
    console.error('Nombre:', error.name);
    console.error('Mensaje:', error.message);
    console.error('URL:', url);

    return {
      success: false,
      message: `No se puede conectar al servidor. Error: ${error.message}`
    };
  }
};

export const login = (email, password) => {
  console.log('🔐 Intentando login con:', email);
  return apiCall('auth/login', 'POST', { email, password });
};

export const verify = (email, code) => {
  console.log('🔐 Verificando código para:', email);
  return apiCall('auth/verify', 'POST', { email, code });
};

export const logout = () => {
  return apiCall('auth/logout', 'POST');
};

export const getDashboard = () => {
  return apiCall('dashboard');
};

export const getProducts = (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  return apiCall(`products${params ? '?' + params : ''}`);
};

export const getProductById = (id) => {
  return apiCall(`products/${id}`);
};

export const createProduct = (data) => {
  return apiCall('products', 'POST', data);
};

export const updateProduct = (id, data) => {
  return apiCall(`products/${id}`, 'PUT', data);
};

export const deleteProduct = (id) => {
  return apiCall(`products/${id}`, 'DELETE');
};

export const getCategories = () => {
  return apiCall('categories');
};

export const getSuppliers = () => {
  return apiCall('suppliers');
};

export const getSettings = () => {
  return apiCall('settings');
};

// ============================================================
// COTIZACIONES API
// ============================================================

export const getQuotations = () => {
  return apiCall('quotations');
};

export const getQuotationById = (id) => {
  return apiCall(`quotations/${id}`);
};

export const createQuotation = (data) => {
  return apiCall('quotations', 'POST', data);
};

export const compareQuotation = (items) => {
  return apiCall('quotations/compare', 'POST', { items });
};

export const updateQuotationStatus = (id, status) => {
  return apiCall(`quotations/${id}/status`, 'PUT', { status });
};

