import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function DashboardPage({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Simula carga de datos del dashboard
    setDashboard({
      user: user || { name: 'Usuario', role: 'Administrador' },
      stats: {
        totalProducts: 1247,
        inventoryValue: '$48.5M',
        lowStock: 12,
        activeSuppliers: 24
      },
      recentProducts: [
        { id: 1, name: 'Dog Chow Adulto 21kg', category: 'Alimentos para Mascotas', stock: 3, min: 20, status: 'critical' },
        { id: 2, name: 'Ivermectina 50ml', category: 'Medicamentos Veterinarios', stock: 5, min: 15, status: 'critical' },
        { id: 3, name: 'Collar Antipulgas Perro', category: 'Accesorios para Mascotas', stock: 12, min: 15, status: 'warning' }
      ],
      categories: [
        { name: 'Alimentos para Mascotas', value: '$13.6M', percent: 28 },
        { name: 'Insumos Agrícolas', value: '$10.7M', percent: 22 },
        { name: 'Medicamentos Veterinarios', value: '$9.7M', percent: 20 },
        { name: 'Accesorios para Mascotas', value: '$7.3M', percent: 15 }
      ]
    });
    setLoading(false);
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('session_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>Cargando...</div>;
  }

  if (!dashboard) {
    return <div>Error al cargar dashboard</div>;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f5f7fa' }}>
      {/* Sidebar */}
      <aside style={{
        width: '280px',
        background: '#1a3a52',
        color: 'white',
        padding: '20px',
        overflowY: 'auto'
      }}>
        <div style={{ marginBottom: '30px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '5px' }}>🏪 El Galpón</div>
          <small style={{ opacity: 0.7 }}>Sistema de Inventario</small>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#10b981', marginBottom: '10px', textTransform: 'uppercase' }}>INVENTARIO</div>
          <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
            <a href="#" style={{ color: 'white', textDecoration: 'none', padding: '10px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.2)' }}>📦 Productos (1,247)</a>
            <a href="#" style={{ color: '#ccc', textDecoration: 'none', padding: '10px' }}>➕ Agregar</a>
            <a href="#" style={{ color: '#ccc', textDecoration: 'none', padding: '10px' }}>📋 Categorías</a>
          </div>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#10b981', marginBottom: '10px', textTransform: 'uppercase' }}>FINANZAS</div>
          <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
            <a href="#" style={{ color: '#ccc', textDecoration: 'none', padding: '10px' }}>📊 Reportes</a>
            <a href="#" style={{ color: '#ccc', textDecoration: 'none', padding: '10px' }}>💰 Presupuesto</a>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#10b981', marginBottom: '10px', textTransform: 'uppercase' }}>ADMIN</div>
          <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
            <a href="#" style={{ color: '#ccc', textDecoration: 'none', padding: '10px' }}>👥 Usuarios</a>
            <a href="#" style={{ color: '#ccc', textDecoration: 'none', padding: '10px' }}>⚙️ Configuración</a>
          </div>
        </div>

        <button onClick={handleLogout} style={{
          width: '100%',
          marginTop: 'auto',
          padding: '10px',
          background: '#ef4444',
          border: 'none',
          color: 'white',
          borderRadius: '6px',
          cursor: 'pointer',
          marginTop: '30px'
        }}>
          🚪 Cerrar Sesión
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        {/* Header */}
        <header style={{
          padding: '20px 30px',
          background: 'white',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', color: '#1f2937' }}>Dashboard</h1>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <input type="text" placeholder="Buscar..." style={{
              padding: '8px 15px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              width: '250px'
            }} />
            <button style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>🔔</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                background: '#10b981',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold'
              }}>
                {dashboard.user.name.charAt(0)}
              </div>
              <div>
                <strong style={{ display: 'block' }}>{dashboard.user.name}</strong>
                <small style={{ color: '#666' }}>{dashboard.user.role}</small>
              </div>
            </div>
          </div>
        </header>

        {/* Welcome Card */}
        <div style={{ padding: '30px', background: '#10b981', color: 'white', margin: '20px 30px', borderRadius: '12px' }}>
          <h2 style={{ margin: '0 0 5px 0' }}>¡Bienvenido, {dashboard.user.name}!</h2>
          <p style={{ margin: '0 0 15px 0', opacity: 0.9 }}>Aquí tienes el resumen de tu inventario para hoy</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button style={{ padding: '10px 20px', background: 'white', color: '#10b981', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>+ Nuevo Producto</button>
            <button style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid white', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>📊 Generar Reporte</button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ padding: '0 30px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '30px' }}>
          {[
            { icon: '📦', title: 'Total Productos', value: '1,247', trend: '↑ 12%' },
            { icon: '💰', title: 'Valor Inventario', value: '$48.5M', trend: '↑ 8.3%' },
            { icon: '⚠️', title: 'Bajo Stock', value: '12', trend: 'Crítico' },
            { icon: '🚚', title: 'Proveedores', value: '24', trend: 'Activos' }
          ].map((stat, idx) => (
            <div key={idx} style={{
              background: 'white',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              display: 'flex',
              gap: '15px'
            }}>
              <div style={{ fontSize: '32px' }}>{stat.icon}</div>
              <div>
                <small style={{ color: '#666', display: 'block', marginBottom: '5px' }}>{stat.title}</small>
                <strong style={{ fontSize: '18px', display: 'block', marginBottom: '5px' }}>{stat.value}</strong>
                <small style={{ color: '#10b981' }}>{stat.trend}</small>
              </div>
            </div>
          ))}
        </div>

        {/* Content Grid */}
        <div style={{ padding: '0 30px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
          {/* Stock Alerts */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>⚠️ Alertas de Stock</h3>
              <a href="#" style={{ color: '#3b82f6', textDecoration: 'none', fontSize: '12px' }}>Ver todas</a>
            </div>
            {dashboard.recentProducts.map(product => (
              <div key={product.id} style={{
                padding: '12px',
                borderLeft: product.status === 'critical' ? '3px solid #ef4444' : '3px solid #f59e0b',
                marginBottom: '10px',
                background: '#fafafa'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>{product.name}</div>
                <small style={{ color: '#666' }}>Stock: {product.stock} | Mínimo: {product.min}</small>
                <span style={{
                  display: 'inline-block',
                  marginLeft: '10px',
                  padding: '2px 8px',
                  background: product.status === 'critical' ? '#fee2e2' : '#fef3c7',
                  color: product.status === 'critical' ? '#991b1b' : '#92400e',
                  fontSize: '11px',
                  borderRadius: '4px'
                }}>
                  {product.status === 'critical' ? 'Crítico' : 'Bajo'}
                </span>
              </div>
            ))}
          </div>

          {/* Categories */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 15px 0' }}>📊 Distribución por Categoría</h3>
            {dashboard.categories.map((cat, idx) => (
              <div key={idx} style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <strong style={{ fontSize: '13px' }}>{cat.name}</strong>
                  <small style={{ color: '#666' }}>{cat.percent}%</small>
                </div>
                <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#10b981', width: cat.percent + '%' }}></div>
                </div>
                <small style={{ color: '#999', display: 'block', marginTop: '3px' }}>{cat.value}</small>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default DashboardPage;

