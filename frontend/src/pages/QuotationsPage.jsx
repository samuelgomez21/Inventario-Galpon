import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getProducts, getSuppliers, getQuotations, createQuotation, compareQuotation } from '../services/api';
import Layout from '../components/Layout';
import '../styles/pages.css';

function QuotationsPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('compare'); // compare, history, create
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Estado para el carrito de cotización
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Estado para crear cotización
  const [newQuotation, setNewQuotation] = useState({
    supplierId: '',
    items: [],
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsRes, suppliersRes, quotationsRes] = await Promise.all([
        getProducts(),
        getSuppliers(),
        getQuotations()
      ]);

      if (productsRes.success) {
        setProducts(productsRes.data?.items || productsRes.data || []);
      }
      if (suppliersRes.success) {
        setSuppliers(suppliersRes.data || []);
      }
      if (quotationsRes.success) {
        setQuotations(quotationsRes.data || []);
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

  // Agregar producto al carrito de comparación
  const addToCart = () => {
    if (!selectedProduct || quantity < 1) return;

    const product = products.find(p => String(p.id) === String(selectedProduct));
    if (!product) return;

    const existingIndex = cart.findIndex(item => String(item.productId) === String(selectedProduct));

    if (existingIndex >= 0) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: quantity
      }]);
    }

    setSelectedProduct('');
    setQuantity(1);
  };

  // Eliminar producto del carrito
  const removeFromCart = (productId) => {
    setCart(cart.filter(item => String(item.productId) !== String(productId)));
  };

  // Comparar precios de proveedores
  const handleCompare = async () => {
    if (cart.length === 0) {
      setError('Agrega al menos un producto para comparar');
      return;
    }

    setComparing(true);
    setError('');
    setComparisonResult(null);

    try {
      const response = await compareQuotation(cart);
      if (response.success) {
        setComparisonResult(response.data);
      } else {
        setError(response.message || 'Error al comparar precios');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setComparing(false);
    }
  };

  // Limpiar comparación
  const clearComparison = () => {
    setCart([]);
    setComparisonResult(null);
    setError('');
  };

  // Crear nueva cotización
  const handleCreateQuotation = async (e) => {
    e.preventDefault();
    if (!newQuotation.supplierId || cart.length === 0) {
      setError('Selecciona un proveedor y agrega productos');
      return;
    }

    try {
      const response = await createQuotation({
        ...newQuotation,
        items: cart
      });

      if (response.success) {
        setSuccess('Cotización creada exitosamente');
        setCart([]);
        setNewQuotation({ supplierId: '', items: [], notes: '' });
        loadData();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Error al crear cotización');
    }
  };

  // Formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };


  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="quotations-page">
        <div className="page-header">
          <div>
            <h1>💰 Cotizaciones</h1>
            <p className="page-subtitle">Compara precios de proveedores y optimiza tus compras</p>
          </div>
        </div>

        {/* Tabs de navegación */}
        <div className="quotation-tabs">
          <button
            className={`tab-btn ${activeTab === 'compare' ? 'active' : ''}`}
            onClick={() => setActiveTab('compare')}
          >
            📊 Comparar Precios
          </button>
          <button
            className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            📝 Crear Cotización
          </button>
          <button
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            📋 Historial
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? (
          <div className="loading">Cargando datos...</div>
        ) : (
          <>
            {/* TAB: COMPARAR PRECIOS */}
            {activeTab === 'compare' && (
              <div className="comparison-section">
                <div className="comparison-layout">
                  {/* Panel izquierdo: Agregar productos */}
                  <div className="comparison-panel">
                    <div className="panel-header">
                      <h3>🛒 Carrito de Cotización</h3>
                      {cart.length > 0 && (
                        <button className="btn btn-sm btn-outline" onClick={clearComparison}>
                          Limpiar
                        </button>
                      )}
                    </div>

                    <div className="add-product-form">
                      <div className="form-row">
                        <div className="form-group flex-2">
                          <label>Producto</label>
                          <select
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            className="form-control"
                          >
                            <option value="">Seleccionar producto...</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.sku})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group flex-1">
                          <label>Cantidad</label>
                          <input
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                            className="form-control"
                          />
                        </div>
                        <div className="form-group">
                          <label>&nbsp;</label>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={addToCart}
                            disabled={!selectedProduct}
                          >
                            + Agregar
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Lista de productos en el carrito */}
                    {cart.length === 0 ? (
                      <div className="empty-cart">
                        <span className="empty-icon">🛒</span>
                        <p>Agrega productos para comparar precios</p>
                      </div>
                    ) : (
                      <div className="cart-items">
                        {cart.map(item => (
                          <div key={item.productId} className="cart-item">
                            <div className="cart-item-info">
                              <strong>{item.productName}</strong>
                              <small>{item.sku}</small>
                            </div>
                            <div className="cart-item-qty">
                              x{item.quantity}
                            </div>
                            <button
                              className="btn btn-icon btn-danger"
                              onClick={() => removeFromCart(item.productId)}
                            >
                              🗑️
                            </button>
                          </div>
                        ))}

                        <div className="cart-actions">
                          <button
                            className="btn btn-success btn-lg"
                            onClick={handleCompare}
                            disabled={comparing}
                          >
                            {comparing ? '⏳ Comparando...' : '🔍 Comparar Precios'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Panel derecho: Resultados de comparación */}
                  <div className="comparison-results">
                    {!comparisonResult ? (
                      <div className="no-results">
                        <span className="results-icon">📊</span>
                        <h3>Comparación de Precios</h3>
                        <p>Agrega productos y haz clic en "Comparar Precios" para ver qué proveedor te ofrece el mejor precio.</p>
                      </div>
                    ) : (
                      <>
                        {/* Resumen de la mejor opción */}
                        <div className="best-option-card">
                          <div className="best-option-header">
                            <span className="trophy">🏆</span>
                            <h3>Mejor Opción: {comparisonResult.bestOption.supplierName}</h3>
                          </div>
                          <div className="best-option-body">
                            <div className="best-option-price">
                              <span className="price-label">Total Estimado</span>
                              <span className="price-value">{formatPrice(comparisonResult.bestOption.totalPrice)}</span>
                            </div>
                            {comparisonResult.savings > 0 && (
                              <div className="savings-badge">
                                💰 Ahorro: {formatPrice(comparisonResult.savings)} ({comparisonResult.savingsPercent}%)
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Tabla comparativa por proveedor */}
                        <div className="comparison-table-container">
                          <h4>📋 Comparación Detallada por Proveedor</h4>
                          <table className="comparison-table">
                            <thead>
                              <tr>
                                <th>Proveedor</th>
                                <th>Total Pedido</th>
                                <th>Diferencia</th>
                                <th>Calificación</th>
                              </tr>
                            </thead>
                            <tbody>
                              {comparisonResult.bySupplier.map((supplier, idx) => (
                                <tr key={supplier.id} className={idx === 0 ? 'best-row' : ''}>
                                  <td>
                                    <strong>{supplier.name}</strong>
                                    <br />
                                    <small>{supplier.city}</small>
                                  </td>
                                  <td className="price-cell">
                                    {formatPrice(supplier.totalPrice)}
                                  </td>
                                  <td>
                                    {idx === 0 ? (
                                      <span className="badge badge-success">Más económico</span>
                                    ) : (
                                      <span className="badge badge-warning">
                                        +{formatPrice(supplier.totalPrice - comparisonResult.bestOption.totalPrice)}
                                      </span>
                                    )}
                                  </td>
                                  <td>
                                    <div className="rating">
                                      {'⭐'.repeat(supplier.rating || 4)}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Comparación por producto */}
                        <div className="product-comparison">
                          <h4>📦 Comparación por Producto (Precio Unitario)</h4>
                          <div className="product-comparison-grid">
                            {comparisonResult.byProduct.map(product => (
                              <div key={product.productId} className="product-comparison-card">
                                <div className="product-comparison-header">
                                  <strong>{product.productName}</strong>
                                  <span className="qty-badge">Cantidad: {product.quantity}</span>
                                </div>
                                <div className="supplier-prices">
                                  {product.prices.map((price, idx) => (
                                    <div key={price.supplierId} className={`supplier-price ${idx === 0 ? 'best' : ''}`}>
                                      <span className="supplier-name">{price.supplierName}</span>
                                      <span className="unit-price">{formatPrice(price.unitPrice)}/ud</span>
                                      <span className="total-price">{formatPrice(price.totalPrice)}</span>
                                      {idx === 0 && <span className="best-badge">✓</span>}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CREAR COTIZACIÓN */}
            {activeTab === 'create' && (
              <div className="create-quotation-section">
                <div className="quotation-form-container">
                  <form onSubmit={handleCreateQuotation} className="quotation-form">
                    <div className="form-group">
                      <label>Proveedor</label>
                      <select
                        value={newQuotation.supplierId}
                        onChange={(e) => setNewQuotation({...newQuotation, supplierId: e.target.value})}
                        className="form-control"
                        required
                      >
                        <option value="">Seleccionar proveedor...</option>
                        {suppliers.map(s => (
                          <option key={s.id} value={s.id}>{s.name} - {s.city}</option>
                        ))}
                      </select>
                    </div>

                    <div className="add-product-form">
                      <h4>Agregar Productos</h4>
                      <div className="form-row">
                        <div className="form-group flex-2">
                          <label>Producto</label>
                          <select
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            className="form-control"
                          >
                            <option value="">Seleccionar producto...</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.sku})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group flex-1">
                          <label>Cantidad</label>
                          <input
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                            className="form-control"
                          />
                        </div>
                        <div className="form-group">
                          <label>&nbsp;</label>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={addToCart}
                            disabled={!selectedProduct}
                          >
                            + Agregar
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Lista de productos seleccionados */}
                    {cart.length > 0 && (
                      <div className="selected-products">
                        <h4>Productos Seleccionados ({cart.length})</h4>
                        <div className="selected-products-list">
                          {cart.map(item => (
                            <div key={item.productId} className="selected-product-item">
                              <span className="product-name">{item.productName}</span>
                              <span className="product-qty">x{item.quantity}</span>
                              <button
                                type="button"
                                className="btn btn-icon btn-sm"
                                onClick={() => removeFromCart(item.productId)}
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="form-group">
                      <label>Notas adicionales</label>
                      <textarea
                        value={newQuotation.notes}
                        onChange={(e) => setNewQuotation({...newQuotation, notes: e.target.value})}
                        className="form-control"
                        rows="3"
                        placeholder="Condiciones especiales, urgencia, etc."
                      />
                    </div>

                    <div className="form-actions">
                      <button
                        type="submit"
                        className="btn btn-success btn-lg"
                        disabled={cart.length === 0 || !newQuotation.supplierId}
                      >
                        📄 Crear Cotización
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB: HISTORIAL */}
            {activeTab === 'history' && (
              <div className="quotation-history">
                {quotations.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-icon">📋</span>
                    <h3>Sin cotizaciones</h3>
                    <p>Aún no tienes cotizaciones registradas</p>
                  </div>
                ) : (
                  <div className="quotations-grid">
                    {quotations.map(quotation => (
                      <div key={quotation.id} className="quotation-card">
                        <div className="quotation-card-header">
                          <span className="quotation-number">#{quotation.id.toString().padStart(4, '0')}</span>
                          <span className={`quotation-status status-${quotation.status}`}>
                            {quotation.status === 'pending' && '⏳ Pendiente'}
                            {quotation.status === 'approved' && '✅ Aprobada'}
                            {quotation.status === 'rejected' && '❌ Rechazada'}
                            {quotation.status === 'completed' && '✔️ Completada'}
                          </span>
                        </div>
                        <div className="quotation-card-body">
                          <h4>{quotation.supplierName}</h4>
                          <p className="quotation-date">
                            📅 {new Date(quotation.createdAt).toLocaleDateString('es-CO')}
                          </p>
                          <div className="quotation-items-preview">
                            {quotation.items.slice(0, 3).map((item, idx) => (
                              <span key={idx} className="item-chip">{item.productName}</span>
                            ))}
                            {quotation.items.length > 3 && (
                              <span className="item-chip more">+{quotation.items.length - 3} más</span>
                            )}
                          </div>
                        </div>
                        <div className="quotation-card-footer">
                          <span className="quotation-total">
                            Total: {formatPrice(quotation.total)}
                          </span>
                          <button className="btn btn-sm btn-outline">Ver Detalles</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}

export default QuotationsPage;

